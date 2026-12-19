'use strict';
/* Comet Cat, the signature theme: an original tabby astronaut jetting along a rainbow. */
CPB.themes.add({
  id: 'comet-cat', name: 'Comet Cat', tags: ['meme', 'pixel', 'cute', 'animated'],
  w: 40, h: 29, bar: 16, background: 'space', frames: 8, fps: 12, motion: 'fly', anchor: 'center', fx: 'star',
  isNew: true, featured: true,
  trail: { type: 'rainbow', colors: CPB.art.RAINBOW, scale: 2.4 },
  draw(g, f) {
    const INK = CPB.art.INK;
    const fur = '#ffa63f';
    const light = '#ffc56e';
    const dark = '#dd6f1f';
    const cream = '#fff0d4';
    const suit = '#eef1ff';
    const suitShade = '#b9c0e4';
    const pink = '#ff5f9e';
    const y = [0, 0, 1, 1, 1, 1, 0, 0][f];
    const wave = (k) => Math.round(Math.sin((f / 8) * Math.PI * 2 - k) * 1.6);

    // flame: three layers that flicker out of the jetpack
    const reach = [2, 0, 3, 1, 2, 0, 3, 1][f];
    g.tri(9, 15 + y, 9, 23 + y, reach, 19 + y + (f % 2), '#ff5a1f');
    g.tri(9, 16 + y, 9, 22 + y, reach + 3, 19 + y, '#ffa21f');
    g.tri(9, 18 + y, 9, 20 + y, reach + 5, 19 + y, '#fff27a');

    // tail, a travelling wave with a pale tip
    g.line(13, 19 + y, 9, 15 + y + wave(1), fur, 3);
    g.line(9, 15 + y + wave(1), 7, 10 + y + wave(2), fur, 3);
    g.line(7, 10 + y + wave(2), 8, 6 + y + wave(3), fur, 3);
    g.rect(8, 5 + y + wave(3), 3, 3, cream);

    // far legs, then suit and jetpack, then near legs
    const leg = (x, offset, c, paw) => {
      const phase = (((f + offset) % 8) / 8) * Math.PI * 2;
      const dx = Math.round(Math.cos(phase) * 2);
      const dy = Math.max(0, Math.round(Math.sin(phase)));
      g.line(x, 22 + y, x + dx, 24 + y - dy, c, 3);
      g.rect(x + dx, 25 + y - dy, 4, 2, paw);
    };
    leg(15, 4, suitShade, dark);
    leg(25, 0, suitShade, dark);
    g.box(9, 13 + y, 7, 11, '#8d96c4').rect(10, 15 + y, 2, 7, '#c4cbee').rect(9, 18 + y, 7, 2, pink);
    g.box(12, 16 + y, 18, 9, suit).rect(13, 23 + y, 15, 1, suitShade).rect(17, 16 + y, 2, 9, pink);
    leg(19, 2, suit, cream);
    leg(28, 6, suit, cream);

    // head
    g.oval(27, 13 + y, 9, 7, fur);
    g.tri(19, 10 + y, 19, 3 + y, 25, 7 + y, fur).tri(29, 7 + y, 35, 3 + y, 35, 11 + y, fur);
    g.outline();

    // fur shading and markings
    g.tri(20, 8 + y, 20, 5 + y, 23, 7 + y, '#ff9ab8').tri(31, 7 + y, 34, 5 + y, 34, 9 + y, '#ff9ab8');
    g.rect(22, 8 + y, 5, 1, light).rect(20, 10 + y, 2, 3, light);
    g.rect(26, 6 + y, 1, 3, dark).rect(28, 6 + y, 1, 4, dark).rect(30, 6 + y, 1, 3, dark);
    g.rect(18, 14 + y, 3, 1, dark).rect(18, 16 + y, 3, 1, dark);
    g.oval(29, 17 + y, 5, 2, cream);

    // eyes: tall and glossy, closing once per loop
    for (const x of [23, 31]) {
      if (f === 6) {
        g.px(x, 13 + y, INK).rect(x + 1, 12 + y, 2, 1, INK).px(x + 3, 13 + y, INK);
      } else {
        g.box(x, 10 + y, 4, 5, INK).rect(x + 1, 11 + y, 2, 2, '#ffffff').px(x + 2, 13 + y, '#7ad9ff');
      }
    }
    g.rect(28, 15 + y, 3, 1, pink).px(29, 16 + y, pink);
    g.px(27, 17 + y, INK).rect(28, 18 + y, 3, 1, INK).px(31, 17 + y, INK);
    g.rect(21, 15 + y, 2, 2, '#ff86a6').rect(34, 15 + y, 2, 2, '#ff86a6');

    // glass helmet: a bright rim, two glints and a collar
    for (let py = 0; py < g.h; py++) {
      for (let px = 14; px < g.w; px++) {
        const d = ((px - 27) / 12) ** 2 + ((py - 12 - y) / 11) ** 2;
        if (d > 0.8 && d <= 1 && !g.get(px, py)) g.px(px, py, '#cdefff');
      }
    }
    g.rect(21, 21 + y, 12, 2, '#8d96c4').rect(23, 21 + y, 8, 1, '#c4cbee').px(27, 22 + y, f % 4 < 2 ? '#37ff9a' : pink);
    g.line(33, 4 + y, 36, 7 + y, '#ffffff').px(37, 9 + y, '#ffffff').px(37, 10 + y, '#ffffff');
  },
});

