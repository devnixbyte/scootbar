'use strict';
globalThis.CPB = globalThis.CPB || {};

/* Colour sets for rainbow trails, top stripe first. null keeps the theme's own colours. */
CPB.PALETTES = Object.freeze({
  vivid: { name: 'Vivid', colors: ['#ff2d55', '#ff9500', '#ffe620', '#2ee06b', '#18b6ff', '#9b5cff'] },
  candy: { name: 'Candy', colors: ['#ff5fa2', '#ff9ecb', '#ffd9a0', '#a8f0c6', '#8fd3ff', '#c4a1ff'] },
  sunset: { name: 'Sunset', colors: ['#5b2a86', '#a3319f', '#e8437a', '#ff6b4a', '#ff9f1c', '#ffd23f'] },
  ocean: { name: 'Ocean', colors: ['#d6fff6', '#7ef2e0', '#2fd3e0', '#1ea7e8', '#2a6fdb', '#3b3fb0'] },
  neon: { name: 'Neon', colors: ['#ff00a8', '#ff5e00', '#f6ff00', '#00ff85', '#00e5ff', '#b400ff'] },
  original: { name: 'Original', colors: null },
});

CPB.DEFAULTS = Object.freeze({
  enabled: true,
  themeId: 'comet-cat',
  size: 1,
  speed: 1,
  thickness: 6,
  trail: true,
  trailStyle: 'theme',
  position: 'theme',
  effects: true,
  background: 'youtube',
  reducedMotion: 'system',
  keepVisible: false,
  look: 'clean',
  palette: 'vivid',
  trailLength: 100,
  moveWhenPaused: true,
  pixelPerfect: true,
  appearance: 'system',
  favorites: [],
  recents: [],
  uses: {},
  hidden: [],
  custom: [],
});

/* Allowed values, used to sanitise whatever is found in storage. */
CPB.RANGES = Object.freeze({ size: [0.6, 2], speed: [0.25, 2], thickness: [3, 14], trailLength: [10, 100] });
CPB.CHOICES = Object.freeze({
  look: ['clean', 'lively'],
  palette: Object.keys(CPB.PALETTES),
  trailStyle: ['theme', 'stepped', 'rainbow', 'solid', 'stripes', 'sparkle', 'dashes'],
  position: ['theme', 'center', 'above'],
  background: ['youtube', 'space', 'dark', 'night', 'light'],
  reducedMotion: ['system', 'on', 'off'],
  appearance: ['system', 'light', 'dark'],
});

/* Which icons ride on each character's ribbon, repeating in this order. */
CPB.MOTIFS = Object.freeze(Object.fromEntries(Object.entries({
  note: 'keytar-cat headphone-cat banana-boogie bone-groove:bone',
  bubble: 'bloop-cat axolotl:fish nebula-axolotl:star submarine:fish jellyfish:dot capybara:leaf',
  flame: 'unbothered-pup ember-dragon nova-fox:spark kitsune-spirit:flower rocket:star',
  diamond: 'mischief-imp:bolt pixel-knight pixel-wizard:star magic-wand:spark mecha-pilot:bolt',
  spark: 'pixel-ghost:dot shooting-star:star ufo:dot pixel-ship:arrow arcade-raider:block ki-monk:bolt',
  paw: 'tabby-stroll shiba-dash:bone rocket-pup:bone fox-run:leaf orbit-panda:leaf',
  heart: 'bunny-hop flower:flower boing-blob moon-bunny:moon boba-buddy:dot broom-witch:moon',
  drop: 'frog-jump duck-paddle:fish star-frog:leaf star-whale:fish rainbow-cloud:heart pixel-slime',
  leaf: 'arcade-frog dino-stomp:paw leaf-archer comet-turtle:drop snail-mail:dot bumblebee:flower',
  snow: 'penguin-slide jet-penguin:fish',
  arrow: 'turbo-racer goggle-jumper:star shadow-ninja:diamond train:block paper-plane straw-ronin:leaf sky-pirate:diamond',
  block: 'block-buddy sushi-roll:fish tiny-robot:bolt',
  dot: 'air-spud:star drama-hamster:heart flying-pizza:heart side-crab:drop lunar-owl:moon mini-kaiju:flame',
}).flatMap(([motif, list]) => list.split(' ').map((entry) => {
  // "id" uses the row's icon; "id:other" swaps in another. A second dot-sized icon adds rhythm.
  const [id, other] = entry.split(':');
  return [id, [other || motif, other || motif, 'dot']];
}))));

CPB.CATEGORIES = Object.freeze([
  ['all', 'All'], ['crew', 'Cosmic Crew'], ['meme', 'Memes'], ['animal', 'Animals'], ['pixel', 'Pixel art'],
  ['gaming', 'Gaming'], ['anime', 'Anime'], ['cute', 'Cute'], ['creative', 'Creative'], ['animated', 'Animated'],
]);
