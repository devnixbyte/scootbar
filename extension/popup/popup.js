'use strict';
(async () => {
  const { el, preview } = CPB.ui;
  const $ = (id) => document.getElementById(id);

  let settings = await CPB.storage.load();
  const imports = await CPB.storage.loadImports();
  await CPB.themes.setImports(imports);
  let importedIds = imports.map((i) => i.id);
  let view = 'all'; // all | favorites | recent
  let category = 'all';
  let hovered = null;
  let manualPlayed = null;
  const thumbs = new Map(); // theme id -> canvas in the grid

  const themes = () => CPB.themes.all(settings.custom);
  const byId = (id) => CPB.themes.get(id, settings.custom);
  const shown = () => byId(hovered || settings.themeId);
  const thumbSettings = () => ({ ...CPB.DEFAULTS, speed: settings.speed, thickness: 5 });
  const drawThumb = (canvas, theme, extra = {}) => preview(canvas, theme, thumbSettings(), { base: 1.4, played: 0.6, y: 0.74, ...extra });

  const select = (id) => CPB.storage.selectTheme(id).then(render);
  const toggleFavorite = (id) => CPB.storage.update((s) => ({
    favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
  })).then(render);

  function hoverable(node, id) {
    const on = () => { hovered = id; renderStage(); };
    const off = () => {
      if (hovered !== id) return;
      hovered = null;
      const canvas = thumbs.get(id);
      if (canvas) drawThumb(canvas, byId(id));
      renderStage();
    };
    node.addEventListener('pointerenter', on);
    node.addEventListener('focusin', on);
    node.addEventListener('pointerleave', off);
    node.addEventListener('focusout', off);
  }

  function setStar(button, id) {
    const on = settings.favorites.includes(id);
    button.textContent = on ? '★' : '☆';
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Remove from favorites' : 'Add to favorites';
  }

  function renderStage() {
    const theme = shown();
    $('stageName').textContent = theme.name;
    $('stageNote').textContent = theme.id === settings.themeId ? 'In use' : 'Click to use it';
    setStar($('stageStar'), theme.id);
  }

  function renderPalettes() {
    const theme = shown();
    $('paletteRow').hidden = !['rainbow', 'stepped'].includes(theme.trail.type);
    $('palettes').replaceChildren(...Object.entries(CPB.PALETTES).map(([id, palette]) => {
      const colors = palette.colors || theme.trail.flat || theme.trail.colors;
      const stops = colors.map((c, i) => `${c} ${(i / colors.length) * 100}% ${((i + 1) / colors.length) * 100}%`);
      const swatch = el('i');
      swatch.style.background = `linear-gradient(${stops.join()})`;
      // "Original" keeps a theme's own colours; themes with a second set of stripes show those.
      const label = palette.colors ? palette.name : theme.trail.flat ? palette.name : 'Original';
      return el('button', {
        'aria-pressed': String(id === settings.palette),
        'aria-label': label,
        title: label,
        onclick: () => CPB.storage.update({ palette: id }).then(render),
      }, swatch);
    }));
  }

  function card(theme) {
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    thumbs.set(theme.id, canvas);
    const selected = theme.id === settings.themeId;
    const star = el('button', { class: 'star', 'aria-label': `Favorite ${theme.name}`, onclick: () => toggleFavorite(theme.id) });
    setStar(star, theme.id);
    const node = el('div', { class: selected ? 'card selected' : 'card', 'data-id': theme.id },
      el('button', { class: 'pick', 'aria-pressed': String(selected), onclick: () => select(theme.id) }, canvas, el('span', {}, theme.name)),
      selected ? el('i', { class: 'check', 'aria-hidden': 'true' }, '✓') : null,
      star);
    hoverable(node, theme.id);
    return node;
  }

  function visibleThemes() {
    const query = $('search').value.trim().toLowerCase();
    // "Recent" keeps the order the themes were used in.
    const source = view === 'recent'
      ? settings.recents.map((id) => themes().find((t) => t.id === id)).filter(Boolean)
      : themes();
    const list = source.filter((t) => {
      if (settings.hidden.includes(t.id)) return false;
      if (view === 'favorites' && !settings.favorites.includes(t.id)) return false;
      if (category !== 'all' && !t.tags.includes(category)) return false;
      return !query || `${t.name} ${t.id} ${t.tags.join(' ')}`.toLowerCase().includes(query);
    });
    const sorters = {
      curated: null,
      name: (a, b) => a.name.localeCompare(b.name),
      new: (a, b) => Number(b.isNew) - Number(a.isNew) || b.order - a.order,
      used: (a, b) => (settings.uses[b.id] || 0) - (settings.uses[a.id] || 0),
    };
    const sorter = sorters[$('sort').value];
    if (sorter) return list.sort(sorter);
    return view === 'recent' ? list : list.sort((a, b) => rank(a) - rank(b));
  }

  function renderGrid() {
    const scroll = $('scroller').scrollTop;
    const focused = document.activeElement?.closest?.('.card')?.dataset.id;
    const list = visibleThemes();
    thumbs.clear();
    $('grid').replaceChildren(...list.map(card));
    if (!list.length) {
      const hint = view === 'favorites' && !settings.favorites.length ? 'No favorites yet. Press the star on any theme to keep it here.'
        : view === 'recent' && !settings.recents.length ? 'Themes you pick will show up here.'
          : 'Nothing matches. Try a shorter word, or choose All and All categories.';
      $('grid').append(el('p', { class: 'empty' }, hint));
    }
    $('count').textContent = `${list.length} ${list.length === 1 ? 'theme' : 'themes'}`;
    for (const [id, canvas] of thumbs) drawThumb(canvas, byId(id));
    $('scroller').scrollTop = scroll;
    if (focused) $('grid').querySelector(`[data-id="${focused}"] .pick`)?.focus({ preventScroll: true });
  }

  /* Curated order: Comet Cat, then its crew, then other featured themes, then everything else. */
  const rank = (t) => (t.id === 'comet-cat' ? 0 : t.id === 'happy-shiba' ? 0.5 : t.crew && !t.custom ? 1 : t.featured ? 2 : 3);

  function renderControls() {
    for (const b of $('sizes').children) b.setAttribute('aria-pressed', String(Number(b.dataset.size) === settings.size));
    for (const b of $('views').children) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    $('powerLabel').textContent = settings.enabled ? 'On' : 'Off';
  }

  function render(next) {
    if (next) settings = next;
    CPB.ui.applyAppearance(settings);
    $('enabled').checked = settings.enabled;
    renderControls();
    renderPalettes();
    renderGrid();
    renderStage();
  }

  /* One loop animates the stage and the hovered card only. */
  let last = 0;
  let time = 0;
  function tick(now) {
    const still = CPB.renderer.isStill(settings);
    if (last && !still) time += Math.min(0.1, (now - last) / 1000);
    last = now;
    const played = manualPlayed ?? (still ? 0.6 : 0.12 + ((time * 0.07) % 0.82));
    $('scrub').value = Math.round(played * 1000);
    preview($('stage'), shown(), { ...settings, size: Math.min(settings.size, 1.5) }, { played, time, moving: !still, base: 2.4, inset: 24 });
    for (const id of new Set(['comet-cat', ...importedIds, hovered])) {
      const canvas = id && thumbs.get(id);
      if (canvas && !still) drawThumb(canvas, byId(id), { time, moving: true, played: 0.3 + ((time * 0.2) % 0.5) });
    }
    requestAnimationFrame(tick);
  }

  const openOptions = (hash) => {
    browser.tabs.create({ url: browser.runtime.getURL(`options/index.html#${hash}`) });
    window.close();
  };

  $('enabled').addEventListener('change', (e) => CPB.storage.update({ enabled: e.target.checked }).then((s) => { render(s); refreshStatus(); }));
  $('search').addEventListener('input', renderGrid);
  $('sort').addEventListener('change', renderGrid);
  for (const [id, label] of CPB.CATEGORIES) $('category').append(el('option', { value: id }, id === 'all' ? 'All categories' : label));
  $('category').addEventListener('change', (e) => { category = e.target.value; renderGrid(); });
  $('views').addEventListener('click', (e) => {
    if (e.target.dataset.view) { view = e.target.dataset.view; renderControls(); renderGrid(); }
  });
  $('sizes').addEventListener('click', (e) => {
    if (e.target.dataset.size) CPB.storage.update({ size: Number(e.target.dataset.size) }).then(render);
  });
  $('stageStar').addEventListener('click', () => toggleFavorite(shown().id));
  $('scrub').addEventListener('input', (e) => { manualPlayed = e.target.value / 1000; });
  $('scrub').addEventListener('change', () => { manualPlayed = null; });
  $('studio').addEventListener('click', () => openOptions('studio'));
  $('settingsButton').addEventListener('click', () => openOptions('look'));
  $('allow').addEventListener('click', () => CPB.ui.requestAccess().then((ok) => { $('access').hidden = ok; }));

  async function refreshStatus() {
    const status = await CPB.messaging.activeTabStatus();
    $('status').textContent = !settings.enabled ? 'Turned off'
      : status?.hasVideo ? 'Showing on this tab'
        : status ? 'Open a video to see it' : 'Open YouTube to see it';
  }

  CPB.storage.onImportsChange(async (items) => {
    await CPB.themes.setImports(items);
    importedIds = items.map((i) => i.id);
    render(await CPB.storage.load());
  });

  render();
  requestAnimationFrame(tick);
  CPB.ui.hasAccess().then((ok) => { $('access').hidden = ok; });
  refreshStatus();
})();
