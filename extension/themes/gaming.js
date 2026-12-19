'use strict';
(() => {
  const { add } = CPB.themes;
  const { INK } = CPB.art;

  add({
    id: 'pixel-ship', name: 'Star Skimmer', tags: ['pixel', 'gaming'], w: 32, h: 19, fps: 10, motion: 'fly', anchor: 'center', fx: 'star',
    trail: { type: 'beam', colors: ['#2ba8ff', '#bfefff'] },
    draw(g, f) {
      g.tri(7, 7, 7, 13, 1 + (f % 3), 10, '#ff9a1f').tri(7, 9, 7, 11, 4 + (f % 2), 10, '#ffe135');
      g.box(7, 7, 16, 7, '#c9d2ee').tri(22, 7, 31, 10, 22, 13, '#c9d2ee');
      g.tri(9, 7, 7, 1, 17, 7, '#ff4f8b').tri(9, 13, 7, 18, 17, 13, '#ff4f8b');
      g.oval(19, 8, 4, 2, '#7ad9ff');
      g.outline();
      g.rect(20, 7, 2, 1, '#ffffff').rect(10, 11, 8, 1, '#5b607d');
    },
  });

  add({
    id: 'arcade-raider', name: 'Arcade Raider', tags: ['gaming', 'pixel'], w: 30, h: 21, fps: 8, motion: 'fly', anchor: 'center',
    trail: { type: 'dashes', colors: ['#3ed958'] }, fx: 'spark',
    draw(g, f) {
      const c = '#3ed958';
      g.box(8, 4, 16, 11, c).rect(12, 2, 8, 2, c).tri(8, 8, 2, 4 + (f % 2) * 3, 8, 12, '#ff4f8b');
      g.tri(23, 8, 29, 4 + (f % 2) * 3, 23, 12, '#ff4f8b');
      for (const x of [10, 15, 20]) g.line(x, 15, x + (f % 2 ? 1 : -1), 18, c, 2);
      g.outline();
      g.rect(12, 7, 3, 4, INK).rect(18, 7, 3, 4, INK).px(13 + (f % 2), 8, '#ffffff').px(19 + (f % 2), 8, '#ffffff');
    },
  });

  add({
    id: 'turbo-racer', name: 'Turbo Racer', tags: ['gaming', 'pixel'], w: 34, h: 18, fps: 14, fx: 'smoke',
    trail: { type: 'road', colors: ['#4a4560', '#ffe135'] },
    draw(g, f) {
      const c = '#ff3b4e';
      g.box(2, 8, 30, 6, c).tri(8, 8, 13, 3, 23, 8, c).rect(12, 3, 7, 5, c).rect(1, 4, 5, 2, '#ffe135').rect(3, 6, 2, 3, INK);
      g.oval(9, 14, 3, 3, '#2b2540').oval(25, 14, 3, 3, '#2b2540');
      g.outline();
      g.tri(15, 7, 17, 4, 21, 7, '#7ad9ff').rect(3, 10, 27, 1, '#ffffff').rect(30, 9, 2, 2, '#fff6b0');
      for (const x of [9, 25]) g.px(x + (f % 2 ? 1 : 0), 14 - (f % 2 ? 0 : 1), '#c9d2ee').px(x - (f % 2 ? 1 : 0), 14 + (f % 2 ? 0 : 1), '#c9d2ee');
    },
  });
})();
