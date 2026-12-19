'use strict';
globalThis.CPB = globalThis.CPB || {};

CPB.storage = (() => {
  const KEY = 'settings';

  /* Lists and maps are checked entry by entry, so a damaged value can't break a page. */
  const strings = (list) => list.filter((v) => typeof v === 'string' && v.length <= 80);
  const CLEAN = {
    favorites: strings,
    recents: strings,
    hidden: strings,
    custom: (list) => list.filter((c) => c && typeof c === 'object' && typeof c.id === 'string' && typeof c.base === 'string'),
    uses: (map) => Object.fromEntries(Object.entries(map).filter(([, n]) => Number.isFinite(n))),
  };

  function sanitize(raw) {
    const out = { ...CPB.DEFAULTS };
    const src = raw && typeof raw === 'object' ? raw : {};
    for (const [key, def] of Object.entries(CPB.DEFAULTS)) {
      const val = src[key];
      if (Array.isArray(def)) out[key] = CLEAN[key](Array.isArray(val) ? val.slice(0, 200) : []);
      else if (def && typeof def === 'object') out[key] = CLEAN[key](val && typeof val === 'object' ? val : {});
      else if (typeof val !== typeof def) continue;
      else if (CPB.RANGES[key]) {
        const [lo, hi] = CPB.RANGES[key];
        out[key] = Number.isFinite(val) ? Math.min(hi, Math.max(lo, val)) : def;
      } else if (CPB.CHOICES[key]) out[key] = CPB.CHOICES[key].includes(val) ? val : def;
      else out[key] = val;
    }
    return out;
  }

  async function load() {
    const data = await browser.storage.local.get(KEY);
    return sanitize(data[KEY]);
  }

  // Writes are queued so that quick successive changes never overwrite each other.
  let queue = Promise.resolve();
  function update(patch) {
    queue = queue.catch(() => {}).then(async () => {
      const current = await load();
      const next = sanitize({ ...current, ...(typeof patch === 'function' ? patch(current) : patch) });
      await browser.storage.local.set({ [KEY]: next });
      return next;
    });
    return queue;
  }

  function onChange(listener) {
    const handler = (changes, area) => {
      if (area === 'local' && changes[KEY]) listener(sanitize(changes[KEY].newValue));
    };
    browser.storage.onChanged.addListener(handler);
    return () => browser.storage.onChanged.removeListener(handler);
  }

  /* Select a theme and remember it for "Recent" and "Most used". */
  const selectTheme = (id) => update((s) => ({
    themeId: id,
    recents: [id, ...s.recents.filter((r) => r !== id)].slice(0, 12),
    uses: { ...s.uses, [id]: (s.uses[id] || 0) + 1 },
  }));

  /* "Reset" restores look-and-feel values but keeps favourites, history and custom themes. */
  const reset = () => update(() => {
    const keep = ['favorites', 'recents', 'uses', 'hidden', 'custom', 'themeId', 'enabled'];
    return Object.fromEntries(Object.entries(CPB.DEFAULTS).filter(([k]) => !keep.includes(k)));
  });

  /* Imported characters are large, so they live under their own key. */
  const IMPORTS = 'imports';
  const loadImports = async () => {
    const data = await browser.storage.local.get(IMPORTS);
    return Array.isArray(data[IMPORTS]) ? data[IMPORTS] : [];
  };
  const saveImports = (list) => browser.storage.local.set({ [IMPORTS]: list });
  function onImportsChange(listener) {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes[IMPORTS]) listener(changes[IMPORTS].newValue || []);
    });
  }

  return { load, update, onChange, selectTheme, reset, sanitize, loadImports, saveImports, onImportsChange };
})();
