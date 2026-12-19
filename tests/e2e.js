// End-to-end test: installs the extension in a throwaway Zen profile and drives live YouTube.
// Usage: node tests/e2e.js <ui|player|modes|nav|shorts|restart> [screenshot-dir]      (set HEADED=1 to watch it)
// The parts are independent and can run at the same time.
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { launch, sleep } = require('./bidi.js');

const EXT = path.join(__dirname, '..', 'extension');
const PART = process.argv[2] || 'player';
const PORT = { ui: 9341, player: 9342, nav: 9343, modes: 9344, restart: 9345, shorts: 9346 }[PART];
const OUT = process.argv[3] || fs.mkdtempSync(path.join(os.tmpdir(), 'cpb-shots-'));
const UUID = '11111111-2222-3333-4444-555555555555';
const BASE = `moz-extension://${UUID}`;
const PREFS = { 'extensions.webextensions.uuids': JSON.stringify({ 'custom-progress-bar@pixelpals.local': UUID }) };
const VIDEOS = ['aqz-KE-bpKQ', 'eRsGyueVLvQ']; // Blender open movies

let failures = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

/* Where the character is drawn, as a fraction of the timeline. Needs particle effects off. */
const MEASURE = `(()=>{
  const c=[...document.querySelectorAll('#movie_player .cpb-canvas')][0]; const bar=document.querySelector('#movie_player .ytp-progress-bar');
  const v=document.querySelector('#movie_player video'); if(!c||!bar) return null;
  const cr=c.getBoundingClientRect(), br=bar.getBoundingClientRect(), dpr=devicePixelRatio;
  const limit=Math.round((br.top+br.height/2-cr.top-5)*dpr); // rows clear of the bar
  const d=c.getContext('2d').getImageData(0,0,c.width,limit).data; let a=1e9,z=-1;
  for(let y=0;y<limit;y++)for(let x=0;x<c.width;x++) if(d[(y*c.width+x)*4+3]>200){if(x<a)a=x;if(x>z)z=x;}
  return {at:Number(c.dataset.played), drawn:((a+z)/2/dpr+cr.left-br.left)/br.width, video:v.currentTime/v.duration, barWidth:Math.round(br.width), spriteW:(z-a)/dpr};
})()`;
const HASH = `(()=>{const c=document.querySelector('#movie_player .cpb-canvas');return c?c.toDataURL():''})()`;

async function chromeContext(b) {
  const tree = await b.send('browsingContext.getTree', { 'moz:scope': 'chrome' });
  return tree.contexts[0].context;
}
const evalIn = async (b, context, expression) => {
  const r = await b.send('script.evaluate', { expression: `(async()=>JSON.stringify(await (${expression})))()`, target: { context }, awaitPromise: true });
  if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
  return r.result.type === 'string' ? JSON.parse(r.result.value) : undefined;
};

/* Extension pages are privileged, so they are opened through Zen's own window. */
async function openExtensionPage(b, page) {
  const chrome = await chromeContext(b);
  await evalIn(b, chrome, `(()=>{gBrowser.selectedTab=gBrowser.addTrustedTab('${BASE}/${page}')})()`);
  await sleep(1500);
  const tree = await b.send('browsingContext.getTree', {});
  const context = tree.contexts.find((c) => c.url.startsWith(`${BASE}/${page.split('#')[0]}`)).context;
  return {
    eval: (e) => evalIn(b, context, e),
    async shot(file, width, height) {
      const url = await evalIn(b, chrome, `(async()=>{const s=await gBrowser.selectedBrowser.browsingContext.currentWindowGlobal.drawSnapshot(new DOMRect(0,0,${width},${height}),1,'white');
        const c=document.createElementNS('http://www.w3.org/1999/xhtml','canvas');c.width=s.width;c.height=s.height;c.getContext('2d').drawImage(s,0,0);return c.toDataURL()})()`);
      fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    },
    close: () => evalIn(b, chrome, '(()=>{gBrowser.removeTab(gBrowser.selectedTab)})()'),
  };
}

async function setSettings(b, patch, front) {
  const page = await openExtensionPage(b, 'options/index.html');
  await page.eval(`CPB.storage.update(${JSON.stringify(patch)})`);
  await page.close();
  if (front) await front.activate();
}

