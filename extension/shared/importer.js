'use strict';
globalThis.CPB = globalThis.CPB || {};

/*
 * Turns a picture the user chose (animated GIF, APNG, WebP, or a horizontal sprite sheet)
 * into a theme. Everything happens locally; the result is kept in storage.local.
 */
CPB.importer = (() => {
  const MAX_FRAMES = 60;
  const MAX_HEIGHT = 96;
  const MAX_BYTES = 8 * 1024 * 1024;

  const MAX_PIXELS = 40e6; // all frames together, so a small file can't exhaust memory
  const checkPixels = (pixels) => {
    if (pixels > MAX_PIXELS) throw new Error('That picture is too large once unpacked. Choose a smaller one.');
  };

  const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  async function decode(file, sheetFrames) {
    if (file.size > MAX_BYTES) throw new Error('That file is over 8 MB. Choose a smaller one.');
    if (sheetFrames > 1) {
      const sheet = await createImageBitmap(file);
      checkPixels(sheet.width * sheet.height);
      const count = Math.min(sheetFrames, MAX_FRAMES);
      const w = Math.floor(sheet.width / sheetFrames);
      const frames = Array.from({ length: count }, (_, i) => {
        const c = canvasOf(w, sheet.height);
        c.getContext('2d').drawImage(sheet, i * w, 0, w, sheet.height, 0, 0, w, sheet.height);
        return c;
      });
      return { frames, fps: 12 };
    }
    const decoder = new ImageDecoder({ data: await file.arrayBuffer(), type: file.type });
    await decoder.tracks.ready;
    await decoder.completed;
    const count = Math.min(decoder.tracks.selectedTrack.frameCount, MAX_FRAMES);
    const frames = [];
    let micros = 0;
    for (let i = 0; i < count; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      checkPixels(image.displayWidth * image.displayHeight * count);
      const c = canvasOf(image.displayWidth, image.displayHeight);
      c.getContext('2d').drawImage(image, 0, 0);
      micros += image.duration || 0;
      image.close();
      frames.push(c);
    }
    decoder.close();
    return { frames, fps: micros ? Math.min(30, Math.max(1, (count * 1e6) / micros)) : 10 };
  }

  /* The box that holds every visible pixel of every frame, so the character sits centred. */
  function bounds(frames) {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -1, -1];
    for (const frame of frames) {
      const { width, height } = frame;
      const data = frame.getContext('2d').getImageData(0, 0, width, height).data;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (data[(y * width + x) * 4 + 3] > 16) {
            x0 = Math.min(x0, x); x1 = Math.max(x1, x);
            y0 = Math.min(y0, y); y1 = Math.max(y1, y);
          }
        }
      }
    }
    if (x1 < 0) throw new Error('That picture is completely transparent.');
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  async function fromFile(file, { name, sheetFrames = 1 }) {
    const { frames, fps } = await decode(file, sheetFrames);
    if (!frames.length || !frames[0].width) throw new Error('No frames found in that file.');
    const box = bounds(frames);
    const height = Math.min(MAX_HEIGHT, box.h);
    const width = Math.max(1, Math.round((box.w * height) / box.h));
    if (width > height * 4) throw new Error('That picture is very wide. For a sprite sheet, enter its frame count.');
    const sheet = canvasOf(width * frames.length, height);
    const ctx = sheet.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    frames.forEach((f, i) => ctx.drawImage(f, box.x, box.y, box.w, box.h, i * width, 0, width, height));
    return {
      id: `import-${Date.now().toString(36)}`,
      name: String(name || file.name.replace(/\.\w+$/, '')).slice(0, 30),
      frames: frames.length, fps: Math.round(fps * 10) / 10, width, height,
      sheet: sheet.toDataURL('image/png'),
    };
  }

  return { fromFile };
})();
