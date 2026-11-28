/**
 * Core ASCII sampling and grid generation engine for Vivascii.
 * 
 * Pipeline:
 * 1. Offscreen canvas pixel sampling with aspect ratio compensation (~0.55).
 * 2. Perceived luminance extraction (ITU-R BT.601: 0.299R + 0.587G + 0.114B).
 * 3. Euclidean distance map and randomized phase offset precomputation for reveal wave.
 * 4. Dual mapping: Standard ASCII density ramp or sequential Custom Text repeating.
 */

export const DEFAULT_ASCII_RAMP = ' .:-=+*#%@';
export const MONOSPACE_ASPECT_RATIO = 0.55; // Monospace font width/height ratio
export const DEFAULT_COLUMNS = 110;
export const MIN_COLUMNS = 60;
export const MAX_COLUMNS = 160;
export const LUM_VISIBILITY_THRESHOLD = 20; // Cells darker than this are treated as clean space

/**
 * Loads an image from a URL, Blob, or File into an HTMLImageElement.
 */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error('Failed to load image: ' + err));
    img.src = src;
  });
}

/**
 * Samples an image onto an offscreen canvas and constructs gridData.
 * 
 * @param {HTMLImageElement|HTMLCanvasElement} image - Source image.
 * @param {number} cols - Number of character columns.
 * @param {string} [customText=''] - Optional custom phrase for Custom Text Mode.
 * @param {string} [ramp=DEFAULT_ASCII_RAMP] - Character density ramp.
 * @returns {object} Full gridData with precomputed distance maps.
 */
export function sampleImageToGrid(image, cols = DEFAULT_COLUMNS, customText = '', ramp = DEFAULT_ASCII_RAMP) {
  const imgWidth = image.naturalWidth || image.width;
  const imgHeight = image.naturalHeight || image.height;

  if (!imgWidth || !imgHeight) {
    throw new Error('Invalid image dimensions');
  }

  // Adjust row height to compensate for monospace character height (~0.55 aspect ratio)
  const rows = Math.max(10, Math.round((cols * imgHeight / imgWidth) * MONOSPACE_ASPECT_RATIO));

  // Hidden offscreen canvas for sampling
  const offCanvas = document.createElement('canvas');
  offCanvas.width = cols;
  offCanvas.height = rows;
  const ctx = offCanvas.getContext('2d', { willReadFrequently: true });

  // Fill background black for transparent PNGs
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, cols, rows);
  ctx.drawImage(image, 0, 0, cols, rows);

  const imgData = ctx.getImageData(0, 0, cols, rows).data;

  // Grid center for Euclidean distance wave reveal
  const cx = cols / 2;
  const cy = rows / 2;
  const maxDist = Math.hypot(cx, cy);

  const totalCells = cols * rows;
  const cells = new Array(totalCells);

  // Normalize custom text (strip extra whitespace, uppercase if desired or preserve)
  const trimmedCustomText = (customText || '').trim();
  const hasCustomText = trimmedCustomText.length > 0;
  let customCharCounter = 0;

  const rampLength = ramp.length;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = imgData[idx];
      const g = imgData[idx + 1];
      const b = imgData[idx + 2];
      const a = imgData[idx + 3];

      // Perceived luminance (0-255)
      let lum = (a < 20) ? 0 : Math.round(0.299 * r + 0.587 * g + 0.114 * b);

      // Normalized Euclidean distance from center [0, 1]
      const distFromCenter = Math.hypot(x - cx, y - cy) / maxDist;

      // Random phase offset [0, 1] for organic wave boundary
      const randOffset = Math.random();

      // Determine standard ASCII character index
      const rampIndex = Math.min(rampLength - 1, Math.floor((lum / 256) * rampLength));
      const asciiChar = ramp[rampIndex];

      // Custom text mode logic: repeat sequentially across visible cells
      let customChar = ' ';
      if (hasCustomText && lum >= LUM_VISIBILITY_THRESHOLD) {
        customChar = trimmedCustomText[customCharCounter % trimmedCustomText.length];
        customCharCounter++;
      }

      cells[y * cols + x] = {
        x,
        y,
        r,
        g,
        b,
        lum,
        distFromCenter,
        randOffset,
        rampIndex,
        asciiChar,
        customChar,
        isVisible: lum >= LUM_VISIBILITY_THRESHOLD,
      };
    }
  }

  return {
    cols,
    rows,
    imgWidth,
    imgHeight,
    cells,
    hasCustomText,
    customText: trimmedCustomText,
    center: { cx, cy, maxDist },
    totalCells,
  };
}

/**
 * Re-maps custom text onto existing gridData without needing to re-read image pixels.
 */
export function updateGridCustomText(gridData, customText) {
  const trimmed = (customText || '').trim();
  const hasCustomText = trimmed.length > 0;
  let counter = 0;

  const { cells } = gridData;
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (hasCustomText && cell.lum >= LUM_VISIBILITY_THRESHOLD) {
      cell.customChar = trimmed[counter % trimmed.length];
      counter++;
    } else {
      cell.customChar = ' ';
    }
  }

  gridData.hasCustomText = hasCustomText;
  gridData.customText = trimmed;
  return gridData;
}
