'use strict';
globalThis.CPB = globalThis.CPB || {};

CPB.themes = (() => {
  const list = [];
  const byId = new Map();
  const frameCache = new Map();

  const defaults = {
    tags: [], w: 30, h: 22, frames: 4, fps: 8, motion: 'run', anchor: 'feet',
    trail: { type: 'solid', colors: ['#ff4f8b'] }, fx: null, isNew: false,
  };

  function add(def) {
    if (byId.has(def.id)) throw new Error(`Duplicate theme id: ${def.id}`);
    const theme = { ...defaults, ...def, order: list.length };
    theme.tags = [...new Set([...theme.tags, ...(theme.fx ? ['animated'] : [])])];
    list.push(theme);
    byId.set(theme.id, theme);
  }

  /* A custom theme borrows a character and gives it another trail. */
  function fromCustom(c) {
    const base = byId.get(c && c.base);
    if (!base || typeof c.id !== 'string') return null;
    const colors = (Array.isArray(c.colors) ? c.colors : []).filter((v) => /^#[0-9a-f]{6}$/i.test(v));
    return {
      ...base,
      id: c.id,
      name: String(c.name || 'My theme').slice(0, 30),
      // The trail picked in the studio shows in both looks.
      trail: { type: String(c.trail || 'solid'), colors: colors.length ? colors : base.trail.colors, own: true },
      sprite: base.id,
      custom: true,
      isNew: false,
    };
  }

  const imported = new Map();

  /* Register the user's imported characters; resolves once their pictures are decoded. */
  async function setImports(items) {
    const loaded = await Promise.all((items || []).map(async (item) => {
      try {
        // Decoded from bytes: an <img> with a data: URL would taint canvases inside web pages.
        const bytes = Uint8Array.from(atob(item.sheet.split(',')[1]), (ch) => ch.charCodeAt(0));
        const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
        const frames = Array.from({ length: item.frames }, (_, i) => {
          const c = document.createElement('canvas');
          c.width = item.width;
          c.height = item.height;
          c.getContext('2d').drawImage(image, -i * item.width, 0);
          return c;
        });
        return [item, frames];
      } catch {
        return null; // a damaged entry is skipped, the others still load
      }
    }));
    for (const id of imported.keys()) frameCache.delete(id);
    imported.clear();
    for (const [item, frames] of loaded.filter(Boolean)) {
      frameCache.set(item.id, frames);
      imported.set(item.id, {
        ...defaults, id: item.id, name: item.name, imported: true, order: list.length + imported.size,
        w: Math.max(1, Math.round(((item.artHeight || 25) * item.width) / item.height)), h: item.artHeight || 25,
        frames: item.frames, fps: item.fps, motion: item.motion || 'fly', anchor: 'center', fx: 'star',
        tags: ['meme', 'animated', 'pixel', 'cute'],
        trail: { type: 'rainbow', colors: CPB.art.RAINBOW, scale: 2.8 },
      });
    }
  }

  const all = (custom = []) => [...list, ...imported.values(), ...custom.map(fromCustom).filter(Boolean)];

  const get = (id, custom = []) =>
    byId.get(id) || imported.get(id) || fromCustom(custom.find((c) => c.id === id)) || list[0];

  /* Sprite frames are rasterised on first use and kept for the life of the page. */
  function frames(theme) {
    const key = theme.sprite || theme.id;
    if (!frameCache.has(key)) {
      const base = byId.get(key);
      frameCache.set(key, Array.from({ length: base.frames }, (_, f) => {
        const grid = new CPB.PixelGrid(base.w, base.h);
        base.draw(grid, f, base.frames);
        return grid.toCanvas();
      }));
    }
    return frameCache.get(key);
  }

  return { add, all, get, frames, setImports };
})();

/* Drawing helpers shared by several characters. */
CPB.art = {
  INK: '#241b33',
  RAINBOW: ['#ff3b4e', '#ff9a1f', '#ffe135', '#3ed958', '#2ba8ff', '#8d5cf6'],
  /* Two-step or four-step bounce used for heads and bodies. */
  bob: (f) => [0, 1, 0, -1][f % 4],
  eyes(g, x, y, gap, c = '#241b33') {
    g.rect(x, y, 2, 2, c).rect(x + gap, y, 2, 2, c);
    g.px(x, y, '#ffffff').px(x + gap, y, '#ffffff');
  },
  /* Four legs in a walk cycle; y is the top of the legs. */
  legs(g, xs, y, len, f, c) {
    xs.forEach((x, i) => {
      const phase = (f + (i % 2) * 2 + (i > 1 ? 1 : 0)) % 4;
      const dx = [-1, 0, 1, 0][phase];
      const lift = phase === 3 ? 1 : 0;
      g.line(x, y, x + dx, y + len - 1 - lift, c, 2);
    });
  },
};
