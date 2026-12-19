'use strict';
globalThis.CPB = globalThis.CPB || {};

CPB.messaging = {
  STATUS: 'cpb:status',
  /* Ask the content script in the active tab what it is doing. null when it is not a YouTube tab. */
  async activeTabStatus() {
    try {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      return tab ? await browser.tabs.sendMessage(tab.id, { type: this.STATUS }) : null;
    } catch {
      return null;
    }
  },
};
