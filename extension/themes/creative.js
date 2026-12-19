'use strict';
(() => {
  const { add } = CPB.themes;
  const { eyes, INK, RAINBOW } = CPB.art;

  add({
    id: 'rocket', name: 'Lift-off Rocket', tags: ['creative'], w: 32, h: 19, fps: 12, motion: 'fly', anchor: 'center', fx: 'smoke',
    trail: { type: 'fire', colors: ['#8a8fb0', '#ff7a1f', '#ffe135'] },
    draw(g, f) {
      g.tri(8, 6, 8, 12, f % 2 ? 0 : 2, 9, '#ff7a1f').tri(8, 8, 8, 10, 4, 9, '#ffe135');
      g.box(8, 5, 16, 9, '#f4f1ff').tri(23, 5, 31, 9, 23, 13, '#ff3b4e');
      g.tri(9, 5, 7, 0, 16, 5, '#ff3b4e').tri(9, 13, 7, 18, 16, 13, '#ff3b4e');
      g.outline();
      g.oval(18, 9, 3, 3, '#5b607d').oval(18, 9, 2, 2, '#7ad9ff').px(17, 8, '#ffffff');
    },
  });

  add({
    id: 'ufo', name: 'UFO Visit', tags: ['creative', 'cute'], w: 30, h: 24, fps: 8, motion: 'fly', anchor: 'center', fx: 'spark',
    trail: { type: 'beam', colors: ['#3ed958', '#d4ffe0'] },
    draw(g, f) {
      g.oval(15, 7, 6, 6, '#bfefff').oval(15, 13, 13, 4, '#9aa3c7').tri(11, 17, 19, 17, 15, 19, '#5b607d');
      g.outline();
      g.oval(15, 8, 3, 3, '#5fe08a').px(14, 7, INK).px(16, 7, INK).rect(14, 10, 3, 1, INK);
      for (let i = 0; i < 5; i++) g.rect(5 + i * 5, 13, 2, 2, (i + f) % 2 ? '#ffe135' : '#ff4f8b');
    },
  });

  add({
    id: 'train', name: 'Little Express', tags: ['creative', 'cute'], w: 38, h: 22, fps: 10, fx: 'smoke',
    trail: { type: 'rails', colors: ['#c9d2ee', '#8a5a38'] },
    draw(g, f) {
      g.box(1, 9, 13, 9, '#2ba8ff').box(16, 10, 16, 8, '#c2334d').box(16, 4, 8, 8, '#c2334d').rect(15, 2, 10, 2, '#ffd23f');
      g.rect(28, 4, 3, 6, INK).rect(27, 3, 5, 2, '#ffd23f').tri(32, 14, 37, 18, 32, 18, '#ffd23f').rect(14, 15, 2, 1, INK);
      g.outline();
      g.rect(3, 11, 3, 3, '#fff6b0').rect(9, 11, 3, 3, '#fff6b0').rect(18, 6, 4, 4, '#bfefff').rect(29, 12, 2, 2, '#fff6b0');
      for (const x of [4, 11, 19, 27]) {
        g.oval(x, 19, 2, 2, '#2b2540').px(x + [0, 1, 0, -1][f], 19 + [-1, 0, 1, 0][f], '#c9d2ee');
      }
    },
  });

  add({
    id: 'sushi-roll', name: 'Sushi Express', tags: ['creative', 'cute'], w: 28, h: 20, fps: 7, motion: 'run',
    trail: { type: 'stripes', colors: ['#c98a4b', '#e8b878'] },
    draw(g, f) {
      g.box(4, 9, 20, 8, '#fff8ec').box(3, 4, 22, 7, '#ff7a5c').rect(11, 4, 5, 13, '#2f4a3a');
      g.line(8, 17, 7 + (f % 2) * 2, 18, INK, 2).line(19, 17, 20 - (f % 2) * 2, 18, INK, 2);
      g.outline();
      g.line(6, 5, 9, 9, '#ffc2b0').line(18, 5, 21, 9, '#ffc2b0');
      eyes(g, 17, 12, 4);
      g.px(19, 15, '#c2334d').px(20, 15, '#c2334d');
    },
  });

  add({
    id: 'flying-pizza', name: 'Flying Pizza', tags: ['creative'], w: 30, h: 22, fps: 9, motion: 'fly', anchor: 'center', fx: 'crumb',
    trail: { type: 'bands', colors: ['#ffd23f', '#ff7a1f', '#c2334d'] },
    draw(g, f) {
      const w = f % 2;
      g.tri(2, 11, 24, 2 + w, 24, 20 - w, '#ffd23f').box(23, 2 + w, 5, 19 - w * 2, '#c98a4b');
      g.outline();
      for (const [x, y] of [[12, 9], [19, 6], [19, 15]]) g.oval(x, y, 2, 2, '#c2334d').px(x, y - 1, '#ff6b5c');
      eyes(g, 12, 12, 5);
      g.rect(15, 15, 3, 1 + w, INK);
    },
  });

  add({
    id: 'rainbow-cloud', name: 'Rainbow Cloud', tags: ['creative', 'cute'], w: 30, h: 22, fps: 4, motion: 'float', anchor: 'center', fx: 'drop',
    trail: { type: 'rainbow', colors: RAINBOW },
    draw(g, f) {
      const s = f % 2;
      g.oval(9, 12, 6, 5, '#ffffff').oval(16, 9 - s, 7, 6, '#ffffff').oval(22, 13, 6, 4, '#ffffff').box(5, 12, 20, 6, '#ffffff');
      g.outline();
      eyes(g, 13, 10, 7);
      g.rect(16, 14, 3, 1 + s, '#c2334d').rect(10, 13, 2, 1, '#ff8fb1').rect(23, 13, 2, 1, '#ff8fb1');
    },
  });

  add({
    id: 'magic-wand', name: 'Magic Wand', tags: ['creative'], w: 26, h: 24, frames: 6, fps: 10, motion: 'float', anchor: 'center', fx: 'spark',
    trail: { type: 'sparkle', colors: ['#ff4f8b', '#ffffff'] },
    draw(g, f) {
      const tilt = [-1, 0, 1, 1, 0, -1][f];
      g.line(3, 20, 15 + tilt, 9, '#6d54d6', 3).line(13 + tilt, 11, 15 + tilt, 9, '#ffffff', 3);
      const x = 18 + tilt;
      const y = 6;
      g.tri(x, y - 5, x - 2, y, x + 2, y, '#ffe135').tri(x, y + 5, x - 2, y, x + 2, y, '#ffe135');
      g.tri(x - 5, y, x, y - 2, x, y + 2, '#ffe135').tri(x + 5, y, x, y - 2, x, y + 2, '#ffe135');
      g.outline();
      g.px(x, y, '#ffffff');
      const sparks = [[7, 6], [22, 16], [10, 10]];
      sparks.forEach(([sx, sy], i) => {
        if ((f + i * 2) % 6 < 3) g.px(sx, sy, '#ffffff').px(sx - 1, sy, '#ffe135').px(sx + 1, sy, '#ffe135').px(sx, sy - 1, '#ffe135').px(sx, sy + 1, '#ffe135');
      });
    },
  });

  add({
    id: 'submarine', name: 'Tiny Submarine', tags: ['creative', 'cute'], w: 32, h: 20, fps: 8, motion: 'swim', anchor: 'center', fx: 'bubble',
    trail: { type: 'water', colors: ['#2b86c5', '#1b4f8a'] },
    draw(g, f) {
      g.oval(17, 11, 11, 6, '#ffd23f').box(13, 2, 9, 5, '#ffd23f').rect(19, 0, 2, 3, '#9aa3c7').rect(20, 0, 4, 2, '#9aa3c7');
      g.rect(3, f % 2 ? 6 : 9, 3, f % 2 ? 11 : 5, '#9aa3c7').rect(5, 10, 3, 2, '#5b607d');
      g.outline();
      for (const x of [13, 21]) g.oval(x, 11, 2, 2, '#5b607d').px(x, 11, '#bfefff').px(x - 1, 10, '#bfefff').px(x, 10, '#bfefff');
      g.rect(9, 15, 17, 1, '#e8a01f');
    },
  });

  add({
    id: 'paper-plane', name: 'Paper Plane', tags: ['creative'], w: 30, h: 19, fps: 5, motion: 'fly', anchor: 'center',
    trail: { type: 'dashes', colors: ['#ffffff'] },
    draw(g, f) {
      const s = [0, 1, 2, 1][f];
      g.tri(1, 3 + s, 29, 8, 11, 11, '#ffffff').tri(11, 11, 29, 8, 8, 17 - s, '#cfd6f0').tri(11, 11, 14, 15, 29, 8, '#9aa3c7');
      g.outline();
      g.line(11, 11, 27, 8, '#7a83a8');
    },
  });

  add({
    id: 'tiny-robot', name: 'Tiny Robot', tags: ['creative', 'cute'], w: 24, h: 26, fps: 8, fx: 'spark',
    trail: { type: 'checker', colors: ['#2ba8ff', '#5b607d'] },
    draw(g, f) {
      const y = f % 2;
      g.rect(12, 1 + y, 1, 3, '#9aa3c7').oval(12, 1 + y, 1, 1, f < 2 ? '#ff3b4e' : '#3ed958');
      g.line(9, 20, 9 + [-2, 0, 1, 0][f], 23, '#5b607d', 3).line(14, 20, 14 + [1, 0, -2, 0][f], 23, '#5b607d', 3);
      g.box(5, 4 + y, 15, 9, '#c9d2ee').box(7, 14 + y, 11, 7, '#9aa3c7');
      g.line(6, 15 + y, 3, 18 + (f < 2 ? -2 : 1), '#c9d2ee', 2);
      g.outline();
      g.box(8, 6 + y, 11, 5, INK).rect(10, 7 + y, 2, 2, '#7affd4').rect(15, 7 + y, 2, 2, '#7affd4');
      g.rect(10, 16 + y, 5, 2, '#ffe135');
    },
  });

  add({
    id: 'bumblebee', name: 'Busy Bee', tags: ['creative', 'animal', 'cute'], w: 28, h: 21, fps: 14, motion: 'swim', anchor: 'center', fx: 'pollen', isNew: true,
    trail: { type: 'dots', colors: ['#ffd23f', '#ff9a1f'] },
    draw(g, f) {
      g.oval(11, f % 2 ? 6 : 4, 4, f % 2 ? 2 : 4, '#dff6ff').oval(17, f % 2 ? 6 : 4, 3, f % 2 ? 2 : 4, '#dff6ff');
      g.oval(13, 13, 9, 6, '#ffd23f').tri(1, 13, 5, 11, 5, 15, INK);
      g.outline();
      g.rect(8, 8, 2, 11, INK).rect(13, 7, 2, 13, INK);
      eyes(g, 17, 10, 3);
      g.rect(18, 15, 3, 1, INK);
    },
  });

  add({
    id: 'snail-mail', name: 'Snail Mail', tags: ['creative', 'animal', 'cute'], w: 30, h: 22, fps: 3, motion: 'run', isNew: true,
    trail: { type: 'slime', colors: ['#9fe8d8'] },
    draw(g, f) {
      const s = f % 2;
      g.box(3, 17, 22 + s, 4, '#b7e36b').line(22, 17, 24 + s, 11, '#b7e36b', 4);
      g.oval(12, 11, 8, 7, '#d97ac4');
      g.line(23, 11, 21 + s, 6, '#b7e36b').line(26, 11, 28, 6 + s, '#b7e36b');
      g.outline();
      g.oval(12, 11, 5, 4, '#f5a9dd').oval(13, 11, 2, 2, '#b4509f');
      g.px(21 + s, 5, INK).px(28, 5 + s, INK);
      g.rect(25 + s, 13, 2, 2, INK).rect(24 + s, 16, 3, 1, INK);
    },
  });

  add({
    id: 'jellyfish', name: 'Moon Jelly', tags: ['creative', 'animal', 'cute'], w: 24, h: 25, fps: 6, motion: 'swim', anchor: 'center', fx: 'bubble', isNew: true,
    trail: { type: 'beam', colors: ['#c59bff', '#f0e3ff'] },
    draw(g, f) {
      const s = [0, 1, 2, 1][f];
      g.oval(12, 9, 9 - s, 7 + (s > 1 ? 1 : 0), '#c59bff').rect(4 + s, 10, 17 - s * 2, 4, '#c59bff');
      for (let i = 0; i < 4; i++) {
        const x = 6 + i * 4;
        for (let y = 14; y < 23; y++) g.px(x + (Math.floor((y + f + i) / 2) % 2), y, '#f0a6e8');
      }
      g.outline();
      eyes(g, 8, 8, 7);
      g.rect(11, 11, 3, 1, INK).rect(7, 4, 3, 2, '#f0e3ff');
    },
  });

  add({
    id: 'boba-buddy', name: 'Boba Buddy', tags: ['creative', 'cute'], w: 22, h: 27, fps: 7, motion: 'run', fx: 'heart', isNew: true,
    trail: { type: 'bands', colors: ['#f2d5ae', '#c98a4b', '#8a5a38'] },
    draw(g, f) {
      const y = f % 2;
      g.line(13, 6 + y, 16, 1 + y, '#ff4f8b', 2).box(4, 6 + y, 15, 3, '#f4f1ff').tri(5, 9 + y, 17, 9 + y, 7, 22, '#e8bd8a').tri(17, 9 + y, 15, 22, 7, 22, '#e8bd8a');
      g.line(9, 23, 8 - (f === 1 ? 1 : 0), 25, INK, 2).line(13, 23, 14 + (f === 3 ? 1 : 0), 25, INK, 2);
      g.outline();
      for (const [x, py] of [[8, 19], [11, 20], [14, 19], [10, 17], [13, 17]]) g.rect(x, py + (f % 2 ? 0 : 1) - 1, 2, 2, '#4a2a22');
      eyes(g, 8, 11 + y, 6);
      g.rect(11, 14 + y, 2, 1, INK);
    },
  });

  add({
    id: 'side-crab', name: 'Side-step Crab', tags: ['creative', 'animal'], w: 30, h: 20, fps: 9, fx: 'dust', isNew: true,
    trail: { type: 'grass', colors: ['#f2d58a', '#d9ae55'] },
    draw(g, f) {
      const c = '#ff6b4a';
      const s = f % 2;
      for (const [x, dx] of [[9, -4], [12, -2], [18, 2], [21, 4]]) g.line(x, 14, x + dx + (s ? 1 : -1), 18, c, 2);
      g.oval(15, 12, 9, 5, c).oval(4, 6 + s * 2, 3, 3, c).oval(26, 8 - s * 2, 3, 3, c).line(7, 12, 4, 8, c, 2).line(23, 12, 26, 9, c, 2);
      g.line(12, 8, 12, 5, c).line(18, 8, 18, 5, c);
      g.outline();
      g.rect(3, 3 + s * 2, 2, 3, null).rect(25, 5 - s * 2, 2, 3, null);
      g.rect(11, 3, 2, 2, '#ffffff').rect(18, 3, 2, 2, '#ffffff').px(12, 4, INK).px(19, 4, INK);
      g.rect(13, 14, 5, 1, INK);
    },
  });
})();
