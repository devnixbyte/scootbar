'use strict';
/* Keeps the toolbar button in step with the on/off setting and handles the keyboard shortcut. */
async function showState(settings) {
  await browser.action.setBadgeText({ text: settings.enabled ? '' : 'off' });
  await browser.action.setBadgeBackgroundColor({ color: '#5b5674' });
}

CPB.storage.onChange(showState);
browser.runtime.onStartup.addListener(() => CPB.storage.load().then(showState));
browser.runtime.onInstalled.addListener(() => CPB.storage.load().then(showState));

browser.commands.onCommand.addListener((command) => {
  if (command === 'toggle-bar') CPB.storage.update((s) => ({ enabled: !s.enabled }));
});

/*
 * Earlier builds added characters of their own to your imports (ids starting "local-"). They no
 * longer ship, so the saved copies are removed. Pictures you imported yourself are untouched.
 */
async function removeRetiredCharacters() {
  const imports = await CPB.storage.loadImports();
  const kept = imports.filter((i) => !String(i.id).startsWith('local-'));
  if (kept.length === imports.length) return;
  const current = (id) => !String(id).startsWith('local-');
  await CPB.storage.saveImports(kept);
  await CPB.storage.update((s) => ({
    themeId: current(s.themeId) ? s.themeId : CPB.DEFAULTS.themeId,
    favorites: s.favorites.filter(current),
    recents: s.recents.filter(current),
  }));
}
removeRetiredCharacters();
