// Draws the extension icon: a cat riding a rainbow progress bar (needs ImageMagick).
'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const root = path.join(__dirname, '..', 'extension');
for (const f of ['shared/constants.js', 'themes/pixel.js']) require(path.join(root, f));

const INK = '#1a1430';
const RAINBOW = CPB.PALETTES.vivid.colors;

/* Rounded night-sky tile, lighter towards the bottom. */
function tile(g, size, radius) {
  const sky = ['#1b1650', '#231c63', '#2d2378', '#3a2c8c'];
  for (let y = 0; y < size; y++) {
    const inset = y < radius ? radius - y : y >= size - radius ? radius - (size - 1 - y) : 0;
    const round = inset ? Math.round(radius - Math.sqrt(radius * radius - (inset - 0.5) ** 2)) : 0;
    g.rect(round, y, size - round * 2, 1, sky[Math.floor((y / size) * sky.length)]);
  }
}

function large() {
  const g = new CPB.PixelGrid(32, 32);
  tile(g, 32, 7);
  for (const [x, y] of [[5, 5], [27, 16], [4, 14]]) g.px(x, y, '#ffffff');
  g.px(26, 6, '#ffffff').px(25, 6, '#9fb4ff').px(27, 6, '#9fb4ff').px(26, 5, '#9fb4ff').px(26, 7, '#9fb4ff');
  // progress bar: rainbow where watched, dim where not
  RAINBOW.forEach((c, i) => g.rect(0, 21 + i, 20, 1, c));
  g.rect(20, 22, 12, 4, '#6a63a8');
  // cat head, drawn on its own layer so the outline sits above the bar
  const cat = new CPB.PixelGrid(32, 32);
  const fur = '#ffa53d';
  cat.oval(18, 17, 9, 8, fur).tri(9, 13, 10, 3, 17, 10, fur).tri(19, 10, 26, 3, 27, 13, fur);
  cat.outline(INK);
  cat.tri(11, 10, 11, 6, 14, 9, '#ff8fb1').tri(22, 9, 25, 6, 25, 10, '#ff8fb1');
  cat.rect(17, 9, 1, 3, '#d96a14').rect(19, 9, 1, 3, '#d96a14');
  cat.oval(18, 21, 5, 3, '#fff0d2');
  for (const x of [13, 21]) cat.rect(x, 15, 3, 4, INK).rect(x, 15, 2, 2, '#ffffff');
  cat.rect(17, 19, 3, 2, '#ff5f87');
  cat.px(18, 21, INK).px(17, 22, INK).px(16, 22, INK).px(19, 22, INK).px(20, 22, INK);
  cat.rect(10, 20, 2, 1, '#ff8fb1').rect(25, 20, 2, 1, '#ff8fb1');
  cat.data.forEach((c, i) => { if (c) g.data[i] = c; });
  return g;
}

function small() {
  const g = new CPB.PixelGrid(16, 16);
  tile(g, 16, 3);
  RAINBOW.forEach((c, i) => g.rect(0, 9 + i, 8, 1, c));
  g.rect(8, 11, 8, 2, '#6a63a8');
  const cat = new CPB.PixelGrid(16, 16);
  cat.box(4, 5, 10, 9, '#ffa53d').tri(4, 6, 5, 2, 8, 5, '#ffa53d').tri(10, 5, 13, 2, 13, 6, '#ffa53d');
  cat.outline(INK);
  cat.rect(6, 8, 2, 2, INK).rect(10, 8, 2, 2, INK).px(6, 8, '#ffffff').px(10, 8, '#ffffff');
  cat.rect(7, 11, 4, 2, '#fff0d2').rect(8, 11, 2, 1, '#ff5f87');
  cat.data.forEach((c, i) => { if (c) g.data[i] = c; });
  return g;
}

function write(grid, size) {
  const draw = [];
  grid.data.forEach((c, i) => c && draw.push(`fill ${c} point ${i % grid.w},${Math.floor(i / grid.w)}`));
  const mvg = path.join(os.tmpdir(), `cpb-icon-${size}.mvg`);
  fs.writeFileSync(mvg, draw.join('\n'));
  // Whole-number enlargement first, then down to size, so pixels stay even (48 is 1.5x of 32).
  execFileSync('magick', ['-size', `${grid.w}x${grid.h}`, 'xc:none', '+antialias', '-draw', `@${mvg}`,
    '-filter', 'point', '-resize', `${grid.w * 12}x`, '-filter', 'box', '-resize', `${size}x${size}`,
    '-strip', `PNG32:${path.join(root, 'assets/icons', `icon-${size}.png`)}`]);
  fs.rmSync(mvg);
}

write(small(), 16);
for (const size of [32, 48, 96, 128]) write(large(), size);
