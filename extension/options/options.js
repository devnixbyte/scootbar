'use strict';
(async () => {
  const { el, preview } = CPB.ui;
  const $ = (id) => document.getElementById(id);
  const form = $('form');
  const studio = $('studioForm');
  let settings = await CPB.storage.load();
  let imports = await CPB.storage.loadImports();
  await CPB.themes.setImports(imports);

  const format = { size: (v) => `${Math.round(v * 100)}%`, speed: (v) => `${Math.round(v * 100)}%`, thickness: (v) => `${v}px`, trailLength: (v) => `${v}%` };

  function fillForm() {
    for (const field of form.elements) {
      if (!field.name) continue;
      if (field.type === 'checkbox') field.checked = settings[field.name];
      else field.value = settings[field.name];
      if (format[field.name]) field.nextElementSibling.textContent = format[field.name](Number(field.value));
    }
  }

  form.addEventListener('input', (e) => {
    const field = e.target;
    const value = field.type === 'checkbox' ? field.checked : field.type === 'range' ? Number(field.value) : field.value;
    CPB.storage.update({ [field.name]: value }).then(render);
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('click', (e) => {
    const size = Number(e.target.dataset?.size);
    if (size) CPB.storage.update({ size }).then(render);
  });
  $('reset').addEventListener('click', () => CPB.storage.reset().then(render));

  /* ---------- theme studio ---------- */

  for (const theme of CPB.themes.all().filter((t) => !t.imported)) studio.base.append(el('option', { value: theme.id }, theme.name));
  for (const type of CPB.renderer.trailTypes) studio.trailType.append(el('option', { value: type }, type[0].toUpperCase() + type.slice(1)));
  studio.trailType.value = 'bands';

  const draft = (id) => ({
    id, name: studio.elements.name.value.trim() || 'My theme', base: studio.base.value,
    trail: studio.trailType.value, colors: [studio.c1.value, studio.c2.value, studio.c3.value],
  });

  studio.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (settings.custom.length >= 50) {
      $('studioNote').textContent = 'You have 50 themes. Delete one to save another.';
      return;
    }
    const theme = draft(`custom-${Date.now().toString(36)}`);
    await CPB.storage.update((s) => ({ custom: [...s.custom, theme] }));
    render(await CPB.storage.selectTheme(theme.id));
    $('studioNote').textContent = `Saved and in use: ${theme.name}`;
  });

  function renderCustom() {
    $('customList').replaceChildren(...settings.custom.map((c) => el('li', {},
      el('span', {}, c.name),
      el('button', { class: 'button', onclick: () => CPB.storage.selectTheme(c.id).then(render) }, settings.themeId === c.id ? 'In use' : 'Use'),
      el('button', {
        class: 'button',
        onclick: () => confirm(`Delete "${c.name}"?`) && CPB.storage.update((s) => ({
          custom: s.custom.filter((x) => x.id !== c.id),
          themeId: s.themeId === c.id ? CPB.DEFAULTS.themeId : s.themeId,
          favorites: s.favorites.filter((x) => x !== c.id),
        })).then(render),
      }, 'Delete'))));
  }

  /* ---------- imported characters ---------- */

  const importForm = $('importForm');
  importForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const note = $('importNote');
    try {
      if (imports.length >= 10) throw new Error('You have 10 imports. Delete one first.');
      note.textContent = 'Reading the picture\u2026';
      const item = await CPB.importer.fromFile(importForm.elements.file.files[0], {
        name: importForm.elements.name.value.trim(),
        sheetFrames: Number(importForm.elements.sheetFrames.value) || 1,
      });
      await setImports([...imports, item]);
      render(await CPB.storage.selectTheme(item.id));
      note.textContent = `Imported and in use: ${item.name} (${item.frames} frames)`;
      importForm.reset();
    } catch (error) {
      note.textContent = `Couldn't import it. ${error.message}`;
    }
  });

  async function setImports(next) {
    await CPB.storage.saveImports(next);
    imports = next;
    await CPB.themes.setImports(imports);
    key = '';
    render();
  }

  function renderImports() {
    $('importList').replaceChildren(...imports.map((item) => el('li', {},
      el('span', {}, `${item.name} (${item.frames} frames)`),
      el('button', { class: 'button', onclick: () => CPB.storage.selectTheme(item.id).then(render) }, settings.themeId === item.id ? 'In use' : 'Use'),
      el('button', {
        class: 'button',
        onclick: async () => {
          if (!confirm(`Delete "${item.name}"?`)) return;
          render(await CPB.storage.update((s) => ({ themeId: s.themeId === item.id ? CPB.DEFAULTS.themeId : s.themeId })));
          await setImports(imports.filter((i) => i.id !== item.id));
        },
      }, 'Delete'))));
  }

  function renderVisibility() {
    const y = window.scrollY;
    $('visibility').replaceChildren(...CPB.themes.all(settings.custom).map((theme) => el('label', {},
      el('input', {
        type: 'checkbox',
        checked: !settings.hidden.includes(theme.id),
        onchange: (e) => CPB.storage.update((s) => ({
          hidden: e.target.checked ? s.hidden.filter((h) => h !== theme.id) : [...s.hidden, theme.id],
        })).then(render),
      }), theme.name)));
    window.scrollTo(0, y);
  }

  let key = '';
  function render(next) {
    if (next) settings = next;
    CPB.ui.applyAppearance(settings);
    fillForm();
    const nextKey = JSON.stringify([settings.custom, settings.hidden, settings.themeId]);
    if (nextKey !== key) {
      key = nextKey;
      renderCustom();
      renderImports();
      renderVisibility();
    }
  }

  let time = 0;
  let last = 0;
  function tick(now) {
    const still = CPB.renderer.isStill(settings);
    if (last && !still) time += Math.min(0.1, (now - last) / 1000);
    last = now;
    const played = still ? 0.6 : 0.08 + ((time * 0.07) % 0.86);
    const theme = CPB.themes.get(settings.themeId, settings.custom);
    preview($('preview'), theme, settings, { played, time, moving: !still, base: 1.75, inset: 40, y: 0.74 });
    const mine = CPB.themes.get('custom-draft', [draft('custom-draft')]);
    preview($('studioPreview'), mine, { ...settings, trail: true, trailStyle: 'theme' }, { played, time, moving: !still, inset: 40, y: 0.74 });
    requestAnimationFrame(tick);
  }

  CPB.storage.onChange(render);
  render();
  requestAnimationFrame(tick);
  if (location.hash) $(location.hash.slice(1))?.scrollIntoView();
})();
