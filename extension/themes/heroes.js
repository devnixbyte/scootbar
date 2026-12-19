'use strict';
/* Original heroes in the spirit of platform games and anime. */
(() => {
  const { add } = CPB.themes;
  const { INK } = CPB.art;
  const SKIN = '#ffd6b0';
  const SKIN_SHADE = '#eaa983';

  /*
   * A chibi runner facing right: big head, small body, six-step run.
   * o: { coat, coatShade, legs, boots, skin, behind, hair, gear }
   * behind(g, y, f) is drawn under the body; hair and gear on top.
   */
  function chibi(g, f, o) {
    const y = [0, 1, 0, 0, 1, 0][f];
    const stride = [-4, -2, 1, 4, 2, -1][f];
    const lift = [0, 2, 1, 0, 2, 1][f];
    const skin = o.skin || SKIN;
    o.behind?.(g, y, f);
    // far arm and leg first
    g.line(12, 19 + y, 10 + Math.round(stride / 2), 22 + y, o.coatShade, 2);
    g.line(13, 23 + y, 13 - stride, 27 - (stride > 0 ? lift : 0), o.coatShade, 3);
    g.box(10, 16 + y, 11, 9, o.coat).rect(10, 18 + y, 3, 6, o.coatShade);
    g.line(16, 23 + y, 16 + stride, 27 - (stride < 0 ? lift : 0), o.legs, 3);
    g.rect(15 + stride, 27 - (stride < 0 ? lift : 0), 5, 3, o.boots);
    g.rect(12 - stride, 27 - (stride > 0 ? lift : 0), 5, 3, o.boots);
    g.oval(16, 10 + y, 8, 7, skin);
    o.hair?.(g, y, f);
    g.outline();
    // face
    g.rect(18, 10 + y, 2, 3, INK).rect(22, 10 + y, 2, 3, INK).px(18, 10 + y, '#ffffff').px(22, 10 + y, '#ffffff');
    g.px(17, 14 + y, '#ff8f9c').px(24, 14 + y, '#ff8f9c').rect(20, 15 + y, 2, 1, '#9a3f4f');
    g.line(18, 18 + y, 20 + Math.round(-stride / 2), 21 + y, o.coat, 2);
    g.rect(20 + Math.round(-stride / 2), 21 + y, 2, 2, skin);
    o.gear?.(g, y, f);
  }

  const hero = (def) => add({
    w: 32, h: 31, frames: 6, fps: 12, motion: 'run', isNew: true,
    ...def, tags: [...def.tags, 'pixel'],
  });
  const flutter = (f) => [0, 1, 2, 1, 0, -1][f];

  hero({
    id: 'goggle-jumper', name: 'Goggle Jumper', tags: ['gaming'], trail: { type: 'bricks', colors: ['#e8833a', '#a24f1f'] },
    draw(g, f) {
      chibi(g, f, {
        coat: '#1fa3a3', coatShade: '#12706f', legs: '#38406b', boots: '#8a4b2a',
        behind: (p, y) => p.tri(11, 17 + y, 1, 16 + y + flutter(f), 4, 21 + y + flutter(f), '#ffb02e'),
        hair: (p, y) => p.oval(14, 6 + y, 8, 4, '#8a4b2a').tri(8, 6 + y, 5, 13 + y, 11, 10 + y, '#8a4b2a').rect(9, 6 + y, 16, 2, '#38406b'),
        gear: (p, y) => p.box(16, 4 + y, 5, 4, '#ffd23f').box(22, 4 + y, 4, 4, '#ffd23f').rect(17, 5 + y, 3, 2, '#9fe8ff').rect(23, 5 + y, 2, 2, '#9fe8ff').rect(11, 16 + y, 9, 2, '#ffb02e'),
      });
    },
  });

  hero({
    id: 'shadow-ninja', name: 'Shadow Ninja', tags: ['anime', 'gaming'], fps: 15, trail: { type: 'dashes', colors: ['#7b6cf0'] },
    draw(g, f) {
      chibi(g, f, {
        coat: '#3b3563', coatShade: '#262242', legs: '#3b3563', boots: '#171429',
        behind: (p, y) => {
          p.line(9, 8 + y, 2, 9 + y + flutter(f), '#ff3f5e', 2).line(9, 10 + y, 3, 14 + y - flutter(f), '#c22945', 2);
          p.line(6, 24 + y, 19, 14 + y, '#8d93b8', 2);
        },
        hair: (p, y) => p.oval(16, 8 + y, 8, 6, '#3b3563').rect(8, 9 + y, 8, 9, '#3b3563'),
        gear: (p, y) => p.rect(16, 9 + y, 9, 5, SKIN).rect(18, 10 + y, 2, 2, INK).rect(22, 10 + y, 2, 2, INK)
          .rect(15, 14 + y, 10, 3, '#262242').rect(9, 7 + y, 15, 2, '#ff3f5e').rect(19, 7 + y, 3, 2, '#dfe3f5'),
      });
    },
  });

  hero({
    id: 'straw-ronin', name: 'Wandering Ronin', tags: ['anime'], trail: { type: 'grass', colors: ['#d9b45b', '#8f7030'] },
    draw(g, f) {
      chibi(g, f, {
        coat: '#c0463c', coatShade: '#8c2c2c', legs: '#4a4566', boots: '#8a5a38',
        behind: (p, y) => p.line(3, 24 + y, 18, 18 + y, '#2b2540', 2),
        hair: (p, y) => p.rect(8, 9 + y, 5, 9, '#2b2540').tri(9, 16 + y, 5, 20 + y + flutter(f), 12, 18 + y, '#2b2540')
          .tri(2, 9 + y, 16, 0 + y, 30, 9 + y, '#e8c46a').rect(3, 8 + y, 27, 2, '#c99a3e'),
        gear: (p, y) => p.line(10, 6 + y, 23, 6 + y, '#c99a3e').rect(11, 22 + y, 10, 2, '#2b2540').line(3, 24 + y, 6, 23 + y, '#e8c46a'),
      });
    },
  });

  hero({
    id: 'broom-witch', name: 'Broom Witch', tags: ['anime', 'cute'], w: 36, h: 31, motion: 'fly', anchor: 'center', fx: 'spark',
    trail: { type: 'sparkle', colors: ['#9b5cff', '#ffe620'] },
    draw(g, f) {
      const y = [0, 0, 1, 1, 1, 0][f];
      const s = flutter(f);
      g.tri(9, 21 + y, 1, 17 + y + s, 1, 26 + y - s, '#e8b04a').line(8, 21 + y, 31, 21 + y, '#8a5128', 2);
      g.tri(16, 14 + y, 5, 16 + y + s, 14, 22 + y, '#6b2fb5');
      g.box(14, 15 + y, 10, 8, '#8a46d8').line(20, 22 + y, 25, 25 + y, '#38406b', 3).rect(24, 25 + y, 4, 3, '#8a4b2a');
      g.oval(20, 11 + y, 7, 6, SKIN).rect(12, 9 + y, 5, 9, '#2fd3c0').tri(13, 16 + y, 7, 19 + y + s, 16, 19 + y, '#2fd3c0');
      g.rect(11, 6 + y, 19, 2, '#4b2a8f').tri(14, 6 + y, 26, 6 + y, 13 + s, 0, '#5b35ad');
      g.outline();
      g.rect(16, 5 + y, 9, 1, '#ffe620').rect(22, 10 + y, 2, 3, INK).rect(26, 10 + y, 2, 3, INK).px(22, 10 + y, '#ffffff').px(26, 10 + y, '#ffffff');
      g.px(21, 14 + y, '#ff8f9c').rect(24, 15 + y, 2, 1, '#9a3f4f').line(21, 17 + y, 25, 20 + y, '#8a46d8', 2).rect(25, 20 + y, 2, 2, SKIN);
    },
  });

  hero({
    id: 'kitsune-spirit', name: 'Kitsune Spirit', tags: ['anime', 'cute'], motion: 'float', anchor: 'center', fx: 'ember',
    trail: { type: 'fire', colors: ['#3b6ee8', '#4fc3ff', '#d9f6ff'] },
    draw(g, f) {
      const s = flutter(f);
      const white = '#fff7ee';
      for (const [tx, ty] of [[2, 8 + s], [1, 17 - s], [4, 25 + s]]) {
        g.line(13, 21, tx + 3, ty, '#ffe3c4', 4).oval(tx + 2, ty, 2, 2, '#ff7a4a');
      }
      g.oval(15, 21, 7, 5, white).line(12, 25, 11 + (f % 2), 28, white, 3).line(19, 25, 20 - (f % 2), 28, white, 3);
      g.oval(21, 13, 8, 7, white).tri(13, 9, 14, 0, 21, 7, white).tri(22, 7, 29, 0, 29, 11, white);
      g.outline();
      g.tri(15, 7, 15, 3, 18, 7, '#ff9aa8').tri(24, 7, 27, 3, 27, 8, '#ff9aa8');
      g.line(17, 11, 20, 13, '#e8434b').line(27, 11, 24, 13, '#e8434b').rect(19, 13, 2, 2, INK).rect(24, 13, 2, 2, INK);
      g.rect(23, 16, 2, 1, INK).rect(16, 20, 11, 2, '#e8434b').oval(22, 23, 1, 1, '#ffd23f');
    },
  });

  hero({
    id: 'mecha-pilot', name: 'Pocket Mecha', tags: ['anime', 'gaming'], motion: 'fly', anchor: 'center', fx: 'smoke',
    trail: { type: 'beam', colors: ['#37d0ff', '#e8fbff'] },
    draw(g, f) {
      const y = [0, 0, 1, 1, 1, 0][f];
      const flame = [6, 3, 7, 4, 6, 2][f];
      g.tri(9, 13 + y, 9, 19 + y, flame - 2, 16 + y, '#ff8a1f').tri(9, 15 + y, 9, 17 + y, flame + 1, 16 + y, '#ffe620');
      g.box(8, 11 + y, 6, 11, '#5b6488').box(12, 13 + y, 12, 10, '#e9ecf8').line(14, 22 + y, 11, 27 + y, '#aab3d6', 3)
        .line(20, 22 + y, 20, 28 + y, '#e9ecf8', 3).rect(9, 27 + y, 6, 3, '#e8434b').rect(19, 27 + y, 7, 3, '#e8434b');
      g.box(13, 3 + y, 13, 11, '#e9ecf8').tri(18, 4 + y, 10, 0 + y, 15, 7 + y, '#ffd23f').tri(21, 4 + y, 29, 0 + y, 25, 7 + y, '#ffd23f');
      g.outline();
      g.rect(17, 7 + y, 9, 3, '#1b1830').rect(19 + (f % 3), 8 + y, 3, 1, '#37ff9a').rect(20, 11 + y, 5, 1, '#5b6488');
      g.box(15, 15 + y, 7, 5, '#3b6ee8').rect(17, 16 + y, 3, 3, '#ffd23f').line(21, 17 + y, 28, 19 + y, '#aab3d6', 3).box(27, 17 + y, 4, 5, '#3b6ee8');
    },
  });

  hero({
    id: 'leaf-archer', name: 'Leaf Archer', tags: ['gaming', 'anime'], trail: { type: 'grass', colors: ['#6fd06a', '#2f8f4f'] },
    draw(g, f) {
      chibi(g, f, {
        coat: '#3f9e52', coatShade: '#2a6e3b', legs: '#7a5a3a', boots: '#4f3522',
        behind: (p, y) => p.line(7, 14 + y, 12, 23 + y, '#8a5128', 4).line(6, 12 + y, 7, 14 + y, '#ff5a5a', 2),
        hair: (p, y) => p.oval(14, 6 + y, 8, 4, '#f2d36b').rect(7, 7 + y, 6, 9, '#f2d36b').tri(8, 14 + y, 4, 20 + y + flutter(f), 12, 16 + y, '#f2d36b')
          .tri(13, 10 + y, 5, 9 + y, 13, 14 + y, SKIN),
        gear: (p, y) => p.line(11, 9 + y, 14, 11 + y, SKIN_SHADE).line(24, 15 + y, 28, 20 + y, '#8a5128', 2).line(28, 20 + y, 24, 27 + y, '#8a5128', 2)
          .line(24, 16 + y, 24, 26 + y, '#e9ecf8').rect(10, 22 + y, 11, 1, '#f2d36b'),
      });
    },
  });

  hero({
    id: 'sky-pirate', name: 'Sky Pirate', tags: ['anime', 'gaming'], trail: { type: 'water', colors: ['#3fb8e8', '#1f6fb5'] },
    draw(g, f) {
      chibi(g, f, {
        coat: '#b8323f', coatShade: '#83212f', legs: '#2b2540', boots: '#8a5a38',
        behind: (p, y) => p.tri(12, 17 + y, 2, 24 + y + flutter(f), 14, 26 + y, '#83212f'),
        hair: (p, y) => p.rect(8, 8 + y, 5, 9, '#e8602c').tri(9, 14 + y, 4, 19 + y + flutter(f), 13, 18 + y, '#e8602c')
          .oval(16, 4 + y, 10, 4, '#2b2540').rect(6, 6 + y, 21, 2, '#2b2540'),
        gear: (p, y) => p.oval(17, 4 + y, 2, 2, '#f4f1ff').rect(7, 7 + y, 19, 1, '#ffd23f').rect(21, 9 + y, 4, 4, INK).line(14, 8 + y, 25, 11 + y, INK)
          .rect(11, 22 + y, 10, 2, '#ffd23f'),
      });
    },
  });

  hero({
    id: 'ki-monk', name: 'Ki Monk', tags: ['anime'], fps: 14, fx: 'spark', trail: { type: 'bands', colors: ['#fff3a0', '#ffc21f', '#ff7a1f'] },
    draw(g, f) {
      chibi(g, f, {
        coat: '#ff8c1a', coatShade: '#c9620c', legs: '#ff8c1a', boots: '#2b4a8f',
        behind: (p, y) => {
          for (let i = 0; i < 4; i++) p.tri(5 + i * 3, 22 + y, 11 + i * 3, 20 + y, 1 + i * 3, 4 + ((f + i * 2) % 5), '#ffe95a');
        },
        hair: (p, y) => p.oval(16, 6 + y, 6, 3, SKIN),
        gear: (p, y) => p.rect(9, 7 + y, 15, 2, '#2b4a8f').line(9, 8 + y, 4, 10 + y + flutter(f), '#2b4a8f', 2)
          .rect(10, 22 + y, 11, 2, '#2b4a8f').line(13, 17 + y, 17, 21 + y, '#2b4a8f', 2),
      });
    },
  });

  hero({
    id: 'mini-kaiju', name: 'Mini Kaiju', tags: ['anime', 'gaming', 'cute'], w: 34, h: 28, fps: 10, fx: 'ember',
    trail: { type: 'fire', colors: ['#2f8f6f', '#56d68f', '#e2ff8a'] },
    draw(g, f) {
      const c = '#4fae86';
      const shade = '#31755f';
      const y = [0, 1, 0, 0, 1, 0][f];
      const step = [-3, -1, 1, 3, 1, -1][f];
      g.line(12, 19 + y, 5, 22 + y, c, 5).line(5, 23 + y, 1, 18 + y + flutter(f), c, 3);
      for (const [x, top] of [[7, 13], [11, 8], [16, 5]]) g.tri(x, top + 8 + y, x + 1, top + y, x + 7, top + 6 + y, '#ffd23f');
      g.line(13, 22, 12 - step, 25, shade, 4).oval(17, 18 + y, 8, 7, c).line(20, 22, 21 + step, 25, c, 4);
      g.box(17, 4 + y, 15, 13, c);
      g.outline();
      g.oval(19, 20 + y, 4, 4, '#e2ff8a').rect(24, 7 + y, 3, 4, INK).px(24, 7 + y, '#ffffff').px(30, 10 + y, INK);
      g.rect(22, 13 + y, 10, 1, INK).px(24, 14 + y, '#ffffff').px(28, 14 + y, '#ffffff').line(23, 18 + y, 27, 19 + y, shade, 2);
    },
  });
})();
