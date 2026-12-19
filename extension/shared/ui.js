'use strict';
globalThis.CPB = globalThis.CPB || {};

/* Helpers shared by the popup and the options page. */
CPB.ui = (() => {
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') node.className = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k in node && typeof v !== 'string') node[k] = v;
      else node.setAttribute(k, v);
    }
    node.append(...children.filter((c) => c != null));
    return node;
  }

  /* Match the backing store to the element's on-screen size. */
  function fit(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h, dpr };
  }

  /* Paint a sample timeline for one theme. */
  function preview(canvas, theme, settings, { played = 0.62, time = 0, moving = false, base = 1.75, inset = 0, y = 0.68 } = {}) {
    const { w, h, dpr } = fit(canvas);
    if (!w || !h) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    CPB.renderer.draw(ctx, {
      x0: inset * dpr, width: w - inset * dpr * 2, y: Math.round(h * y), dpr, theme, base,
      settings, played, buffered: Math.min(1, played + 0.2), hover: null, time, still: !moving,
    });
  }

  function applyAppearance(settings) {
    const dark = settings.appearance === 'dark'
      || (settings.appearance === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }

  const ORIGINS = { origins: ['https://www.youtube.com/*'] };
  const hasAccess = () => browser.permissions.contains(ORIGINS);
  const requestAccess = () => browser.permissions.request(ORIGINS);

  return { el, fit, preview, applyAppearance, hasAccess, requestAccess };
})();
