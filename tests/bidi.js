// Minimal WebDriver BiDi client for driving a real Zen Browser (no dependencies, Node 22+).
'use strict';
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

async function launch({ browser = process.env.ZEN || '/opt/zen-browser-bin/zen-bin', headless = true, port = 9333, prefs = {}, profile } = {}) {
  const dir = profile || fs.mkdtempSync(path.join(os.tmpdir(), 'cpb-profile-'));
  const allPrefs = {
    'media.autoplay.default': 0,
    'media.volume_scale': '0.0',
    'browser.shell.checkDefaultBrowser': false,
    'zen.welcome-screen.seen': true,
    'datareporting.policy.dataSubmissionEnabled': false,
    ...prefs,
  };
  fs.writeFileSync(path.join(dir, 'user.js'), Object.entries(allPrefs)
    .map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'));
  const args = ['--profile', dir, '--no-remote', `--remote-debugging-port=${port}`, '--remote-allow-system-access'];
  if (headless) args.push('--headless');
  const proc = spawn(browser, args, { stdio: 'ignore', env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' } });

  let ws;
  for (let i = 0; i < 100 && !ws; i++) {
    await sleep(200);
    ws = await new Promise((resolve) => {
      const s = new WebSocket(`ws://127.0.0.1:${port}/session`);
      s.onopen = () => resolve(s);
      s.onerror = () => resolve(null);
    });
  }
  if (!ws) { proc.kill(); throw new Error('Could not connect to Zen'); }

  let id = 0;
  const pending = new Map();
  const logs = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.type === 'error' ? reject(new Error(`${msg.error}: ${msg.message}`)) : resolve(msg.result);
    } else if (msg.method === 'log.entryAdded') {
      const e = msg.params;
      logs.push({ level: e.level, text: e.text, source: e.stackTrace?.callFrames?.[0]?.url || '' });
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

  await send('session.new', { capabilities: {} });
  await send('session.subscribe', { events: ['log.entryAdded'] });

  const api = {
    send, logs, proc, dir,
    async installExtension(extPath) {
      return send('webExtension.install', { extensionData: { type: 'path', path: extPath } });
    },
    async tab() {
      const { context } = await send('browsingContext.create', { type: 'tab' });
      return page(context);
    },
    async close() {
      try { await send('browser.close'); } catch { /* already gone */ }
      await sleep(500);
      proc.kill();
    },
  };

  function page(context) {
    const p = {
      context,
      activate: () => send('browsingContext.activate', { context }),
      goto: (url, wait = 'complete') => send('browsingContext.navigate', { context, url, wait }),
      reload: () => send('browsingContext.reload', { context, wait: 'complete' }),
      viewport: (width, height) => send('browsingContext.setViewport', { context, viewport: { width, height } }),
      async eval(expression) {
        const r = await send('script.evaluate', {
          expression: `(async()=>JSON.stringify(await (${expression})))()`,
          target: { context }, awaitPromise: true,
        });
        if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
        return r.result.type === 'string' ? JSON.parse(r.result.value) : undefined;
      },
      async shot(file, clip) {
        const r = await send('browsingContext.captureScreenshot', { context, ...(clip ? { clip: { type: 'box', ...clip } } : {}) });
        fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
      },
      async mouse(steps) {
        const actions = steps.map((s) => s.type === 'move'
          ? { type: 'pointerMove', x: Math.round(s.x), y: Math.round(s.y), duration: s.duration || 0 }
          : s.type === 'pause' ? { type: 'pause', duration: s.duration }
            : { type: s.type === 'down' ? 'pointerDown' : 'pointerUp', button: 0 });
        return send('input.performActions', { context, actions: [{ type: 'pointer', id: 'mouse', actions }] });
      },
      async key(value) {
        return send('input.performActions', { context, actions: [{ type: 'key', id: 'kb', actions: [{ type: 'keyDown', value }, { type: 'keyUp', value }] }] });
      },
    };
    return p;
  }
  return api;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
module.exports = { launch, sleep };
