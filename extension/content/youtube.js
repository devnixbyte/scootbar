'use strict';
/* Entry point: owns the settings, the overlays and the single animation loop. */
(async () => {
  const bars = new Map(); // track element -> ProgressBar
  const dirty = new Set();
  let settings = await CPB.storage.load();
  await CPB.themes.setImports(await CPB.storage.loadImports());
  let frame = null;
  let observer = null;

  function loop(now) {
    frame = null;
    const todo = new Set(dirty);
    dirty.clear();
    let again = false;
    for (const bar of bars.values()) {
      if (bar.animating) {
        todo.add(bar);
        again = true;
      } else {
        bar.lastTick = 0;
      }
    }
    for (const bar of todo) bar.draw(now);
    if (again) request();
  }
  function request() {
    if (frame == null) frame = requestAnimationFrame(loop);
  }
  function wake(bar) {
    dirty.add(bar);
    request();
  }

  function sync(found) {
    const keep = new Set(found.map((f) => f.track));
    for (const [track, bar] of bars) {
      if (!keep.has(track) || !bar.connected) {
        bar.destroy();
        bars.delete(track);
        dirty.delete(bar);
      }
    }
    for (const target of found) {
      if (!bars.has(target.track)) {
        const bar = new CPB.ProgressBar({ ...target, settings, onWake: wake });
        bars.set(target.track, bar);
        wake(bar);
      }
    }
  }

  function start() {
    if (observer) return;
    document.documentElement.classList.add('cpb-on');
    observer = new CPB.PlayerObserver(sync);
    observer.start();
  }

  function stop() {
    observer?.stop();
    observer = null;
    for (const bar of bars.values()) bar.destroy();
    bars.clear();
    dirty.clear();
    cancelAnimationFrame(frame);
    frame = null;
    document.documentElement.classList.remove('cpb-on');
  }

  CPB.storage.onChange((next) => {
    settings = next;
    if (!settings.enabled) return stop();
    start();
    for (const bar of bars.values()) {
      bar.apply(settings);
      wake(bar);
    }
  });

  CPB.storage.onImportsChange(async (items) => {
    await CPB.themes.setImports(items);
    for (const bar of bars.values()) {
      bar.apply(settings);
      wake(bar);
    }
  });

  document.addEventListener('visibilitychange', () => bars.forEach(wake));

  browser.runtime.onMessage.addListener((message) => {
    if (message?.type !== CPB.messaging.STATUS) return undefined;
    const main = [...bars.values()].find((b) => b.player.id === 'movie_player' && b.track.offsetWidth)
      || [...bars.values()].find((b) => b.shorts);
    return Promise.resolve({ youtube: true, hasVideo: !!main, played: main ? main.fractions().played : 0 });
  });

  if (settings.enabled) start();
})();