async function waitForVideo(p) {
  await p.activate();
  for (let i = 0; i < 80; i++) {
    const s = await p.eval(`(()=>{const pl=document.querySelector('#movie_player');const v=pl?.querySelector('video');
      document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button-modern')?.click();
      return {ok:!!v&&v.readyState>2&&v.duration>30&&!pl.classList.contains('ad-showing'), canvas:!!pl?.querySelector('.cpb-canvas')}})()`);
    if (s.ok && (s.canvas || i > 15)) return s; // the overlay attaches a moment after the video
    await sleep(1000);
  }
  throw new Error('video never became ready');
}

const rect = (p, sel) => p.eval(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()`);
const showControls = async (p) => {
  const r = await rect(p, '#movie_player');
  await p.mouse([{ type: 'move', x: r.x + 100, y: r.y + 60 }, { type: 'move', x: r.x + 140, y: r.y + 80 }]);
  await sleep(400);
};
const playerShot = async (p, name) => {
  const r = await rect(p, '#movie_player');
  await p.shot(path.join(OUT, name), { x: r.x, y: r.y + r.height - 190, width: r.width, height: 190 });
};

/* Permanent install: the unsigned personal build is dropped into a fresh profile. */
async function restartTest() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cpb-restart-'));
  const id = 'custom-progress-bar@pixelpals.local';
  fs.mkdirSync(path.join(profile, 'extensions'));
  fs.copyFileSync(path.join(__dirname, '..', 'dist', 'scootbar.xpi'), path.join(profile, 'extensions', `${id}.xpi`));
  const prefs = { ...PREFS, 'xpinstall.signatures.required': false, 'extensions.autoDisableScopes': 0 };
  const start = () => launch({ prefs, port: PORT, profile });

  let b = await start();
  await sleep(2500);
  let page = await openExtensionPage(b, 'options/index.html');
  check('unsigned .xpi installs permanently in Zen', await page.eval(`browser.management.getSelf().then(x=>x.enabled && x.installType!=='development')`));
  check('YouTube access granted at install', await page.eval(`browser.permissions.contains({origins:['https://www.youtube.com/*']})`));
  await page.eval(`CPB.storage.update({themeId:'capybara',size:1.4,favorites:['ufo']})`);
  await b.close();
  await sleep(1500);

  b = await start();
  await sleep(2500);
  page = await openExtensionPage(b, 'options/index.html');
  check('add-on and settings survive a browser restart', await page.eval(`CPB.storage.load().then(s=>s.themeId==='capybara'&&s.size===1.4&&s.favorites[0]==='ufo')`));
  const p = await b.tab();
  await p.viewport(1280, 800);
  await p.goto(`https://www.youtube.com/watch?v=${VIDEOS[0]}`);
  check('overlay works after the restart', (await waitForVideo(p)).canvas);
  await b.close();
  fs.rmSync(profile, { recursive: true, force: true });
}

