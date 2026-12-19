'use strict';
globalThis.CPB = globalThis.CPB || {};

/*
 * Draws one progress-bar scene (track, trail, particles, character) on a canvas.
 * Used by the YouTube overlay, the popup previews and the options page, so what you
 * preview is what you get. It keeps no state: the picture depends only on its input.
 */
CPB.renderer = (() => {
  const rect = (ctx, x, y, w, h, c) => {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  };
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  /* ---------- colour helpers and the small icons stamped on ribbons ---------- */

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, k) => {
    const [p, q] = [rgb(a), rgb(b)];
    return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
  };
  const lightness = (hex) => { const [r, g, b] = rgb(hex); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };

  const MOTIFS = {
    paw: ['x.x.x', '.....', '.xxx.', '.xxx.'],
    heart: ['.x.x.', 'xxxxx', '.xxx.', '..x..'],
    star: ['..x..', 'xxxxx', '.xxx.', '.x.x.'],
    note: ['..xx.', '..x.x', '..x..', 'xxx..', 'xxx..'],
    bubble: ['.xx.', 'x..x', 'x..x', '.xx.'],
    drop: ['..x..', '.xxx.', 'xxxxx', '.xxx.'],
    leaf: ['...xx', '.xxx.', 'xxx..', 'x....'],
    flame: ['..x..', '.xx..', '.xxx.', 'xx.xx', '.xxx.'],
    bone: ['x...x', 'xxxxx', 'x...x'],
    snow: ['x.x.x', '.xxx.', 'xxxxx', '.xxx.', 'x.x.x'],
    spark: ['..x..', '..x..', 'xx.xx', '..x..', '..x..'],
    bolt: ['..xx', '.xx.', 'xxxx', '.xx.', 'xx..'],
    diamond: ['..x..', '.xxx.', 'xxxxx', '.xxx.', '..x..'],
    arrow: ['x..', '.x.', '..x', '.x.', 'x..'],
    moon: ['.xxx', 'xx..', 'x...', 'xx..', '.xxx'],
    fish: ['x..xx.', 'xxxxxx', 'x..xx.'],
    flower: ['.x.x.', 'xx.xx', '.x.x.', 'xx.xx', '.x.x.'],
    block: ['xxx', 'xxx', 'xxx'],
    dot: ['xx', 'xx'],
  };

  function stamps(ctx, { x0, x1, y, h, u, t, motifs, base }) {
    const px = Math.max(1, Math.round(u));
    const pale = lightness(base) > 0.72;
    const ink = pale ? mix(base, '#000000', 0.55) : '#fff8ec';
    const gap = 13 * px;
    const walked = Math.floor(t * 8) * 2 * px; // moves in steps, like pixel animation
    cells(x0, x1, gap, walked, (x, w, i) => {
      if (w < 6 * px) return;
      const shape = MOTIFS[motifs[((i % motifs.length) + motifs.length) % motifs.length]];
      // An icon taller than a thin bar is skipped rather than spilling out of it.
      if (shape.length * px > h) return;
      const slack = Math.min(px, Math.floor((h - shape.length * px) / 2));
      const top = y - (shape.length * px) / 2 + (i % 2 ? -slack : slack);
      shape.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] !== 'x') continue;
          if (!pale) rect(ctx, x + (c + 1) * px, top + (r + 1) * px, px, px, 'rgba(20,8,30,.3)'); // soft shadow
          rect(ctx, x + c * px, top + r * px, px, px, ink);
        }
      });
    });
  }

  /*
   * Comet Cat's stretch ahead of the character. What has loaded glows blue with
   * light running through it and ends in a bright marker; the rest is dark space with drifting stars.
   */
  function ahead(ctx, { head, end, loaded, y, h, dpr, t }) {
    if (end <= head) return;
    const top = y - h / 2;
    const edge = Math.max(1, Math.round(dpr));
    const full = Math.min(end, Math.max(head, loaded));

    rect(ctx, head, top, end - head, h, '#141c38');
    ctx.save();
    ctx.beginPath();
    ctx.rect(head, top, end - head, h);
    ctx.clip();

    // stars stream towards the character, each twinkling on its own beat
    const gap = 26 * dpr;
    const drift = (t * 22 * dpr) % gap;
    for (let i = Math.floor((head + drift) / gap); i * gap - drift < end; i++) {
      const x = Math.round(i * gap - drift + hash(i) * gap * 0.6);
      if (x < full) continue;
      const mid = Math.round(top + edge * 2 + hash(i + 7) * Math.max(0, h - edge * 4));
      const beat = (Math.floor(t * 4 + hash(i + 3) * 8) % 4 + 4) % 4;
      rect(ctx, x, mid, edge, edge, beat ? '#aebcff' : '#ffffff');
      if (beat === 2) {
        rect(ctx, x - edge, mid, edge * 3, edge, '#aebcff');
        rect(ctx, x, mid - edge, edge, edge * 3, '#aebcff');
        rect(ctx, x, mid, edge, edge, '#ffffff');
      }
    }

    if (full > head) {
      rect(ctx, head, top, full - head, h, '#2b4f9e');
      rect(ctx, head, top, full - head, Math.max(edge, h * 0.3), '#3f6cc4');
      ctx.save();
      ctx.beginPath();
      ctx.rect(head, top, full - head, h);
      ctx.clip();
      // slanted bands of light moving towards the loaded end
      const span = 22 * dpr;
      for (let x = head - span + ((t * 30 * dpr) % span); x < full + h; x += span) {
        ctx.fillStyle = 'rgba(160,215,255,.28)';
        ctx.beginPath();
        ctx.moveTo(x, top + h);
        ctx.lineTo(x + h * 0.7, top);
        ctx.lineTo(x + h * 0.7 + 6 * dpr, top);
        ctx.lineTo(x + 6 * dpr, top + h);
        ctx.fill();
      }
      ctx.restore();
      // where loading has got to
      if (full < end) {
        const glow = 0.35 + 0.25 * Math.sin(t * 4);
        rect(ctx, full - edge * 5, top, edge * 5, h, `rgba(150,225,255,${glow.toFixed(2)})`);
        rect(ctx, full - edge * 2, top, edge * 2, h, '#d9f4ff');
      }
    }
    ctx.restore();
    rect(ctx, head, top, end - head, edge, 'rgba(170,200,255,.35)');
    rect(ctx, head, top + h - edge, end - head, edge, 'rgba(10,14,30,.55)');
  }

  /* ---------- trails: each fills x0..x1, vertically centred on y, about h tall ---------- */

  /* Calls fn(x, width, index) for consecutive cells of the trail. */
  function cells(x0, x1, size, offset, fn) {
    const shift = ((offset % size) + size) % size;
    for (let x = x0 - shift, i = -Math.floor(offset / size) - 1; x < x1; x += size, i++) {
      const left = Math.max(x, x0);
      const w = Math.min(x + size, x1) - left;
      if (w > 0) fn(left, w, i);
    }
  }
  const stripesDown = (ctx, x, w, top, h, colors) => colors.forEach((c, i) => {
    const a = Math.round(top + (h * i) / colors.length);
    rect(ctx, x, a, w, Math.round(top + (h * (i + 1)) / colors.length) - a, c);
  });

  const trails = {
    solid(ctx, { x0, x1, y, h, colors, u }) {
      rect(ctx, x0, y - h / 2, x1 - x0, h, colors[0]);
      rect(ctx, x0, y - h / 2, x1 - x0, Math.min(u, h / 3), 'rgba(255,255,255,.35)');
    },
    rainbow(ctx, { x0, x1, y, h, colors, u, t, moving, scale }) {
      const tall = h * (scale || 1.9);
      const seg = u * 5;
      const palette = colors.length >= 3 ? colors : CPB.art.RAINBOW;
      // The last stretch behind the character ripples in steps, like an 8-bit flag.
      cells(x0, x1, seg, t * u * 14, (x, w, i) => {
        const near = x > x1 - seg * 12;
        const lift = near && moving && i % 2 ? u : 0;
        stripesDown(ctx, x, w, y - tall / 2 + lift, tall, palette);
      });
    },
    /*
     * A stepped rainbow, measured in the character's art pixels: blocks 4 wide whose height
     * alternates by 1.
     */
    stepped(ctx, { x0, x1, y, colors, u, t }) {
      const flip = Math.floor(t * 7) % 2;
      cells(x0, x1, u * 4, -(x1 % (u * 4)), (x, w, i) => {
        const step = (((i + flip) % 2) + 2) % 2;
        stripesDown(ctx, x, w, y - u * 9.5 + step * u, u * 18, colors);
      });
    },
    /* Smooth bar in the theme's colour; rainbow themes keep all their stripes. */
    flat(ctx, { x0, x1, y, h, colors, striped }) {
      stripesDown(ctx, x0, x1 - x0, y - h / 2, h, striped ? colors : colors.slice(0, 1));
    },
    /* A shaded ribbon carrying small icons that step backwards along it. */
    ribbon(ctx, { x0, x1, y, h, colors, u, t, motifs }) {
      const shades = colors.length >= 3 ? colors
        : [mix(colors[0], '#ffffff', 0.35), colors[0], colors[0], mix(colors[0], '#000000', 0.22)];
      stripesDown(ctx, x0, x1 - x0, y - h / 2, h, shades);
      stamps(ctx, { x0, x1, y, h, u, t, motifs, base: shades[shades.length >> 1] });
    },
    /* Astro Shiba's own: paw prints and now and then a heart. */
    paws(ctx, { x0, x1, y, h, colors, u, t }) {
      stripesDown(ctx, x0, x1 - x0, y - h / 2, h, colors);
      stamps(ctx, { x0, x1, y, h, u, t, motifs: ['paw', 'paw', 'paw', 'paw', 'heart'], base: colors[1] });
    },
    bands(ctx, { x0, x1, y, h, colors }) {
      stripesDown(ctx, x0, x1 - x0, y - h * 0.75, h * 1.5, colors);
    },
    stripes(ctx, { x0, x1, y, h, colors, u, t }) {
      const top = y - h / 2;
      rect(ctx, x0, top, x1 - x0, h, colors[0]);
      const rows = Math.max(1, Math.round(h / u));
      for (let r = 0; r < rows; r++) {
        cells(x0, x1, u * 8, t * u * 10 + r * u, (x, w, i) => {
          if (i % 2) rect(ctx, x, top + r * u, w, Math.min(u, h - r * u), colors[1] || 'rgba(255,255,255,.5)');
        });
      }
    },
    checker(ctx, { x0, x1, y, h, colors, u }) {
      const s = Math.max(u, h / 2);
      cells(x0, x1, s, 0, (x, w, i) => {
        rect(ctx, x, y - s, w, s, colors[i & 1]);
        rect(ctx, x, y, w, s, colors[(i + 1) & 1] || colors[0]);
      });
    },
    dashes(ctx, { x0, x1, y, h, colors, u, t }) {
      cells(x0, x1, u * 9, t * u * 16, (x, w) => rect(ctx, x, y - h / 4, Math.min(w, u * 6), Math.max(u, h / 2), colors[0]));
    },
    dots(ctx, { x0, x1, y, h, colors, u, t }) {
      cells(x0, x1, u * 6, t * u * 6, (x, w, i) => {
        const s = Math.min(w, h);
        const hop = i % 2 ? u / 2 : -u / 2;
        rect(ctx, x, y - s / 2 + hop, s, s, colors[Math.abs(i) % colors.length]);
      });
    },
    water(ctx, { x0, x1, y, h, colors, u, t }) {
      cells(x0, x1, u * 2, t * u * 12, (x, w, i) => {
        const wave = Math.round(Math.sin(i / 1.6)) * u;
        rect(ctx, x, y - h / 2 + wave, w, h, colors[1] || colors[0]);
        rect(ctx, x, y - h / 2 + wave, w, Math.max(u, h / 3), colors[0]);
      });
    },
    fire(ctx, { x0, x1, y, h, colors, u, t }) {
      rect(ctx, x0, y - h / 2, x1 - x0, h, colors[0]);
      cells(x0, x1, u * 2, 0, (x, w, i) => {
        const k = Math.floor(t * 10);
        rect(ctx, x, y - h / 2 - u * Math.floor(hash(i + k * 7) * 3), w, h * 0.8, colors[1] || colors[0]);
        rect(ctx, x, y - h / 4 - u * Math.floor(hash(i * 3 + k) * 2), w, h * 0.4, colors[2] || colors[0]);
      });
    },
    sparkle(ctx, { x0, x1, y, h, colors, u, t }) {
      rect(ctx, x0, y - h / 2, x1 - x0, h, colors[0]);
      cells(x0, x1, u * 9, 0, (x, w, i) => {
        if (hash(i + Math.floor(t * 4) * 13) < 0.55 || w < u * 3) return;
        const cx = x + u * 3;
        const cy = y + (hash(i) - 0.5) * h;
        const c = colors[1] || '#ffffff';
        rect(ctx, cx - u, cy, u * 3, u, c);
        rect(ctx, cx, cy - u, u, u * 3, c);
      });
    },
    beam(ctx, { x0, x1, y, h, colors, u, t }) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      rect(ctx, x0, y - h, x1 - x0, h * 2, colors[0]);
      ctx.restore();
      rect(ctx, x0, y - h / 4, x1 - x0, Math.max(u, h / 2), colors[1] || '#ffffff');
      cells(x0, x1, u * 14, -t * u * 30, (x, w) => rect(ctx, x, y - h / 2, Math.min(w, u * 4), h, colors[0]));
    },
    rails(ctx, { x0, x1, y, h, colors, u }) {
      cells(x0, x1, u * 5, 0, (x, w) => rect(ctx, x, y - h * 0.7, Math.min(w, u * 2), h * 1.4, colors[1] || '#8a5a38'));
      rect(ctx, x0, y - h / 2, x1 - x0, u, colors[0]);
      rect(ctx, x0, y + h / 2 - u, x1 - x0, u, colors[0]);
    },
    road(ctx, { x0, x1, y, h, colors, u, t }) {
      rect(ctx, x0, y - h * 0.7, x1 - x0, h * 1.4, colors[0]);
      cells(x0, x1, u * 10, t * u * 40, (x, w) => rect(ctx, x, y - u / 2, Math.min(w, u * 5), u, colors[1] || '#ffffff'));
    },
    grass(ctx, { x0, x1, y, h, colors, u }) {
      rect(ctx, x0, y - h / 2, x1 - x0, h, colors[1] || colors[0]);
      rect(ctx, x0, y - h / 2, x1 - x0, Math.max(u, h / 3), colors[0]);
      cells(x0, x1, u * 3, 0, (x, w, i) => rect(ctx, x, y - h / 2 - u * (1 + Math.floor(hash(i) * 2)), Math.min(w, u), u * 2, colors[0]));
    },
    bricks(ctx, { x0, x1, y, h, colors, u }) {
      rect(ctx, x0, y - h / 2, x1 - x0, h, colors[0]);
      rect(ctx, x0, y, x1 - x0, u / 2 || 1, colors[1]);
      cells(x0, x1, u * 6, 0, (x) => rect(ctx, x, y - h / 2, u / 2 || 1, h / 2, colors[1]));
      cells(x0, x1, u * 6, u * 3, (x) => rect(ctx, x, y, u / 2 || 1, h / 2, colors[1]));
    },
    slime(ctx, { x0, x1, y, h, colors, u, t }) {
      rect(ctx, x0, y - h / 2, x1 - x0, h, colors[0]);
      rect(ctx, x0, y - h / 2, x1 - x0, Math.max(1, u / 2), 'rgba(255,255,255,.55)');
      cells(x0, x1, u * 11, 0, (x, w, i) => {
        const drip = Math.round((1 + Math.sin(t * 2 + i * 2.3)) * 1.5) * u;
        rect(ctx, x, y + h / 2, Math.min(w, u * 2), drip, colors[0]);
      });
    },
    ice(ctx, { x0, x1, y, h, colors, u, t }) {
      rect(ctx, x0, y - h / 2, x1 - x0, h, colors[1] || colors[0]);
      rect(ctx, x0, y - h / 2, x1 - x0, Math.max(u, h / 2.5), colors[0]);
      cells(x0, x1, u * 13, -t * u * 3, (x, w) => rect(ctx, x, y - h / 2, Math.min(w, u * 2), u, '#ffffff'));
    },
    keys(ctx, { x0, x1, y, h, colors, u }) {
      const tall = Math.max(h * 1.4, u * 4);
      rect(ctx, x0, y - tall / 2, x1 - x0, tall, colors[0]);
      cells(x0, x1, u * 3, 0, (x, w, i) => {
        rect(ctx, x, y - tall / 2, u / 2 || 1, tall, colors[1]);
        if (![2, 6].includes(((i % 7) + 7) % 7)) rect(ctx, x + u * 2, y - tall / 2, Math.min(w, u * 2), tall * 0.55, colors[1]);
      });
    },
    equalizer(ctx, { x0, x1, y, h, colors, u, t }) {
      cells(x0, x1, u * 3, 0, (x, w, i) => {
        const tall = h * (0.7 + 0.9 * Math.abs(Math.sin(t * 5 + i * 0.9) * hash(i)));
        rect(ctx, x, y + h / 2 - tall, Math.min(w, u * 2), tall, colors[Math.abs(i) % colors.length]);
      });
    },
  };

  /* ---------- particles streaming behind the character ---------- */

  const SHAPES = {
    star: ['.x.', 'xxx', '.x.'],
    spark: ['x.x', '.x.', 'x.x'],
    note: ['.xx', '.x.', 'xx.'],
    heart: ['x.x', 'xxx', '.x.'],
    bubble: ['.x.', 'x.x', '.x.'],
    drop: ['.x', 'xx'],
    dust: ['xx', 'xx'],
    smoke: ['.xx.', 'xxxx', '.xx.'],
    ember: ['x', 'x'],
    crumb: ['x'],
    snow: ['x'],
    pollen: ['x'],
    leaf: ['.x', 'x.'],
    paw: ['x.x', '.x.', 'xxx'],
  };
  const FX_COLORS = {
    star: ['#ffffff', '#ffe135'], spark: ['#ffffff', '#ffe135', '#7ad9ff'], note: ['#ffffff', '#ff8fb1', '#7ad9ff'],
    heart: ['#ff6b8f', '#ff8fb1'], bubble: ['#bfefff'], drop: ['#7ad9ff'], dust: ['#d8d2c4', '#b5ad9c'],
    smoke: ['#e4e4ee', '#b9bbcc'], ember: ['#ff9a1f', '#ffe135'], crumb: ['#ffd23f', '#c98a4b'],
    snow: ['#ffffff'], pollen: ['#ffd23f'], leaf: ['#ff9a1f', '#c9a227'], paw: ['#c9c9da'],
  };
  const RISES = { bubble: 1, note: 1, heart: 1, ember: 1, smoke: 1 };

  function particles(ctx, kind, x, y, u, t) {
    const shape = SHAPES[kind];
    if (!shape) return;
    const colors = FX_COLORS[kind];
    const count = 7;
    for (let i = 0; i < count; i++) {
      const life = t * 0.9 + i / count;
      const age = life % 1;
      const seed = Math.floor(life) * count + i;
      const px = x - age * u * 38 - hash(seed) * u * 4;
      let py = y + (hash(seed + 3) - 0.5) * u * 14;
      if (RISES[kind]) py -= age * u * 9;
      else if (kind === 'drop' || kind === 'crumb' || kind === 'snow') py += age * u * 7;
      ctx.globalAlpha = 1 - age;
      ctx.fillStyle = colors[seed % colors.length];
      shape.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) {
          if (row[c] === 'x') ctx.fillRect(Math.round(px + c * u), Math.round(py + r * u), u, u);
        }
      });
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- scene ---------- */

  /* Star shapes on a 7x7 grid, in the order one star cycles through them. */
  const STAR_FRAMES = [
    [[3, 3]],
    [[3, 2], [2, 3], [3, 3], [4, 3], [3, 4]],
    [[3, 1], [3, 2], [1, 3], [2, 3], [4, 3], [5, 3], [3, 4], [3, 5]],
    [[3, 0], [3, 1], [0, 3], [1, 3], [3, 3], [5, 3], [6, 3], [3, 5], [3, 6]],
    [[3, 0], [1, 1], [5, 1], [0, 3], [6, 3], [1, 5], [5, 5], [3, 6]],
    [[3, 0], [0, 3], [6, 3], [3, 6]],
  ];

  /* Two rows of stars drifting left in steps, timed with the 70 ms frames of the flagship cat. */
  function scrollingStars(ctx, { x0, width, y, h, dpr, t, head, inner }) {
    const step = Math.floor(t / 0.07);
    const period = 56 * dpr;
    const shift = (step * 5 * dpr) % period;
    const px = Math.max(1, Math.round(dpr));
    ctx.save();
    ctx.beginPath();
    // All of the bar ahead of the character; behind it only the rim, so the trail stays clean.
    const rim = (h - inner) / 2;
    ctx.rect(head, y - h / 2, x0 + width - head, h);
    ctx.rect(x0, y - h / 2, head - x0, rim);
    ctx.rect(x0, y + h / 2 - rim, head - x0, rim);
    ctx.clip();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#cfe4ff';
    for (let x = x0 - shift; x < x0 + width + period; x += period) {
      [[6, -4, 0], [34, 4, 3]].forEach(([dx, dy, offset]) => {
        for (const [sx, sy] of STAR_FRAMES[(Math.floor(step / 2) + offset) % STAR_FRAMES.length]) {
          ctx.fillRect(Math.round(x + (dx + sx - 3) * dpr), Math.round(y + (dy + sy - 3) * dpr), px, px);
        }
      });
    }
    ctx.restore();
  }

  const TRACKS = {
    youtube: { rest: 'rgba(255,255,255,.22)', buffered: 'rgba(255,255,255,.4)' },
    dark: { rest: '#1b1830', buffered: '#4a4568' },
    night: { rest: '#141b45', buffered: '#2f3d7d', stars: true },
    light: { rest: '#e9e7f4', buffered: '#bdb8da' },
    space: { rest: '#1f334f', buffered: '#243a57', rim: '#10396e', stars: scrollingStars },
  };

  /* Size of one art pixel in device pixels. */
  const unit = (settings, dpr, base = 1.75) => {
    // The clean look uses a smaller character.
    const exact = base * (settings.look === 'clean' ? 0.7 : 1) * dpr;
    // Sharp pixels snaps the normal size to whole pixels; the size setting then scales from there,
    // so every step of it is visible.
    return (settings.pixelPerfect ? Math.max(1, Math.round(exact)) : exact) * settings.size;
  };

  /* A theme may ask for a thicker bar; the thickness slider scales it. */
  const barHeight = (theme, settings, dpr) => {
    const roomy = settings.look === 'clean' && theme.trail.type !== 'rainbow' ? 12 : 6;
    const tall = theme.bar || roomy;
    // (Comet Cat asks for 16 itself, which gives six even stripes.)
    return Math.max(2, Math.round((settings.thickness * tall * dpr) / 6));
  };

  /*
   * For in-between sizes: enlarge by a whole number first, then smooth down. Every art pixel
   * keeps the same width, which plain nearest-neighbour scaling cannot do at 1.5x.
   */
  const enlarged = new WeakMap(); // frame -> { factor, canvas }
  function sharpFrame(frame, scale) {
    const factor = Math.ceil(scale) * 2;
    let hit = enlarged.get(frame);
    if (!hit || hit.factor !== factor) {
      const canvas = frame.ownerDocument.createElement('canvas');
      canvas.width = frame.width * factor;
      canvas.height = frame.height * factor;
      const c = canvas.getContext('2d');
      c.imageSmoothingEnabled = false;
      c.drawImage(frame, 0, 0, canvas.width, canvas.height);
      hit = { factor, canvas };
      enlarged.set(frame, hit);
    }
    return hit.canvas;
  }

  /* Characters in the clean style are drawn a quarter bigger than their whole-pixel size. */
  const zoom = (settings) => (settings.look === 'clean' ? 1.25 : 1);

  const stillFrame = (theme) => Math.min(1, theme.frames - 1);

  /*
   * scene: { x0, width, y, dpr, played, buffered, hover, theme, settings, time, moving, still, base }
   * x0, width and y are in device pixels; played, buffered and hover are fractions.
   * overhang is how far the character may stick out past either end of the track.
   */
  function draw(ctx, scene) {
    const { x0, width, y, dpr, theme, settings, still } = scene;
    const t = still ? 0 : scene.time * settings.speed;
    const u = unit(settings, dpr, scene.base);
    const h = barHeight(theme, settings, dpr);
    const clean = settings.look === 'clean';
    const end = x0 + width;
    const head = x0 + width * Math.min(1, Math.max(0, scene.played || 0));
    // Comet Cat has its own animated track ahead of it, unless another background was chosen.
    const animated = settings.background === 'youtube' && theme.id === 'comet-cat';
    const backdrop = settings.background === 'youtube' && theme.background ? theme.background : settings.background;
    const track = (!animated && TRACKS[backdrop]) || TRACKS.youtube;
    const hover = () => {
      if (scene.hover != null) rect(ctx, head, y - h / 2, x0 + width * scene.hover - head, h, 'rgba(255,255,255,.4)');
    };
    ctx.imageSmoothingEnabled = false;

    rect(ctx, x0, y - h / 2, width, h, track.rest);
    rect(ctx, x0, y - h / 2, width * Math.min(1, scene.buffered || 0), h, track.buffered);
    if (track.stars === true) {
      for (let i = 0; i < width / (18 * dpr); i++) {
        if (hash(i + Math.floor(t * 2 + i)) < 0.3) continue;
        rect(ctx, x0 + hash(i) * width, y - h / 2 + hash(i + 9) * (h - dpr), dpr, dpr, '#ffffff');
      }
    }

    if (!animated) hover();

    let tall = false; // the stepped rainbow stands taller than the bar, so nothing is drawn across it
    if (settings.trail && head > x0) {
      // Rainbow themes stay a plain rainbow in the clean style; the rest become ribbons with icons.
      const striped = theme.trail.type === 'rainbow' || theme.trail.type === 'stepped';
      const own = theme.trail.own || striped;
      const type = settings.trailStyle !== 'theme' ? settings.trailStyle
        : !clean || theme.trail.own ? theme.trail.type : own ? 'flat' : 'ribbon';
      const chosen = (striped || ['rainbow', 'stepped'].includes(settings.trailStyle)) && CPB.PALETTES[settings.palette].colors;
      const colors = chosen || (['rainbow', 'stepped'].includes(settings.trailStyle) ? CPB.art.RAINBOW
        : (type === 'flat' && theme.trail.flat) || (type === 'ribbon' && theme.trail.accent ? [theme.trail.accent] : theme.trail.colors));
      tall = type === 'stepped';
      const from = head - (head - x0) * (settings.trailLength / 100);
      if (from > x0) rect(ctx, x0, y - h / 2, from - x0, h, theme.trail.colors[0]);
      // With a rim, the flat trail sits inside it so that no stripe is hidden.
      const inner = track.rim && type === 'flat' ? Math.max(2, h - 4 * dpr) : h;
      (Object.hasOwn(trails, type) ? trails[type] : trails.solid)(ctx, { x0: from, x1: head, y, h: inner, colors, u: type === 'stepped' ? u * zoom(settings) : Math.max(1, Math.round(u)), t, moving: !still, scale: theme.trail.scale, striped, motifs: motifsFor(theme) });
    } else {
      rect(ctx, x0, y - h / 2, head - x0, h, theme.trail.colors[0]);
    }

    if (track.rim) {
      const edge = Math.min(2 * dpr, h / 4);
      const left = tall ? head : x0;
      rect(ctx, left, y - h / 2, end - left, edge, track.rim);
      rect(ctx, left, y + h / 2 - edge, end - left, edge, track.rim);
    }
    if (typeof track.stars === 'function') track.stars(ctx, { x0: tall ? head : x0, width: tall ? end - head : width, y, h, dpr, t, head, inner: Math.max(2, h - 4 * dpr) });

    if (animated) {
      ahead(ctx, { head, end, loaded: x0 + width * Math.min(1, scene.buffered || 0), y, h, dpr, t });
      hover();
    }

    const frames = CPB.themes.frames(theme);
    const beat = t * theme.fps;
    const frame = still ? stillFrame(theme) : Math.floor(beat) % frames.length;
    const scale = u * zoom(settings);
    const sw = Math.round(theme.w * scale);
    const sh = Math.round(theme.h * scale);

    let lift = 0;
    if (!still) {
      if (theme.motion === 'hop') lift = -Math.round(Math.sin(((beat / theme.frames) % 1) * Math.PI) * 5) * u;
      else if (theme.motion === 'fly') lift = Math.round(Math.sin(t * 5) * 1.3) * u;
      else if (theme.motion === 'swim' || theme.motion === 'float') lift = Math.round(Math.sin(t * 3) * 1.4) * u;
    }
    const position = settings.position !== 'theme' ? settings.position
      : clean || theme.anchor === 'center' ? 'center' : 'feet';
    let top;
    if (position === 'center') top = y - sh / 2;
    else if (position === 'above') top = y - h / 2 - sh - 2 * u;
    else top = y - sh + h / 2 + 2 * u;

    if (settings.effects && !clean && theme.fx && !still) particles(ctx, theme.fx, head - sw / 3, top + sh / 2, u, t);
    // Centred on the playback position; only at the very ends is it held back from being cut off.
    const overhang = scene.overhang ?? sw;
    const left = Math.min(end + overhang - sw, Math.max(x0 - overhang, head - sw / 2));
    const whole = Math.abs(sw / frames[frame].width - Math.round(sw / frames[frame].width)) < 0.01;
    ctx.imageSmoothingEnabled = !whole;
    ctx.drawImage(whole ? frames[frame] : sharpFrame(frames[frame], scale), Math.round(left), Math.round(top + lift), sw, sh);
    ctx.imageSmoothingEnabled = false;
  }

  /* Space a character can need above and below the track, in device pixels. */
  function extent(theme, settings, dpr, base) {
    const u = unit(settings, dpr, base);
    const h = barHeight(theme, settings, dpr);
    const scale = u * zoom(settings);
    return {
      above: Math.ceil(theme.h * scale + h * 2 + 9 * u),
      below: Math.ceil((theme.h * scale) / 2 + h * 2 + 6 * u),
      side: Math.ceil((theme.w * scale) / 2 + 2 * u),
    };
  }

  const motifsFor = (theme) => CPB.MOTIFS[theme.sprite || theme.id] || [theme.fx === 'heart' ? 'heart' : 'diamond', 'dot'];

  /* Is the reduced-motion setting in force? */
  const isStill = (settings) => settings.reducedMotion === 'on'
    || (settings.reducedMotion === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches);

  return { draw, extent, unit, zoom, barHeight, isStill, trailTypes: Object.keys(trails) };
})();
