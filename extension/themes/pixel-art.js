'use strict';
(() => {
  const { add } = CPB.themes;
  const { eyes, INK } = CPB.art;

  add({
    id: 'pixel-knight', name: 'Pixel Knight', tags: ['pixel', 'gaming'], w: 26, h: 26, fps: 8, fx: 'dust',
    trail: { type: 'bricks', colors: ['#8f96b3', '#5b607d'] },
    draw(g, f) {
      const y = f % 2;
      g.tri(9, 11 + y, 1, 18 + [0, 1, 2, 1][f], 10, 19, '#c2334d');
      g.line(11, 19, 10 + [-2, 0, 2, 0][f], 22, '#5b607d', 3).line(14, 19, 15 + [2, 0, -2, 0][f], 22, '#5b607d', 3);
      g.box(8, 11 + y, 10, 9, '#aab4d4').box(8, 3 + y, 11, 9, '#c9d2ee');
      g.line(12, 2 + y, 7, 0 + y, '#ff3b4e', 2);
      g.line(22, 14 + y, 22, 3 + y, '#ffffff', 2).rect(20, 14 + y, 6, 2, '#ffd23f').rect(22, 16 + y, 2, 3, '#8a5128');
      g.outline();
      g.rect(13, 7 + y, 6, 2, INK).px(15, 7 + y, '#7ad9ff');
      g.rect(8, 16 + y, 10, 1, '#8a5128').oval(9, 15 + y, 3, 3, '#2ba8ff').rect(9, 13 + y, 1, 5, '#ffd23f');
    },
  });

  add({
    id: 'pixel-ghost', name: 'Pixel Ghost', tags: ['pixel', 'gaming', 'cute'], w: 24, h: 23, fps: 6, motion: 'fly', anchor: 'center', fx: 'spark',
    trail: { type: 'dots', colors: ['#c9b8ff', '#7ad9ff'] },
    draw(g, f) {
      const c = '#e9e3ff';
      g.oval(12, 9, 8, 7, c).rect(4, 9, 17, 9, c);
      for (let x = 4; x <= 20; x++) g.rect(x, 18, 1, [2, 3, 2, 1][(x + f) % 4], c);
      g.outline();
      g.box(10, 6, 4, 6, INK).box(16, 6, 4, 6, INK).rect(11, 7, 2, 2, '#ffffff').rect(17, 7, 2, 2, '#ffffff');
      g.rect(13, 14, 4, 2, '#ff6b8f').px(8, 13, '#ffb3c9').px(20, 13, '#ffb3c9');
    },
  });

  add({
    id: 'pixel-slime', name: 'Pixel Slime', tags: ['pixel', 'gaming', 'cute'], w: 24, h: 19, fps: 6, motion: 'hop', fx: 'drop',
    trail: { type: 'slime', colors: ['#5fe08a'] },
    draw(g, f) {
      const s = [2, 0, -1, 0][f];
      g.tri(12, 3 - s, 3 - s, 15, 21 + s, 15, '#5fe08a').box(3 - s, 11, 19 + s * 2, 7, '#5fe08a');
      g.outline();
      g.rect(8, 9 - s, 2, 3, '#d4ffe0');
      eyes(g, 11, 11, 6);
      g.rect(13, 15, 4, 1, INK);
    },
  });

  add({
    id: 'ember-dragon', name: '8-bit Dragon', tags: ['pixel', 'gaming'], w: 36, h: 25, fps: 8, motion: 'fly', anchor: 'center', fx: 'ember',
    trail: { type: 'fire', colors: ['#c2334d', '#ff7a1f', '#ffe135'] },
    draw(g, f) {
      const c = '#d6405a';
      const wing = [2, 7, 12, 7][f];
      g.line(13, 15, 6, 17, c, 3).line(6, 18, 2, 14, c, 2).tri(0, 12, 5, 13, 2, 17, '#ffd23f');
      g.oval(17, 15, 8, 4, c).line(22, 14, 25, 9, c, 4).box(23, 5, 10, 7, c).box(29, 8, 6, 4, c);
      g.tri(24, 5, 22, 1, 27, 5, '#ffd23f').tri(28, 5, 29, 1, 31, 5, '#ffd23f');
      g.tri(12, 13, 9, wing, 22, 12, '#8a2449');
      g.line(14, 18, 13 + (f % 2), 21, c, 2).line(20, 18, 21 - (f % 2), 21, c, 2);
      g.outline();
      g.box(13, 16, 10, 3, '#ffb36b');
      g.rect(27, 7, 2, 2, '#ffe135').px(28, 8, INK).px(33, 9, INK).rect(29, 11, 5, 1, INK);
      g.line(9, wing, 20, 12, '#ff6b8f');
    },
  });

  add({
    id: 'block-buddy', name: 'Block Buddy', tags: ['pixel', 'gaming'], w: 24, h: 27, fps: 7, fx: 'dust',
    trail: { type: 'checker', colors: ['#6fbf4a', '#8a5a38'] },
    draw(g, f) {
      const s = [-3, 0, 3, 0][f];
      const y = f % 2;
      g.line(10, 19, 10 - s, 23, '#3b4a8a', 4).line(12, 19, 12 + s, 23, '#2d3970', 4);
      g.rect(8, 12 + y, 9, 8, '#e5752f').rect(5, 2 + y, 14, 11, '#f2c79a');
      g.outline();
      g.rect(5, 2 + y, 14, 3, '#2f9e62').rect(5, 5 + y, 4, 2, '#2f9e62');
      g.rect(11, 7 + y, 2, 2, INK).rect(16, 7 + y, 2, 2, INK).rect(13, 10 + y, 4, 1, '#8a4a3a');
      g.line(11, 13 + y, 11 + s, 17 + y, '#f2c79a', 3);
    },
  });

  add({
    id: 'pixel-wizard', name: 'Pixel Wizard', tags: ['pixel', 'gaming', 'cute'], w: 28, h: 28, fps: 6, motion: 'float', fx: 'spark',
    trail: { type: 'sparkle', colors: ['#8d5cf6', '#ffe135'] },
    draw(g, f) {
      const y = f % 2;
      g.tri(12, 13 + y, 4, 24, 20, 24, '#4c3fb5').box(8, 10 + y, 9, 7, '#f2c79a');
      g.tri(5, 10 + y, 19, 10 + y, 9, 0 + y, '#6d54d6').rect(3, 10 + y, 19, 2, '#6d54d6');
      g.line(23, 9 + y, 21, 23, '#8a5128', 2).oval(23, 7 + y, 2, 2, f % 2 ? '#7ad9ff' : '#bfefff');
      g.outline();
      g.tri(8, 14 + y, 18, 14 + y, 13, 21 + y, '#ffffff');
      eyes(g, 10, 12 + y, 4);
      g.px(10, 6 + y, '#ffe135').px(12, 8 + y, '#ffe135').px(8, 18, '#ffe135').px(17, 21, '#ffe135');
      g.box(20, 15 + y, 4, 3, '#f2c79a');
    },
  });

  add({
    id: 'shooting-star', name: '8-bit Star', tags: ['pixel', 'gaming', 'cute'], w: 24, h: 23, fps: 7, motion: 'fly', anchor: 'center', fx: 'spark',
    trail: { type: 'bands', colors: ['#fff6b0', '#ffd23f', '#ff9a1f'] },
    draw(g, f) {
      const s = f % 2;
      g.tri(12, 1 - s + 1, 8, 10, 16, 10, '#ffd23f').tri(1 + s, 9, 12, 9, 9, 15, '#ffd23f').tri(23 - s, 9, 12, 9, 15, 15, '#ffd23f');
      g.tri(5 + s, 21, 7, 11, 13, 16, '#ffd23f').tri(19 - s, 21, 17, 11, 11, 16, '#ffd23f').box(8, 9, 9, 8, '#ffd23f');
      g.outline();
      eyes(g, 9, 10, 5);
      g.rect(11, 14, 3, 1, INK).px(8, 13, '#ff8fb1').px(16, 13, '#ff8fb1');
    },
  });
})();
