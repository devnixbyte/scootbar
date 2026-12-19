<div align="center">

<img src="docs/banner.gif" alt="Scootbar: three pixel astronauts riding animated progress bars" width="100%">

**Your YouTube timeline, turned into a ride.**

![Zen Browser](https://img.shields.io/badge/Zen_Browser-1.26+-15123a?style=flat-square)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-d81e68?style=flat-square)
![Characters](https://img.shields.io/badge/original_characters-69-ff9500?style=flat-square)
![No tracking](https://img.shields.io/badge/tracking-none-2ee06b?style=flat-square)

[Install](#-install) · [Features](#-features) · [The cast](#-the-cast) · [How it works](#-how-it-works) · [Testing](#-testing)

</div>

---

## ✨ Features

<img src="docs/popup.png" alt="The Scootbar popup" width="320" align="right">

- **69 original pixel characters**, drawn entirely in code
- **A trail for every character**: notes, paw prints, bones, snowflakes, moons
- **Six rainbow palettes** and three one-click sizes
- **Cosmic Crew**: astronaut friends led by Comet Cat and Astro Shiba
- **Search, favorites, recent** and categories in the popup
- **Theme studio** to mix any character, trail and colors
- **Bring your own** GIF, APNG, WebP or sprite sheet
- **Works where you watch**: theater, fullscreen, miniplayer and Shorts
- **Stays out of the way**: seeking, previews and keyboard controls remain YouTube's

Press <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> to turn the bar on or off.

<br clear="right">

## 🚀 Install

```sh
git clone https://github.com/devnixbyte/scootbar.git
cd scootbar
```

### Try it (lasts until Zen restarts)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and choose `extension/manifest.json`.
3. Open or reload a YouTube video.

### Keep it

1. Build the package: `./scripts/package.sh`
2. In `about:config`, set `xpinstall.signatures.required` to `false`.
3. Open `about:addons`, click the gear, choose **Install Add-on From File** and pick `dist/scootbar.xpi`.

> [!WARNING]
> Step 2 lets Zen install **any** unsigned add-on. Only install files you trust.

## 🎨 The cast

<div align="center">
<img src="docs/characters.png" alt="All 69 original Scootbar characters" width="100%">
</div>

## ⚙️ Settings

| Group | What you can change |
| --- | --- |
| **Character** | size, animation speed, position, sharp pixels, moving while paused |
| **Bar and trail** | Clean or Lively style, thickness, colors, trail length and style, background, particles |
| **Behavior** | keep the bar visible, reduced motion, light or dark interface |

## 🔒 Privacy and security

- Asks only for `storage` and `https://www.youtube.com`
- No remote code, no analytics, no data leaves your computer
- Strict content security policy on the extension's pages
- Scripts on YouTube can read what is drawn on the bar, including imported pictures, so don't import private photos

## 🛠 How it works

A click-through canvas sits inside YouTube's own progress bar, and the native bar is made
transparent. Position comes from `video.currentTime / duration`, or the pointer while dragging.
One animation loop runs only while something visible needs to move.

```
extension/
├── manifest.json       Manifest V3
├── shared/             settings, renderer, GIF importer, UI helpers
├── themes/             pixel surface, registry and characters
├── content/            finds YouTube's bars and draws on them
├── background/         toolbar badge and keyboard shortcut
├── popup/  options/    gallery, settings, import and theme studio
└── assets/             icons
```

**Add a character:** write one `add({...})` call with a `draw(grid, frame)` function in `themes/`.

**If YouTube changes its page:** update the class names in `content/player-observer.js` and
`content/youtube.css`.

### Project layout

| Folder | What is in it |
| --- | --- |
| `extension/` | everything that ships in the add-on |
| `docs/` | images used by this README |
| `scripts/` | build the `.xpi`, redraw the icons |
| `tests/` | end-to-end tests and the character sheet |
| `dist/` | built packages, not committed |

## 🧪 Testing

Needs Node 22+ and Zen. Every run uses a throwaway profile.

```sh
./scripts/package.sh
for part in ui player modes nav shorts restart; do node tests/e2e.js $part & done; wait
```

Set `HEADED=1` to watch, or `ZEN=/path/to/zen-bin` if Zen is elsewhere. The tests use live
YouTube, so ads or a slow connection can make a part fail; rerun it on its own.
`tests/sheet.html` shows every character with two of its frames.

Still checked by eye: live streams, YouTube's light theme, HiDPI screens and chapter gaps.

## 🖼 Artwork

Every character in `extension/themes/` is drawn in code. Pictures you import stay on your computer.
