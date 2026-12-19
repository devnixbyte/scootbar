'use strict';
/* The Cosmic Crew: original space companions for Comet Cat. */
(() => {
  const { add } = CPB.themes;
  const { INK } = CPB.art;
  const SUIT = '#eef1ff';
  const SUIT_SHADE = '#b9c0e4';
  const wave = (f, k) => Math.round(Math.sin((f / 8) * Math.PI * 2 - k) * 1.6);
  const bob = (f) => [0, 0, 1, 1, 1, 1, 0, 0][f];

  /* Tall glossy eyes that close once per loop. */
  function eyes(g, f, xs, y) {
    for (const x of xs) {
      if (f === 6) g.px(x, y + 3, INK).rect(x + 1, y + 2, 2, 1, INK).px(x + 3, y + 3, INK);
      else g.box(x, y, 4, 5, INK).rect(x + 1, y + 1, 2, 2, '#ffffff').px(x + 2, y + 3, '#7ad9ff');
    }
  }
  const smile = (g, x, y) => g.px(x, y, INK).rect(x + 1, y + 1, 3, 1, INK).px(x + 4, y, INK);
  const blush = (g, y) => g.rect(21, y, 2, 2, '#ff86a6').rect(34, y, 2, 2, '#ff86a6');

  function flame(g, f, y, colors) {
    const reach = [2, 0, 3, 1, 2, 0, 3, 1][f];
    g.tri(9, 15 + y, 9, 23 + y, reach, 19 + y + (f % 2), colors[0]);
    g.tri(9, 16 + y, 9, 22 + y, reach + 3, 19 + y, colors[1]);
    g.tri(9, 18 + y, 9, 20 + y, reach + 5, 19 + y, colors[2]);
  }

  /* A suited animal with a jetpack and helmet; o describes the animal. */
  function astronaut(g, f, o) {
    const y = bob(f);
    flame(g, f, y, o.flame);
    o.tail?.(g, f, y);
    const leg = (x, offset, c, paw) => {
      const phase = (((f + offset) % 8) / 8) * Math.PI * 2;
      const dx = Math.round(Math.cos(phase) * 2);
      const dy = Math.max(0, Math.round(Math.sin(phase)));
      g.line(x, 22 + y, x + dx, 24 + y - dy, c, 3).rect(x + dx, 25 + y - dy, 4, 2, paw);
    };
    leg(15, 4, SUIT_SHADE, o.shade);
    leg(25, 0, SUIT_SHADE, o.shade);
    g.box(9, 13 + y, 7, 11, '#8d96c4').rect(10, 15 + y, 2, 7, '#c4cbee').rect(9, 18 + y, 7, 2, o.trim);
    g.box(12, 16 + y, 18, 9, SUIT).rect(13, 23 + y, 15, 1, SUIT_SHADE).rect(17, 16 + y, 2, 9, o.trim);
    leg(19, 2, SUIT, o.paw);
    leg(28, 6, SUIT, o.paw);
    g.oval(27, 13 + y, 9, 7, o.fur);
    o.ears?.(g, f, y);
    g.outline();
    o.face(g, f, y);
    for (let py = 0; py < g.h; py++) {
      for (let px = 14; px < g.w; px++) {
        const d = ((px - 27) / 12) ** 2 + ((py - 12 - y) / 11) ** 2;
        if (d > 0.8 && d <= 1 && !g.get(px, py)) g.px(px, py, '#cdefff');
      }
    }
    g.rect(21, 21 + y, 12, 2, '#8d96c4').rect(23, 21 + y, 8, 1, '#c4cbee').px(27, 22 + y, f % 4 < 2 ? '#37ff9a' : o.trim);
    g.line(33, 4 + y, 36, 7 + y, '#ffffff').rect(37, 9 + y, 1, 2, '#ffffff');
  }

  const crew = (def) => add({
    w: 40, h: 29, bar: 14, background: 'space', frames: 8, fps: 12, motion: 'fly', anchor: 'center',
    fx: 'star', isNew: true, crew: true,
    ...def, tags: [...def.tags, 'crew', 'pixel', 'cute'],
  });
  const hot = ['#ff5a1f', '#ffa21f', '#fff27a'];
  const cool = ['#2f6bff', '#37c8ff', '#d9f8ff'];
  const violet = ['#7b3fe4', '#c46bff', '#f6d9ff'];
  const solid = (c) => ({ type: 'solid', colors: [c] });

  crew({
    id: 'astro-shiba', name: 'Astro Shiba', tags: ['animal'], trail: { type: 'paws', own: true, colors: ['#ffb347', '#f79230', '#e9761f', '#cf5c17'] },
    draw(g, f) {
      const coat = '#ee9a3a';
      const cream = '#fff1d8';
      astronaut(g, f, {
        fur: coat, shade: '#c2701f', paw: cream, trim: '#e8434b', flame: hot,
        // the curled tail, wagging
        tail: (p, n, y) => p.oval(10, 11 + y + wave(n, 1), 4, 4, coat).oval(10, 11 + y + wave(n, 1), 2, 2, cream),
        ears: (p, n, y) => p.tri(18, 11 + y, 19, 2 + y, 25, 7 + y, coat).tri(29, 7 + y, 35, 2 + y, 36, 11 + y, coat),
        face: (p, n, y) => {
          p.tri(20, 8 + y, 20, 4 + y, 23, 7 + y, cream).tri(31, 7 + y, 34, 4 + y, 34, 9 + y, cream);
          p.oval(22, 16 + y, 3, 3, cream).oval(33, 16 + y, 3, 3, cream).oval(28, 17 + y, 5, 3, cream);
          p.rect(24, 8 + y, 2, 2, cream).rect(32, 8 + y, 2, 2, cream);
          eyes(p, n, [23, 31], 10 + y);
          p.rect(28, 15 + y, 3, 2, INK).px(28, 15 + y, '#8a86a8');
          smile(p, 27, 17 + y);
          p.rect(28, 19 + y, 3, 2, '#ff6b8f').px(29, 20 + y, '#e0486e');
          blush(p, 16 + y);
        },
      });
    },
  });

  crew({
    id: 'rocket-pup', name: 'Rocket Pup', tags: ['animal'], trail: solid('#e8933f'),
    draw(g, f) {
      astronaut(g, f, {
        fur: '#e8a455', shade: '#b9742f', paw: '#fff0d4', trim: '#2ba8ff', flame: hot,
        tail: (p, n, y) => p.line(13, 19 + y, 9, 12 + y + wave(n, 1), '#e8a455', 3),
        ears: (p, n, y) => p.box(17, 7 + y + (n % 4 < 2 ? 0 : 1), 5, 11, '#8a5128').box(33, 7 + y + (n % 4 < 2 ? 0 : 1), 5, 11, '#8a5128'),
        face: (p, n, y) => {
          p.oval(29, 17 + y, 5, 3, '#fff0d4');
          eyes(p, n, [23, 31], 9 + y);
          p.rect(28, 15 + y, 3, 2, INK);
          smile(p, 27, 17 + y);
          p.rect(29, 19 + y, 2, 2, '#ff6b8f');
        },
      });
    },
  });

  crew({
    id: 'moon-bunny', name: 'Moon Bunny', tags: ['animal'], trail: solid('#ff8fc4'),
    draw(g, f) {
      astronaut(g, f, {
        fur: '#f6f2ff', shade: '#c4bcdf', paw: '#ffd0e2', trim: '#ff8fc4', flame: violet,
        tail: (p, n, y) => p.oval(9, 14 + y + wave(n, 1), 3, 3, '#f6f2ff'),
        ears: (p, n, y) => p.line(21, 8 + y, 18 + wave(n, 0), 1, '#f6f2ff', 4).line(30, 8 + y, 31 + wave(n, 1), 1, '#f6f2ff', 4),
        face: (p, n, y) => {
          p.line(22, 7 + y, 20 + wave(n, 0), 3, '#ffb3d1', 2).line(31, 7 + y, 32 + wave(n, 1), 3, '#ffb3d1', 2);
          eyes(p, n, [23, 31], 9 + y);
          p.rect(28, 15 + y, 3, 1, '#ff5f9e');
          smile(p, 27, 17 + y);
          p.rect(29, 19 + y, 2, 2, '#ffffff');
          blush(p, 15 + y);
        },
      });
    },
  });

  crew({
    id: 'orbit-panda', name: 'Orbit Panda', tags: ['animal'], trail: solid('#4ddf9a'),
    draw(g, f) {
      astronaut(g, f, {
        fur: '#fbfaff', shade: '#2e2a45', paw: '#2e2a45', trim: '#3ed98a', flame: cool,
        ears: (p, n, y) => p.oval(20, 7 + y, 3, 3, '#2e2a45').oval(34, 7 + y, 3, 3, '#2e2a45'),
        face: (p, n, y) => {
          p.oval(24, 12 + y, 3, 4, '#2e2a45').oval(33, 12 + y, 3, 4, '#2e2a45');
          if (n === 6) p.rect(23, 13 + y, 3, 1, '#ffffff').rect(32, 13 + y, 3, 1, '#ffffff');
          else p.rect(23, 11 + y, 2, 2, '#ffffff').rect(32, 11 + y, 2, 2, '#ffffff').px(25, 14 + y, '#7ad9ff').px(34, 14 + y, '#7ad9ff');
          p.rect(28, 16 + y, 3, 1, INK);
          smile(p, 27, 17 + y);
          blush(p, 17 + y);
        },
      });
    },
  });

  crew({
    id: 'jet-penguin', name: 'Jet Penguin', tags: ['animal'], trail: { type: 'ice', colors: ['#d6fbff', '#59c3e8'] },
    draw(g, f) {
      astronaut(g, f, {
        fur: '#2f3358', shade: '#d97a12', paw: '#ff9a1f', trim: '#ff9a1f', flame: cool,
        face: (p, n, y) => {
          p.oval(25, 14 + y, 5, 5, '#ffffff').oval(31, 14 + y, 5, 5, '#ffffff');
          eyes(p, n, [23, 31], 9 + y);
          p.box(26, 15 + y, 7, 3, '#ff9a1f').rect(27, 17 + y, 5, 1, '#d97a12');
          blush(p, 15 + y);
        },
      });
    },
  });

  crew({
    id: 'nova-fox', name: 'Nova Fox', tags: ['animal'], trail: { type: 'fire', colors: ['#c2334d', '#ff7a1f', '#ffe135'] }, fx: 'ember',
    draw(g, f) {
      astronaut(g, f, {
        fur: '#f0622f', shade: '#3b2a3f', paw: '#3b2a3f', trim: '#ffd23f', flame: hot,
        tail: (p, n, y) => p.line(13, 19 + y, 9, 13 + y + wave(n, 1), '#f0622f', 5).oval(9, 10 + y + wave(n, 2), 3, 4, '#f0622f').oval(9, 7 + y + wave(n, 2), 2, 2, '#fff4e6'),
        ears: (p, n, y) => p.tri(18, 11 + y, 17, 1 + y, 25, 7 + y, '#f0622f').tri(29, 7 + y, 37, 1 + y, 36, 11 + y, '#f0622f'),
        face: (p, n, y) => {
          p.tri(19, 8 + y, 18, 3 + y, 23, 7 + y, '#3b2a3f').tri(31, 7 + y, 36, 3 + y, 35, 8 + y, '#3b2a3f');
          p.tri(18, 15 + y, 29, 16 + y, 25, 20 + y, '#fff4e6').tri(36, 15 + y, 29, 16 + y, 33, 20 + y, '#fff4e6').box(25, 15 + y, 9, 5, '#fff4e6');
          eyes(p, n, [23, 31], 9 + y);
          p.rect(28, 15 + y, 3, 2, INK);
          smile(p, 27, 17 + y);
        },
      });
    },
  });

  crew({
    id: 'nebula-axolotl', name: 'Nebula Axolotl', tags: ['animal'], trail: { type: 'sparkle', colors: ['#9b5cff', '#ffc2e0'] }, fx: 'bubble',
    draw(g, f) {
      astronaut(g, f, {
        fur: '#ffa6c9', shade: '#e0719f', paw: '#ffa6c9', trim: '#9b5cff', flame: violet,
        tail: (p, n, y) => p.line(13, 20 + y, 8, 15 + y + wave(n, 1), '#ffa6c9', 4).line(8, 15 + y + wave(n, 1), 7, 10 + y + wave(n, 2), '#ff7fb0', 2),
        ears: (p, n, y) => {
          [[18, 9, 14, 6], [19, 13, 13, 13], [35, 9, 38, 5], [36, 13, 39, 13]].forEach(([x0, y0, x1, y1], i) => p.line(x0, y0 + y, x1, y1 + y + wave(n, i), '#ff4f91', 2));
        },
        face: (p, n, y) => {
          eyes(p, n, [22, 32], 10 + y);
          p.rect(26, 16 + y, 1, 1, INK).rect(27, 17 + y, 5, 1, INK).rect(32, 16 + y, 1, 1, INK);
          blush(p, 15 + y);
          p.px(27, 8 + y, '#ff7fb0').px(30, 7 + y, '#ff7fb0');
        },
      });
    },
  });

  crew({
    id: 'star-frog', name: 'Star Frog', tags: ['animal'], trail: { type: 'slime', colors: ['#6fe36f'] }, fx: 'drop',
    draw(g, f) {
      astronaut(g, f, {
        fur: '#6fd86f', shade: '#3f9e52', paw: '#6fd86f', trim: '#ffd23f', flame: ['#1f9e6a', '#3ee89a', '#e2ffd0'],
        ears: (p, n, y) => p.oval(22, 7 + y, 4, 4, '#6fd86f').oval(33, 7 + y, 4, 4, '#6fd86f'),
        face: (p, n, y) => {
          eyes(p, n, [20, 31], 4 + y);
          p.rect(22, 15 + y, 1, 1, INK).rect(23, 16 + y, 10, 1, INK).rect(33, 15 + y, 1, 1, INK);
          p.rect(27, 17 + y, 3, 2, '#ff6b8f');
          blush(p, 13 + y);
        },
      });
    },
  });

  crew({
    id: 'star-whale', name: 'Star Whale', tags: ['animal'], fps: 9, motion: 'swim', fx: 'bubble', trail: { type: 'water', colors: ['#6f7cff', '#3b3fb0'] },
    draw(g, f) {
      const y = bob(f);
      const body = '#5b6ee8';
      g.line(12, 17 + y, 6, 15 + y + wave(f, 1), body, 5).tri(7, 16 + y + wave(f, 1), 1, 8 + y + wave(f, 2), 10, 13 + y + wave(f, 2), body)
        .tri(7, 17 + y + wave(f, 1), 1, 24 + y + wave(f, 2), 11, 19 + y, body);
      g.oval(24, 16 + y, 14, 9, body);
      g.outline();
      g.oval(26, 21 + y, 10, 3, '#cfd8ff').rect(21, 22 + y, 11, 1, '#aab6f0');
      g.tri(19, 20 + y, 14, 26 + y - wave(f, 0), 24, 21 + y, '#4756c9');
      eyes(g, f, [30], 12 + y);
      smile(g, 31, 19 + y);
      g.rect(27, 17 + y, 2, 2, '#ff86a6');
      for (const [x, py] of [[17, 11], [23, 9], [14, 17], [21, 15]]) g.px(x, py + y, (x + f) % 3 ? '#fff6b0' : '#ffffff');
      for (const [x, py] of [[25, 3], [28, 1], [31, 4]]) g.px(x, py + y + (f % 2), '#bfefff').px(x, py + 1 + y + (f % 2), '#7ad9ff');
    },
  });

  crew({
    id: 'comet-turtle', name: 'Comet Turtle', tags: ['animal'], fps: 10, trail: { type: 'checker', colors: ['#2fbf8f', '#1f7a6b'] },
    draw(g, f) {
      const y = bob(f);
      const skin = '#8fe07a';
      flame(g, f, y, cool);
      g.line(14, 23 + y, 10 - (f % 4 < 2 ? 0 : 2), 26 + y, skin, 4).line(25, 23 + y, 28 + (f % 4 < 2 ? 0 : 2), 26 + y, skin, 4);
      g.oval(19, 17 + y, 11, 9, '#2f9e78').rect(8, 20 + y, 23, 4, '#d9b45b');
      g.oval(32, 14 + y, 7, 7, skin);
      g.outline();
      for (const [x, py] of [[14, 13], [21, 11], [18, 17], [25, 16], [11, 17]]) g.box(x, py + y, 4, 3, '#4fc79a').px(x + 1, py + y, '#a6f0cf');
      eyes(g, f, [32], 9 + y);
      smile(g, 32, 17 + y);
      g.rect(29, 15 + y, 2, 2, '#ff86a6');
    },
  });

  crew({
    id: 'lunar-owl', name: 'Lunar Owl', tags: ['animal'], fps: 10, trail: { type: 'bands', colors: ['#fff3b0', '#c9a6ff', '#6d54d6'] }, fx: 'spark',
    draw(g, f) {
      const y = bob(f);
      const body = '#7a63c9';
      const flap = [-7, -4, 0, 4, 7, 4, 0, -4][f];
      g.tri(16, 15 + y, 3, 14 + y + flap, 17, 22 + y, '#5b46a8');
      g.oval(23, 16 + y, 10, 10, body).tri(14, 11 + y, 15, 2 + y, 21, 8 + y, body).tri(26, 8 + y, 32, 2 + y, 33, 12 + y, body);
      g.line(20, 26, 20, 28, '#ffb02e', 2).line(26, 26, 26, 28, '#ffb02e', 2);
      g.outline();
      g.oval(21, 14 + y, 4, 5, '#f3eaff').oval(29, 14 + y, 4, 5, '#f3eaff').oval(25, 21 + y, 6, 4, '#c9b8f0');
      eyes(g, f, [19, 27], 12 + y);
      g.tri(23, 18 + y, 27, 18 + y, 25, 21 + y, '#ffb02e');
      g.tri(16, 16 + y, 6, 19 + y + flap, 19, 23 + y, '#9480e0');
      g.rect(24, 7 + y, 3, 1, '#ffe620').px(23, 8 + y, '#ffe620').px(23, 9 + y, '#ffe620').rect(24, 10 + y, 3, 1, '#ffe620');
    },
  });
})();
