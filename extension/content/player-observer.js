'use strict';
globalThis.CPB = globalThis.CPB || {};

/*
 * Finds progress bars as YouTube builds and rebuilds them. YouTube is a single-page app:
 * players appear, move and get replaced without page loads.
 */
CPB.PlayerObserver = class {
  constructor(onChange) {
    this.onChange = onChange;
    this.pending = null;
    this.abort = new AbortController();
  }

  start() {
    // Mutations are only a hint to look again; scans are batched to at most four a second.
    this.observer = new MutationObserver(() => this.schedule());
    this.observer.observe(document.documentElement, { childList: true, subtree: true });
    for (const type of ['yt-navigate-finish', 'yt-page-data-updated', 'fullscreenchange']) {
      document.addEventListener(type, () => this.schedule(), { signal: this.abort.signal });
    }
    this.onChange(this.find());
  }

  schedule() {
    if (this.pending) return;
    this.pending = setTimeout(() => {
      this.pending = null;
      this.onChange(this.find());
    }, 250);
  }

  find() {
    const found = [];
    for (const player of document.getElementsByClassName('html5-video-player')) {
      if (player.id === 'shorts-player') continue;
      const bar = player.querySelector('.ytp-progress-bar');
      if (bar) found.push({ host: bar, track: bar, player, shorts: false });
    }
    // Shorts draw their timeline outside the player, with a different component.
    const shortsPlayer = document.getElementById('shorts-player');
    if (shortsPlayer) {
      for (const host of document.querySelectorAll('yt-progress-bar')) {
        const track = host.querySelector('.ytProgressBarLineProgressBarLine');
        if (track && host.offsetWidth) found.push({ host, track, player: shortsPlayer, shorts: true });
      }
    }
    return found;
  }

  stop() {
    this.observer?.disconnect();
    this.abort.abort();
    clearTimeout(this.pending);
    this.pending = null;
  }
};
