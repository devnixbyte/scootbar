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