/* Happy Shiba: all smile, trotting through space. */
CPB.themes.add({
  id: 'happy-shiba', name: 'Happy Shiba', tags: ['animal', 'meme', 'pixel', 'cute', 'animated'],
  w: 42, h: 32, bar: 12, background: 'space', frames: 6, fps: 12, motion: 'still', anchor: 'center', fx: 'star',
  isNew: true, featured: true,
  trail: { type: 'rainbow', colors: CPB.art.RAINBOW, scale: 1.8 },
  draw(g, f) {
    const INK = CPB.art.INK;
    const coat = '#f39c35';
    const cream = '#fff5e4';
    const b = [0, 0, 1, 1, 1, 0][f]; // body bob
    const h = [0, 1, 1, 1, 0, 0][f]; // the head follows a beat behind
    const step = [0, 1, 2, 2, 1, 0][f];
    const wag = [-1, 0, 1, 2, 1, 0][f];

    // Each part gets its own outline, so the head sits cleanly in front of the body.
    const layer = (paint) => {
      const part = new CPB.PixelGrid(g.w, g.h);
      paint(part);
      part.outline();
      part.data.forEach((c, i) => { if (c) g.data[i] = c; });
    };

    // curled tail, wagging
    layer((p) => p.oval(8 + wag, 15 + b, 5, 5, coat).oval(8 + wag, 15 + b, 2, 2, cream));
    // four trotting paws
    [[10, step], [15, 2 - step], [27, step], [33, 2 - step]].forEach(([x, d]) => {
      layer((p) => p.rect(x + d - 1, 25 + b, 4, 4, coat).rect(x + d - 1, 28 + b, 4, 1, cream));
    });
    layer((p) => p.oval(17, 21 + b, 10, 6, coat).oval(19, 24 + b, 8, 3, cream));

    const y = b + h;
    const ear = f === 3 ? 1 : 0; // one ear flicks
    layer((p) => {
      p.tri(17, 12 + y, 18, 1 + y, 26, 7 + y, coat).tri(30, 7 + y, 38 + ear, 1 + y + ear, 39, 12 + y, coat);
      p.oval(28, 15 + y, 12, 10, coat);
      p.tri(20, 9 + y, 20, 4 + y, 24, 7 + y, '#ffa9a6').tri(32, 7 + y, 36 + ear, 4 + y + ear, 36, 9 + y, '#ffa9a6');
      p.oval(22, 19 + y, 5, 4, cream).oval(34, 19 + y, 5, 4, cream).oval(28, 20 + y, 8, 4, cream);
      p.rect(22, 10 + y, 3, 2, cream).rect(32, 10 + y, 3, 2, cream);
      // closed, delighted eyes
      for (const x of [20, 32]) {
        p.px(x, 16 + y, INK).px(x + 1, 15 + y, INK).rect(x + 2, 14 + y, 2, 1, INK).px(x + 4, 15 + y, INK).px(x + 5, 16 + y, INK);
      }
      // nose, open mouth and a panting tongue
      const pant = f % 3 === 0 ? 0 : 1;
      p.rect(27, 17 + y, 3, 2, INK).rect(26, 20 + y, 5, 3, '#a8354f').rect(27, 22 + y, 3, 1 + pant, '#ff6b8f');
      p.rect(19, 18 + y, 3, 2, '#ff8b98').rect(36, 18 + y, 3, 2, '#ff8b98');
    });
  },
});