async function main() {
  if (PART === 'restart') {
    await restartTest();
    console.log(`\n${failures} failure(s)`);
    process.exit(failures ? 1 : 0);
  }
  const b = await launch({ prefs: PREFS, headless: !process.env.HEADED, port: PORT });
  try {
    await b.installExtension(EXT);
    console.log(`[${PART}] screenshots in ${OUT}\n`);
    await sleep(800); // background adds local characters on install

    const chrome = await chromeContext(b);
    if (PART === 'ui') {
    /* ---- toolbar and popup ---- */
    check('toolbar button registered in Zen', await evalIn(b, chrome, `!!document.querySelector('[id*="custom-progress-bar"][id$="browser-action"], [id="custom-progress-bar_pixelpals_local-BAP"]')`));
    let popup = await openExtensionPage(b, 'popup/index.html');
    check('the right theme is selected; Comet Cat and crew are listed first', await popup.eval(`(async()=>(await CPB.storage.load()).themeId==='comet-cat' && document.querySelector('.card').dataset.id==='comet-cat' && document.querySelectorAll('.card')[1].dataset.id==='happy-shiba' && document.querySelectorAll('.card')[2].dataset.id==='astro-shiba')()`));
    check('rainbow color swatch changes the preview setting', await popup.eval(`(async()=>{const b=[...document.querySelectorAll('#palettes button')];b[1].click();await new Promise(r=>setTimeout(r,300));const s=await CPB.storage.load();await CPB.storage.update({palette:'vivid'});return b.length===6&&s.palette==='candy'})()`));
    check('popup lists every theme', await popup.eval(`document.querySelectorAll('.card').length`) >= 40);
    await popup.shot(path.join(OUT, 'popup.png'), 400, 600);
    const animated = await popup.eval(`(async()=>{const c=document.querySelector('[data-id="comet-cat"] canvas');const a=c.toDataURL();await new Promise(r=>setTimeout(r,350));return a!==c.toDataURL()})()`);
    check('flagship card animates in the popup', animated);
    check('search filters themes', await popup.eval(`(()=>{const s=document.querySelector('#search');s.value='frog';s.dispatchEvent(new Event('input'));const n=document.querySelectorAll('.card').length;s.value='';s.dispatchEvent(new Event('input'));return n>=2&&n<6})()`));
    check('category filter works', await popup.eval(`(()=>{const c=document.querySelector('#category');const pick=(v)=>{c.value=v;c.dispatchEvent(new Event('change'));return document.querySelectorAll('.card').length};const n=pick('animal');pick('all');return n>=10&&n<30})()`));
    check('size buttons change the size', await popup.eval(`(async()=>{const step=async(n)=>{document.querySelectorAll('#sizes button')[n].click();await new Promise(r=>setTimeout(r,300));return CPB.renderer.extent(CPB.themes.get('comet-cat'),await CPB.storage.load(),1).side};const s=await step(0),m=await step(1),l=await step(2);await step(1);return s<m&&m<l})()`));
    check('favorite and select persist', await popup.eval(`(async()=>{document.querySelector('[data-id="rocket"] .star').click();await new Promise(r=>setTimeout(r,300));
      document.querySelector('[data-id="rocket"] .pick').click();await new Promise(r=>setTimeout(r,300));const s=await CPB.storage.load();return s.themeId==='rocket'&&s.favorites.includes('rocket')&&s.recents[0]==='rocket'})()`));
    check('favorites and recent views show the right themes', await popup.eval(`(async()=>{const wait=()=>new Promise(r=>setTimeout(r,300));const v=document.querySelectorAll('#views button');const ids=()=>[...document.querySelectorAll('.card')].map(c=>c.dataset.id);
      v[1].click();const favorites=ids();v[0].click();document.querySelector('[data-id="train"] .pick').click();await wait();v[2].click();const recent=ids();v[0].click();
      return favorites.join()==='rocket'&&recent[0]==='train'&&recent[1]==='rocket'})()`));
    await popup.eval(`CPB.storage.selectTheme('comet-cat')`);
    await popup.close();

    const options = await openExtensionPage(b, 'options/index.html');
    check('options page builds', await options.eval(`document.querySelectorAll('#visibility input').length`) >= 40);
    // Importer: feed it a generated four-frame sprite sheet.
    check('character import works', await options.eval(`(async()=>{const c=document.createElement('canvas');c.width=160;c.height=30;const g=c.getContext('2d');
      for(let i=0;i<4;i++){g.fillStyle=['#f00','#0f0','#00f','#ff0'][i];g.fillRect(i*40+8,4,24,22)}
      const blob=await new Promise(r=>c.toBlob(r,'image/png'));const dt=new DataTransfer();dt.items.add(new File([blob],'test.png',{type:'image/png'}));
      const f=document.querySelector('#importForm');f.elements.file.files=dt.files;f.elements.sheetFrames.value=4;f.requestSubmit();
      await new Promise(r=>setTimeout(r,1200));const s=await CPB.storage.load();return s.themeId.startsWith('import-')})()`));
    const p = await b.tab();
    await p.viewport(1280, 800);
    await p.goto(`https://www.youtube.com/watch?v=${VIDEOS[0]}`);
    await waitForVideo(p);
    await showControls(p);
    await playerShot(p, 'yt-imported.png');
    
    }
    if (PART === 'player') {
    /* ---- YouTube ---- */
    await setSettings(b, { thickness: 3 }); // a thin bar leaves the character's top rows clear to measure
    const p = await b.tab();
    await p.viewport(1280, 800);
    await p.goto(`https://www.youtube.com/watch?v=${VIDEOS[0]}`);
    const first = await waitForVideo(p);
    check('overlay attaches to the YouTube player', first.canvas);
    await showControls(p);
    await playerShot(p, 'yt-comet.png');

    await showControls(p);
    const hover = await rect(p, '#movie_player .ytp-progress-bar');
    await p.mouse([{ type: 'move', x: hover.x + hover.width * 0.9, y: hover.y + hover.height / 2 }]); // keeps the controls up
    await sleep(300);
    const frameA = await p.eval(HASH);
    await sleep(300);
    const frameB = await p.eval(HASH);
    const state = await p.eval(`(()=>{const pl=document.querySelector('#movie_player'),v=pl.querySelector('video');
      return {t:v.currentTime,paused:v.paused,ready:v.readyState,hidden:document.hidden,classes:pl.className.match(/ytp-autohide|ytp-hide-controls|ad-showing|buffering-mode|playing-mode|unstarted-mode/g)}})()`);
    check('character animates during playback', frameA !== frameB, JSON.stringify(state));

    await showControls(p);
    for (const target of [0.25, 0.5, 0.75]) {
      const bar = await rect(p, '#movie_player .ytp-progress-bar');
      await showControls(p);
      await p.mouse([{ type: 'move', x: bar.x + bar.width * target, y: bar.y + bar.height / 2 }, { type: 'down' }, { type: 'up' }]);
      await sleep(1500);
      await showControls(p);
      const m = await p.eval(MEASURE);
      check(`click-seek to ${target * 100}% works and character follows`, m && Math.abs(m.video - target) < 0.03 && Math.abs(m.at - m.video) < 0.005 && Math.abs(m.drawn - m.video) < 0.015,
        m && `video ${(m.video * 100).toFixed(2)}%, position ${(m.at * 100).toFixed(2)}%, pixels ${(m.drawn * 100).toFixed(2)}%`);
    }

    let bar = await rect(p, '#movie_player .ytp-progress-bar');
    const y = bar.y + bar.height / 2;
    await p.mouse([{ type: 'move', x: bar.x + bar.width * 0.7, y }, { type: 'down' }, { type: 'move', x: bar.x + bar.width * 0.4, y, duration: 300 }]);
    await sleep(500);
    let m = await p.eval(MEASURE);
    check('character tracks the pointer while dragging', Math.abs(m.at - 0.4) < 0.02, `${(m.at * 100).toFixed(1)}% while pointer at 40%`);
    await playerShot(p, 'yt-drag-preview.png');
    await p.mouse([{ type: 'up' }]);
    await sleep(1500);
    await showControls(p);
    m = await p.eval(MEASURE);
    check('drag-release seeks the video', Math.abs(m.video - 0.4) < 0.03, `video at ${(m.video * 100).toFixed(1)}%`);

    const before = await p.eval(`document.querySelector('#movie_player video').currentTime`);
    await p.key('l');
    await sleep(700);
    check('YouTube keyboard seeking still works', await p.eval(`document.querySelector('#movie_player video').currentTime`) > before + 8);

    await p.key('k');
    await sleep(1200);
    check('k pauses the video', await p.eval(`document.querySelector('#movie_player video').paused`));
    await showControls(p);
    const pausedA = await p.eval(HASH);
    const spot = await p.eval(MEASURE);
    await sleep(600);
    check('character keeps moving while paused', pausedA !== await p.eval(HASH));
    check('but stays at the same place on the timeline', (await p.eval(MEASURE)).at === spot.at);
    await setSettings(b, { moveWhenPaused: false }, p);
    await showControls(p);
    await sleep(500);
    const still1 = await p.eval(HASH);
    await sleep(600);
    check('turning that off freezes it while paused', still1 === await p.eval(HASH));
    await setSettings(b, { moveWhenPaused: true }, p);
    await p.key('k');

    }
    if (PART === 'modes') {
    let m;
    await setSettings(b, { thickness: 3 }); // a thin bar leaves the character's top rows clear to measure
    const p = await b.tab();
    await p.viewport(1280, 800);
    await p.goto(`https://www.youtube.com/watch?v=${VIDEOS[0]}`);
    await waitForVideo(p);
    await sleep(2000); // YouTube's shortcuts are wired up a moment after the video is ready
    await showControls(p);
    await p.key('t');
    await sleep(2000);
    await showControls(p);
    m = await p.eval(MEASURE);
    check('theater mode', await p.eval(`!!document.querySelector('ytd-watch-flexy[theater]')`) && Math.abs(m.at - m.video) < 0.012 && m.barWidth > 1000, `bar ${m.barWidth}px`);
    await p.key('t');
    await sleep(1000);

    await showControls(p);
    await p.key('f');
    await sleep(2000);
    await showControls(p);
    m = await p.eval(MEASURE);
    check('fullscreen', await p.eval('!!document.fullscreenElement') && Math.abs(m.at - m.video) < 0.012, `bar ${m.barWidth}px`);
    await playerShot(p, 'yt-fullscreen.png');
    await p.key('f');
    await sleep(2000);

    for (const id of ['shiba-dash', 'train', 'ember-dragon', 'comet-cat', 'happy-shiba']) {
      await setSettings(b, { themeId: id, thickness: 6 }, p);
      await sleep(500);
      await showControls(p);
      await playerShot(p, `yt-theme-${id}.png`);
    }
    check('theme switching applies to the open video', await p.eval(`document.querySelectorAll('#movie_player .cpb-canvas').length`) === 1);
    await setSettings(b, { enabled: false }, p);
    await sleep(500);
    check('turning off restores the native bar', await p.eval(`!document.querySelector('.cpb-canvas') && getComputedStyle(document.querySelector('#movie_player .ytp-progress-list')).opacity==='1'`));
    await setSettings(b, { enabled: true }, p);
    await sleep(500);
    check('turning on again re-attaches', await p.eval(`!!document.querySelector('#movie_player .cpb-canvas')`));

    }
    if (PART === 'nav') {
    await setSettings(b, { thickness: 3 }); // a thin bar leaves the character's top rows clear to measure
    const p = await b.tab();
    await p.viewport(1280, 800);
    await p.goto(`https://www.youtube.com/watch?v=${VIDEOS[0]}`);
    await waitForVideo(p);
    // Results -> video -> another video, all inside YouTube's single-page app.
    await p.goto('https://www.youtube.com/results?search_query=blender+open+movie');
    await sleep(3000);
    for (const n of [0, 1]) {
      await p.eval(`(()=>{window.__marker=(window.__marker||0)+1;if(${n}){history.back()}else{document.querySelector('ytd-video-renderer a#thumbnail[href^="/watch"]').click()}})()`);
      await sleep(4000);
      if (n) {
        await p.eval(`(()=>{[...document.querySelectorAll('ytd-video-renderer a#thumbnail[href^="/watch"]')][2].click()})()`);
        await sleep(4000);
      }
      await waitForVideo(p);
      await showControls(p);
      check(`in-app navigation to ${n ? 'a second' : 'a'} video (no reload)`, await p.eval(`window.__marker===${n + 1} && document.querySelectorAll('#movie_player .cpb-canvas').length===1`));
    }
    await p.goto(`https://www.youtube.com/watch?v=${VIDEOS[1]}`);
    check('different video after full load', (await waitForVideo(p)).canvas);
    await p.reload();
    check('page refresh', (await waitForVideo(p)).canvas);
    }
    if (PART === 'shorts') {
    const p = await b.tab();
    await p.viewport(1280, 800);
    await p.goto('https://www.youtube.com/shorts/');
    await sleep(8000);
    check('Shorts timeline themed', await p.eval(`!!document.querySelector('yt-progress-bar .cpb-canvas')`));
    await p.shot(path.join(OUT, 'shorts.png'));

    }
    const mine = b.logs.filter((l) => l.level === 'error' && /moz-extension:|\bCPB\b|\bcpb-/.test(l.text + l.source));
    check('no console errors from the extension', mine.length === 0, mine.map((l) => l.text).slice(0, 3).join(' | '));
    const chromeErrors = await evalIn(b, chrome, `Services.console.getMessageArray().filter(m=>(m instanceof Ci.nsIScriptError)&&!(m.flags&1)&&(m.sourceName.startsWith('${BASE}')||m.errorMessage.includes('custom-progress-bar'))).map(m=>m.errorMessage+' @ '+m.sourceName+':'+m.lineNumber)`);
    check('no extension errors in Zen browser console', chromeErrors.length === 0, chromeErrors.slice(0, 3).join(' | '));
  } finally {
    await b.close();
  }
  console.log(`\n${failures} failure(s)`);
  process.exit(failures ? 1 : 0);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
