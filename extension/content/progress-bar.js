'use strict';
globalThis.CPB = globalThis.CPB || {};

/*
 * One overlay per YouTube player. The overlay is a click-through canvas placed inside
 * YouTube's own progress bar, so seeking, scrubbing previews, keyboard shortcuts and
 * screen-reader support remain YouTube's.
 */
CPB.ProgressBar = class {
  /*
   * host:   element the canvas is appended to
   * track:  element whose box is the timeline
   * player: the .html5-video-player element that owns the video
   */
  constructor({ host, track, player, shorts, settings, onWake }) {
    this.host = host;
    this.track = track;
    this.player = player;
    this.shorts = shorts;
    this.onWake = onWake;
    this.settings = settings;
    this.video = player.querySelector('video');
    this.time = 0;
    this.lastTick = 0;
    this.scrub = null;
    this.hover = null;
    this.onScreen = true;
    this.abort = new AbortController();

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'cpb-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this.listen();
    this.apply(settings);
  }

  listen() {
    const opts = { signal: this.abort.signal, passive: true };
    const wake = () => this.onWake(this);
    // Capture on the player, so a replaced <video> element is still heard.
    for (const type of ['play', 'playing', 'pause', 'seeking', 'seeked', 'timeupdate', 'progress', 'durationchange', 'emptied', 'ratechange']) {
      this.player.addEventListener(type, wake, { ...opts, capture: true });
    }

    const fraction = (e) => {
      const box = this.track.getBoundingClientRect();
      return box.width ? Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) : 0;
    };
    this.host.addEventListener('pointerdown', (e) => {
      if (e.button === 0) { this.scrub = fraction(e); wake(); }
    }, { ...opts, capture: true });
    this.host.addEventListener('pointermove', (e) => { this.hover = fraction(e); wake(); }, opts);
    this.host.addEventListener('pointerleave', () => { this.hover = null; wake(); }, opts);
    window.addEventListener('pointermove', (e) => {
      if (this.scrub != null) { this.scrub = fraction(e); wake(); }
    }, { ...opts, capture: true });
    for (const type of ['pointerup', 'pointercancel', 'blur']) {
      window.addEventListener(type, () => {
        if (this.scrub != null) { this.scrub = null; wake(); }
      }, { ...opts, capture: true });
    }

    this.resizer = new ResizeObserver(wake);
    this.resizer.observe(this.track);
    this.resizer.observe(this.player);
    // YouTube toggles classes on the player when controls hide, ads start or fullscreen changes.
    this.classes = new MutationObserver(() => { this.syncMode(); wake(); });
    this.classes.observe(this.player, { attributes: true, attributeFilter: ['class'] });
    this.visibility = new IntersectionObserver(([entry]) => { this.onScreen = entry.isIntersecting; wake(); });
    this.visibility.observe(this.player);
  }

  apply(settings) {
    this.settings = settings;
    this.theme = CPB.themes.get(settings.themeId, settings.custom);
    this.host.classList.add('cpb-host');
    this.syncMode();
  }

  /* With "keep visible" on, the canvas moves to the player's bottom edge while controls are hidden. */
  syncMode() {
    if (this.shorts) return;
    const mini = this.settings.keepVisible && this.player.id === 'movie_player'
      && this.player.classList.contains('ytp-autohide') && !this.player.classList.contains('ad-showing');
    const parent = mini ? this.player : this.host;
    if (this.canvas.parentNode !== parent) parent.appendChild(this.canvas);
    this.canvas.classList.toggle('cpb-mini', mini);
    this.mini = mini;
  }

  get controlsHidden() {
    if (this.shorts || this.mini) return false;
    const c = this.player.classList;
    return c.contains('ytp-hide-controls') || (c.contains('ytp-autohide') && this.scrub == null);
  }

  get visible() {
    return this.onScreen && !document.hidden && !this.controlsHidden && this.track.offsetWidth > 0;
  }

  /* True while the character should keep animating. */
  get animating() {
    const v = this.video;
    if (!this.visible || !v || CPB.renderer.isStill(this.settings)) return false;
    return this.settings.moveWhenPaused || (!v.paused && !v.ended && v.readyState > 2);
  }

  currentVideo() {
    if (!this.video || !this.video.isConnected) this.video = this.player.querySelector('video');
    return this.video;
  }

  fractions() {
    const v = this.currentVideo();
    if (!v) return { played: 0, buffered: 0 };
    let start = 0;
    let end = v.duration;
    // Live streams have no finite duration; use the seekable (DVR) window instead.
    const live = !Number.isFinite(end) || this.player.querySelector('.ytp-time-display.ytp-live');
    if (live && v.seekable.length) {
      start = v.seekable.start(0);
      end = v.seekable.end(v.seekable.length - 1);
    }
    const span = end - start;
    if (!Number.isFinite(span) || span <= 0) return { played: 0, buffered: 0 };
    let buffered = 0;
    for (let i = 0; i < v.buffered.length; i++) {
      if (v.buffered.start(i) <= v.currentTime + 0.5) buffered = Math.max(buffered, v.buffered.end(i));
    }
    const clamp = (x) => Math.min(1, Math.max(0, x));
    return { played: this.scrub ?? clamp((v.currentTime - start) / span), buffered: clamp((buffered - start) / span) };
  }

  draw(now) {
    if (this.animating && this.lastTick) this.time += Math.min(0.1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    if (!this.visible) return;

    const { settings, theme, canvas, ctx } = this;
    const dpr = window.devicePixelRatio || 1;
    const host = canvas.parentNode.getBoundingClientRect();
    const track = this.track.getBoundingClientRect();
    const trackWidth = this.mini ? host.width : track.width;
    if (!trackWidth) return;

    const ext = CPB.renderer.extent(theme, settings, dpr);
    const width = Math.round(trackWidth * dpr) + ext.side * 2;
    const height = ext.above + ext.below;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width / dpr}px`;
      canvas.style.height = `${height / dpr}px`;
    } else {
      ctx.clearRect(0, 0, width, height);
    }

    const midY = this.mini
      ? host.height - Math.ceil(Math.max(CPB.renderer.barHeight(theme, settings, 1), (theme.h * CPB.renderer.zoom(settings) * CPB.renderer.unit(settings, dpr)) / dpr) / 2) - 1
      : track.top - host.top + track.height / 2;
    const left = this.mini ? 0 : track.left - host.left;
    // Free room between the ends of the bar and the edge of the player.
    const playerBox = this.player.getBoundingClientRect();
    this.margin = this.shorts || this.mini ? 0 : Math.max(0, track.left - playerBox.left);
    canvas.style.left = `${left - ext.side / dpr}px`;
    canvas.style.top = `${midY - ext.above / dpr}px`;

    const fractions = this.fractions();
    canvas.dataset.played = fractions.played.toFixed(5);
    CPB.renderer.draw(ctx, {
      x0: ext.side, width: width - ext.side * 2, y: ext.above, dpr, theme, settings,
      ...fractions,
      overhang: this.margin * dpr,
      hover: this.mini ? null : this.hover,
      time: this.time, still: CPB.renderer.isStill(settings),
    });
    this.cutChapterGaps(dpr, ext, track);
  }

  /* Keep YouTube's chapter breaks visible through the themed bar. */
  cutChapterGaps(dpr, ext, track) {
    if (this.mini || this.shorts) return;
    const chapters = this.track.querySelectorAll('.ytp-chapter-hover-container');
    if (chapters.length < 2 || chapters.length > 200) return;
    const h = CPB.renderer.barHeight(this.theme, this.settings, dpr);
    chapters.forEach((chapter, i) => {
      if (i === chapters.length - 1) return;
      const box = chapter.getBoundingClientRect();
      this.ctx.clearRect(Math.round((box.right - track.left) * dpr) + ext.side, ext.above - h / 2, Math.max(1, Math.round(2 * dpr)), h);
    });
  }

  get connected() {
    return this.canvas.isConnected && this.track.isConnected && this.player.isConnected;
  }

  destroy() {
    this.abort.abort();
    this.resizer.disconnect();
    this.classes.disconnect();
    this.visibility.disconnect();
    this.canvas.remove();
    this.host.classList.remove('cpb-host');
  }
};
