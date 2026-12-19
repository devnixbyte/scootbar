'use strict';
(() => {
  const { add } = CPB.themes;
  const { eyes, legs, INK } = CPB.art;

  /* Side view of a four-legged animal walking to the right. */
  function quadruped(g, f, o) {
    const y = o.bounce && f % 2 ? 1 : 0;
    const wag = [-2, 0, 2, 0][f];
    o.tail(g, y, wag);
    legs(g, [8, 11, 18, 21], 15, 6, f, o.legs);
    g.box(6, 10 - y, 18, 8, o.body);
    g.oval(23, 9 - y, 5, 5, o.body);
    o.head(g, y);
    g.outline();
    o.face(g, y);
  }

  add({
    id: 'tabby-stroll', name: 'Tabby Stroll', tags: ['animal', 'cute'], w: 32, h: 23, fps: 7,
    trail: { type: 'dashes', colors: ['#ffa53d'] }, fx: 'paw',
    draw(g, f) {
      quadruped(g, f, {
        body: '#9a9ab0', legs: '#9a9ab0',
        tail: (p, y, w) => p.line(7, 11 - y, 3, 8, '#9a9ab0', 2).line(3, 8, 3 + w / 2, 3, '#9a9ab0', 2),
        head: (p, y) => p.tri(19, 6 - y, 20, 1 - y, 23, 4 - y, '#9a9ab0').tri(24, 4 - y, 28, 1 - y, 28, 7 - y, '#9a9ab0'),
        face: (p, y) => {
          p.rect(10, 10 - y, 2, 3, '#6d6d86').rect(14, 10 - y, 2, 3, '#6d6d86');
          eyes(p, 22, 7 - y, 4);
          p.rect(26, 11 - y, 2, 1, '#ff6b8f');
        },
      });
    },
  });

  add({
    id: 'shiba-dash', name: 'Shiba Dash', tags: ['animal', 'cute', 'meme'], w: 32, h: 23, fps: 11, fx: 'dust',
    trail: { type: 'grass', colors: ['#58c96b', '#2f9e62'] },
    draw(g, f) {
      quadruped(g, f, {
        body: '#e8933f', legs: '#fff0d6', bounce: true,
        tail: (p, y) => p.oval(5, 8 - y, 3, 3, '#e8933f'),
        head: (p, y) => p.tri(19, 6 - y, 20, 1 - y, 23, 4 - y, '#e8933f').tri(24, 4 - y, 27, 1 - y, 28, 6 - y, '#e8933f')
          .box(26, 9 - y, 5, 4, '#fff0d6'),
        face: (p, y) => {
          p.box(21, 10 - y, 8, 4, '#fff0d6').box(10, 15 - y, 12, 3, '#fff0d6').px(5, 8 - y, '#fff0d6').px(4, 7 - y, '#fff0d6');
          eyes(p, 23, 7 - y, 4);
          p.rect(29, 9 - y, 2, 2, INK).rect(26, 13 - y, 3, 1, '#ff6b8f');
        },
      });
    },
  });

  add({
    id: 'fox-run', name: 'Fox Run', tags: ['animal'], w: 32, h: 23, fps: 11, fx: 'leaf',
    trail: { type: 'grass', colors: ['#e8a13f', '#a8641f'] },
    draw(g, f) {
      quadruped(g, f, {
        body: '#e8582c', legs: '#3b2a3f', bounce: true,
        tail: (p, y, w) => p.oval(5, 11 - y + w / 2, 5, 3, '#e8582c'),
        head: (p, y) => p.tri(18, 6 - y, 19, 0, 23, 4 - y, '#e8582c').tri(23, 4 - y, 27, 0, 27, 6 - y, '#e8582c')
          .tri(26, 8 - y, 31, 11 - y, 25, 13 - y, '#fff4e6'),
        face: (p, y) => {
          p.oval(1, 11 - y + [-1, 0, 1, 0][f], 1, 2, '#fff4e6').box(20, 11 - y, 7, 3, '#fff4e6');
          p.px(20, 2, INK).px(25, 2, INK);
          eyes(p, 22, 7 - y, 3);
          p.rect(30, 10 - y, 2, 2, INK);
        },
      });
    },
  });

  add({
    id: 'capybara', name: 'Chill Capybara', tags: ['animal', 'cute', 'meme'], w: 34, h: 23, fps: 3, motion: 'float', fx: 'bubble',
    trail: { type: 'water', colors: ['#59c3e8', '#2b86c5'] },
    draw(g, f) {
      const c = '#a9744a';
      g.box(3, 11, 22, 9, c).box(19, 6, 12, 10, c).rect(20, 4, 3, 3, c).rect(26, 4, 3, 3, c);
      g.oval(13, 9, 3, 2, '#ff9a1f');
      g.outline();
      g.px(13, 6, '#3ed958').px(14, 5, '#3ed958');
      g.box(26, 10, 6, 6, '#8a5a38').px(30, 11, INK).px(27, 11, INK);
      if (f === 3) g.rect(23, 9, 3, 1, INK);
      else g.rect(23, 8, 2, 2, INK).px(23, 8, '#ffffff');
      for (let x = 1; x < 33; x++) g.px(x, 19 + ((x + f) % 4 < 2 ? 0 : 1), '#bfefff');
    },
  });

  add({
    id: 'penguin-slide', name: 'Penguin Slide', tags: ['animal', 'cute'], w: 30, h: 20, fps: 6, fx: 'snow', motion: 'still',
    trail: { type: 'ice', colors: ['#cdf3ff', '#7fd0ee'] },
    draw(g, f) {
      const y = f % 2;
      g.oval(14, 12 + y, 11, 5, '#2b2b4a').oval(23, 9 + y, 5, 5, '#2b2b4a');
      g.tri(9, 11 + y, 2, 5 + f, 14, 9 + y, '#2b2b4a');
      g.tri(27, 9 + y, 29, 11 + y, 26, 12 + y, '#ff9a1f');
      g.rect(1, 13 + y, 4, 2, '#ff9a1f');
      g.outline();
      g.oval(16, 15 + y, 8, 2, '#ffffff').oval(24, 10 + y, 2, 3, '#ffffff');
      eyes(g, 24, 8 + y, 9);
    },
  });

  add({
    id: 'frog-jump', name: 'Pond Hopper', tags: ['animal', 'cute'], w: 28, h: 22, fps: 6, motion: 'hop', fx: 'drop',
    trail: { type: 'water', colors: ['#3fbf8f', '#1f7a6b'] },
    draw(g, f) {
      const c = '#8ad94a';
      const air = f === 1 || f === 2;
      g.line(9, 14, air ? 2 : 6, air ? 19 : 18, c, 3).line(air ? 2 : 6, air ? 19 : 18, air ? 5 : 12, air ? 20 : 19, c, 2);
      g.oval(14, 13, 8, 5, c).oval(19, 9, 5, 4, c).oval(18, 5, 2, 2, c).line(18, 15, 21, air ? 17 : 19, c, 2);
      g.outline();
      g.rect(10, 15, 8, 3, '#e5ffb8');
      eyes(g, 18, 4, 4);
      g.rect(19, 11, 5, 1, INK).px(17, 10, '#ff8fb1');
    },
  });

  add({
    id: 'duck-paddle', name: 'Duck Paddle', tags: ['animal', 'cute'], w: 28, h: 22, fps: 5, motion: 'float', fx: 'drop',
    trail: { type: 'water', colors: ['#59c3e8', '#2b86c5'] },
    draw(g, f) {
      const n = f % 2;
      g.oval(12, 14, 9, 5, '#ffe135').oval(19, 8 + n, 5, 5, '#ffe135').tri(4, 14, 1, 9, 9, 11, '#ffe135');
      g.box(23, 9 + n, 5, 3, '#ff9a1f');
      g.outline();
      g.oval(11, 13, 4, 2, '#f0bd1a');
      eyes(g, 20, 6 + n, 9);
      for (let x = 0; x < 27; x++) g.px(x, 18 + ((x + f) % 4 < 2 ? 0 : 1), '#2b86c5').px(x, 20, x % 3 ? '#59c3e8' : null);
    },
  });

  add({
    id: 'bunny-hop', name: 'Bunny Hop', tags: ['animal', 'cute'], w: 26, h: 24, fps: 7, motion: 'hop', fx: 'heart',
    trail: { type: 'dots', colors: ['#ff8fb1', '#ffffff'] },
    draw(g, f) {
      const c = '#f4f1ff';
      const air = f === 1 || f === 2;
      g.oval(11, 17, 7, 5, c).oval(18, 11, 5, 5, c).oval(4, 15, 2, 2, c);
      g.line(15, 8, air ? 9 : 14, 1, c, 3).line(19, 7, air ? 14 : 20, 1, c, 2);
      g.box(air ? 3 : 7, 20, 8, 3, c).box(17, air ? 18 : 20, 5, 3, c);
      g.outline();
      g.line(15, 7, air ? 11 : 15, 3, '#ff8fb1');
      eyes(g, 19, 10, 9);
      g.rect(22, 13, 2, 1, '#ff6b8f').px(17, 13, '#ffc2d4');
    },
  });

  add({
    id: 'dino-stomp', name: 'Dino Stomp', tags: ['animal', 'gaming', 'pixel'], w: 30, h: 25, fps: 8, fx: 'dust',
    trail: { type: 'bricks', colors: ['#b98a52', '#7a5730'] },
    draw(g, f) {
      const c = '#3fbf8f';
      const y = f % 2;
      g.tri(2, 10 + y, 12, 12 + y, 12, 18 + y, c);
      g.oval(13, 15 + y, 6, 5, c).line(17, 13 + y, 19, 7 + y, c, 4).box(17, 2 + y, 12, 8, c);
      g.line(10, 19, 9 + [-2, 0, 2, 0][f], 22, c, 3).line(15, 19, 16 + [2, 0, -2, 0][f], 22, c, 3);
      g.line(19, 14 + y, 22, 15 + y, c, 2);
      for (let i = 0; i < 4; i++) g.tri(6 + i * 3, 12 - i + y, 8 + i * 3, 8 - i + y, 9 + i * 3, 12 - i + y, '#ff9a1f');
      g.outline();
      g.rect(10, 16 + y, 8, 3, '#d9ffd0');
      eyes(g, 22, 4 + y, 9);
      g.rect(22, 8 + y, 7, 1, INK).px(24, 9 + y, '#ffffff').px(26, 9 + y, '#ffffff');
    },
  });

  add({
    id: 'axolotl', name: 'Axolotl Swim', tags: ['animal', 'cute'], w: 32, h: 20, fps: 6, motion: 'swim', anchor: 'center', fx: 'bubble',
    trail: { type: 'water', colors: ['#c59bff', '#6d54d6'] },
    draw(g, f) {
      const c = '#ffa6c9';
      const w = [-2, 0, 2, 0][f];
      g.line(11, 11, 6, 10 + w / 2, c, 4).line(6, 11 + w / 2, 2, 10 - w / 2, c, 2);
      g.oval(15, 11, 7, 4, c).oval(23, 10, 6, 5, c);
      g.line(13, 14, 11 + (f % 2), 17, c, 2).line(18, 14, 19 - (f % 2), 17, c, 2);
      for (const [x, y] of [[18, 3], [22, 2], [27, 3]]) g.line(22, 8, x, y + (f % 2), '#ff5c93', 2);
      g.outline();
      eyes(g, 22, 8, 5);
      g.rect(24, 12, 4, 1, INK).px(20, 11, '#ff5c93').px(29, 11, '#ff5c93');
    },
  });
})();
