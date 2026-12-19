'use strict';
(() => {
  const { add } = CPB.themes;
  const { bob, eyes, INK } = CPB.art;

  /* A sitting cat seen from the front; several meme cats build on it. */
  function sitCat(g, cx, y, fur, inner = '#ff8fb1') {
    g.box(cx - 6, y + 9, 13, 8, fur);
    g.oval(cx, y + 6, 7, 5, fur);
    g.tri(cx - 7, y + 4, cx - 6, y - 1, cx - 2, y + 1, fur).tri(cx + 2, y + 1, cx + 6, y - 1, cx + 7, y + 4, fur);
    g.outline();
    g.px(cx - 5, y + 1, inner).px(cx + 5, y + 1, inner);
  }

  add({
    id: 'keytar-cat', name: 'Keytar Cat', tags: ['meme', 'cute'], w: 30, h: 22, fps: 7, fx: 'note',
    trail: { type: 'keys', colors: ['#ffffff', '#241b33'], accent: '#8d5cf6' },
    draw(g, f) {
      const b = f % 2;
      sitCat(g, 14, 2 + b, '#f7a94b');
      eyes(g, 10, 7 + b, 7);
      g.rect(13, 10 + b, 3, 1, '#ff6b8f');
      g.box(3, 13, 24, 6, '#5b4bd6').rect(5, 15, 18, 3, '#ffffff');
      for (let x = 6; x < 23; x += 3) g.rect(x, 15, 1, 2, INK);
      g.rect(24, 14, 2, 2, '#ffe135');
      const l = f < 2 ? 0 : 1;
      g.box(7 + f, 13 - l + 1, 4, 3, '#ffd9a0').box(18 - f, 13 + l, 4, 3, '#ffd9a0');
    },
  });

  add({
    id: 'bloop-cat', name: 'Bloop Cat', tags: ['meme', 'cute'], w: 24, h: 22, fps: 6, fx: 'bubble', motion: 'hop',
    trail: { type: 'dots', colors: ['#7ad9ff', '#ff8fb1'] },
    draw(g, f) {
      const open = f === 1 || f === 2;
      sitCat(g, 11, 2, '#eceaf4');
      eyes(g, 7, 7, 7);
      if (open) g.oval(11, 12, 3, 3, INK).rect(10, 13, 3, 2, '#ff6b8f');
      else g.px(9, 10, INK).rect(10, 11, 3, 1, INK).px(13, 10, INK);
      g.rect(4, 10, 2, 1, '#ff8fb1').rect(17, 10, 2, 1, '#ff8fb1');
    },
  });

  add({
    id: 'headphone-cat', name: 'Headphone Cat', tags: ['meme', 'cute'], w: 26, h: 23, fps: 7, fx: 'note',
    trail: { type: 'equalizer', colors: ['#ff4f8b', '#8d5cf6', '#2ba8ff'] },
    draw(g, f) {
      const sway = [-1, 0, 1, 0][f];
      sitCat(g, 12 + sway, 4 + (f % 2), '#4a4560');
      const x = 12 + sway;
      const y = 4 + (f % 2);
      g.line(x - 8, y + 3, x - 5, y - 2, '#2ba8ff', 2).line(x - 4, y - 3, x + 3, y - 3, '#2ba8ff', 2);
      g.line(x + 4, y - 2, x + 7, y + 3, '#2ba8ff', 2);
      g.box(x - 9, y + 3, 4, 6, '#ff4f8b').box(x + 6, y + 3, 4, 6, '#ff4f8b');
      g.rect(x - 4, y + 6, 3, 1, '#ffffff').rect(x + 2, y + 6, 3, 1, '#ffffff');
      g.rect(x - 1, y + 9, 3, 1, '#ff8fb1');
    },
  });

  add({
    id: 'banana-boogie', name: 'Banana Boogie', tags: ['meme', 'cute'], w: 24, h: 25, fps: 9, fx: 'note',
    trail: { type: 'stripes', colors: ['#ffe135', '#b07a1e'] },
    draw(g, f) {
      const lean = [-2, 0, 2, 0][f];
      const y = f % 2;
      for (let i = 0; i < 17; i++) {
        const curve = Math.round(Math.sin((i / 16) * Math.PI) * 3 + (lean * (16 - i)) / 16);
        const w = i < 2 || i > 14 ? 4 : 8;
        g.rect(8 - curve + (8 - w) / 2 + 2, 2 + i + y, w, 1, '#ffe135');
      }
      g.rect(11 + lean, 1 + y, 2, 2, '#7a5a20');
      g.line(8, 19 + y, 6 - (f === 1 ? 2 : 0), 22, INK).line(13, 19 + y, 15 + (f === 3 ? 2 : 0), 22, INK);
      g.line(5, 11 + y, 2, f < 2 ? 7 : 14, INK).line(15, 11 + y, 19, f < 2 ? 14 : 7, INK);
      g.outline();
      g.rect(4 - (f === 1 ? 2 : 0), 22, 4, 2, '#ff3b4e').rect(14 + (f === 3 ? 2 : 0), 22, 4, 2, '#ff3b4e');
      eyes(g, 8 + Math.round(lean / 2), 8 + y, 4);
      g.rect(9 + Math.round(lean / 2), 12 + y, 3, 2, '#c2334d');
    },
  });

  add({
    id: 'unbothered-pup', name: 'Unbothered Pup', tags: ['meme', 'cute'], w: 32, h: 23, fps: 8, fx: 'ember', motion: 'still',
    trail: { type: 'fire', colors: ['#ff3b1f', '#ff9a1f', '#ffe135'] },
    draw(g, f) {
      const flame = (x, h) => {
        g.tri(x - 3, 21, x + 3, 21, x + ((f + x) % 3) - 1, 21 - h - ((f + x) % 3), '#ff6a1f');
        g.tri(x - 1, 21, x + 1, 21, x, 21 - Math.floor(h / 2) - (f % 2), '#ffe135');
      };
      flame(4, 10);
      flame(27, 12);
      // a beagle holding a mug
      g.box(10, 13, 12, 8, '#f2e3c6').oval(15, 8, 6, 5, '#d99a53');
      g.box(7, 5, 4, 9, '#8a5128').box(20, 5, 4, 9, '#8a5128');
      g.box(21, 14, 6, 6, '#2ba8ff');
      g.outline();
      g.box(13, 9, 6, 5, '#f2e3c6');
      g.rect(11, 7, 3, 1, INK).rect(17, 7, 3, 1, INK);
      g.rect(14, 9, 3, 2, INK).rect(14, 12, 3, 1, INK);
      g.rect(20, 16, 2, 2, '#f2e3c6');
      g.px(23, 12 - (f % 3), '#ffffff').px(25, 10 - ((f + 1) % 3), '#ffffff');
    },
  });

  add({
    id: 'mischief-imp', name: 'Mischief Imp', tags: ['meme'], w: 28, h: 23, fps: 8, motion: 'run',
    trail: { type: 'stripes', colors: ['#8d5cf6', '#3ed958'] },
    draw(g, f) {
      const y = f % 2;
      g.oval(14, 10 + y, 9, 8, '#a679ff');
      g.tri(6, 5 + y, 4, 0 + y, 11, 3 + y, '#ffe135').tri(17, 3 + y, 24, 0 + y, 22, 5 + y, '#ffe135');
      g.line(9, 18, 7 + (f % 3), 21, '#a679ff', 2).line(18, 18, 20 - (f % 3), 21, '#a679ff', 2);
      g.outline();
      g.line(8, 6 + y, 12, 8 + y, INK).line(17, 8 + y, 21, 6 + y, INK);
      eyes(g, 9, 9 + y, 9);
      g.box(8, 13 + y, 14, 4, INK).rect(9, 13 + y, 12, 1, '#ffffff').px(11, 14 + y, '#ffffff').px(18, 14 + y, '#ffffff');
      g.rect(13, 15 + y, 5, 2, '#ff6b8f');
    },
  });

  add({
    id: 'bone-groove', name: 'Bone Groove', tags: ['meme', 'pixel'], w: 24, h: 26, fps: 8, fx: 'note',
    trail: { type: 'checker', colors: ['#8d5cf6', '#ff4f8b'] },
    draw(g, f) {
      const bone = '#f4f1ff';
      const s = [-1, 0, 1, 0][f];
      const y = f % 2;
      g.box(7 + s, 1 + y, 10, 8, bone).rect(9 + s, 9 + y, 6, 2, bone);
      g.line(12, 11 + y, 12, 17, bone, 2);
      for (let r = 12; r <= 16; r += 2) g.rect(9, r + y, 8, 1, bone);
      g.line(9, 12 + y, 4, f < 2 ? 7 : 16, bone, 2).line(15, 12 + y, 20, f < 2 ? 16 : 7, bone, 2);
      g.rect(9, 17 + y, 7, 2, bone);
      g.line(10, 19, 7 - (f === 0 ? 2 : 0), 23, bone, 2).line(14, 19, 16 + (f === 2 ? 2 : 0), 23, bone, 2);
      g.outline();
      g.rect(9 + s, 4 + y, 2, 3, INK).rect(14 + s, 4 + y, 2, 3, INK).px(12 + s, 7 + y, INK);
      g.px(10 + s, 9 + y, INK).px(12 + s, 9 + y, INK);
    },
  });

  add({
    id: 'air-spud', name: 'Air Spud', tags: ['meme', 'cute'], w: 30, h: 20, fps: 10, motion: 'fly', anchor: 'center', fx: 'dust',
    trail: { type: 'dashes', colors: ['#d9a35b'] },
    draw(g, f) {
      const flap = [0, 2, 4, 2][f];
      g.oval(15, 11, 9, 6, '#cf9750');
      g.tri(10, 10, 3, 2 + flap, 14, 7, '#ffffff').tri(21, 8, 24, 1 + flap, 17, 6, '#ffffff');
      g.outline();
      g.px(9, 13, '#9a6a30').px(13, 15, '#9a6a30').px(21, 15, '#9a6a30').px(8, 9, '#9a6a30');
      eyes(g, 16, 9, 5);
      g.rect(19, 13, 3, 1, INK);
    },
  });

  add({
    id: 'drama-hamster', name: 'Dramatic Hamster', tags: ['meme', 'animal', 'cute'], w: 24, h: 22, frames: 6, fps: 5, motion: 'still',
    trail: { type: 'stripes', colors: ['#c2334d', '#5b1f3d'] },
    draw(g, f) {
      const turned = f >= 3;
      const x = turned ? 1 : -1;
      g.oval(12, 13, 8, 7, '#e9a65a').oval(5, 6, 2, 2, '#e9a65a').oval(18, 6, 2, 2, '#e9a65a');
      g.outline();
      g.oval(12 + x * 2, 15, 5, 4, '#fff2da');
      g.px(5, 6, '#ff8fb1').px(18, 6, '#ff8fb1');
      const big = f === 4 ? 4 : turned ? 3 : 2;
      g.rect(7 + x * 2, 10, big, big, INK).rect(14 + x * 2, 10, big, big, INK);
      g.px(7 + x * 2, 10, '#ffffff').px(14 + x * 2, 10, '#ffffff');
      g.rect(11 + x * 2, 15, 2, 1, '#ff6b8f');
      if (f === 4) g.rect(21, 2, 2, 6, '#ffe135').rect(21, 9, 2, 2, '#ffe135');
    },
  });

  add({
    id: 'arcade-frog', name: 'Cool Frog', tags: ['meme', 'animal', 'pixel'], w: 28, h: 22, fps: 6, motion: 'hop',
    trail: { type: 'bricks', colors: ['#2f9e62', '#1f6b46'] },
    draw(g, f) {
      const squat = f === 0 ? 1 : 0;
      g.oval(14, 13 + squat, 9, 6 - squat, '#58c96b').oval(9, 7 + squat, 3, 3, '#58c96b').oval(19, 7 + squat, 3, 3, '#58c96b');
      g.box(4, 17, 7, 4, '#3fae55').box(18, 17, 7, 4, '#3fae55');
      g.outline();
      g.rect(6, 6 + squat, 8, 3, INK).rect(16, 6 + squat, 8, 3, INK).rect(13, 6 + squat, 4, 1, INK);
      g.px(7, 6 + squat, '#ffffff').px(17, 6 + squat, '#ffffff');
      g.rect(9, 14 + squat, 12, 1, INK).px(21, 13 + squat, INK);
    },
  });

  add({
    id: 'boing-blob', name: 'Boing Blob', tags: ['meme', 'cute'], w: 26, h: 20, fps: 8, motion: 'hop', fx: 'heart',
    trail: { type: 'slime', colors: ['#ff8fb1'] },
    draw(g, f) {
      const [rx, ry] = [[10, 5], [8, 7], [7, 8], [8, 7]][f];
      g.oval(13, 18 - ry, rx, ry, '#ff8fb1');
      g.outline();
      g.rect(8, 16 - ry - 3, 3, 2, '#ffd0de');
      eyes(g, 12, 16 - ry, 6);
      g.rect(15, 19 - ry, 3, 1, INK);
    },
  });
})();
