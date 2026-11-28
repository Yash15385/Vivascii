/**
 * Smart Client-Side Background Cutout Engine for Vivascii.
 * 
 * Automatically isolates the foreground subject (portrait/person/object) from the background
 * by analyzing boundary color clusters, corner luminances, and center saliency.
 * Produces a clean cutout image with transparent/black background so the ASCII portrait
 * contains zero background clutter.
 */

/**
 * Checks if an image already has transparency (PNG/WebP with alpha channel).
 */
export function hasExistingTransparency(ctx, width, height) {
  const data = ctx.getImageData(0, 0, width, height).data;
  let transparentPixels = 0;
  for (let i = 3; i < data.length; i += 16) {
    if (data[i] < 200) {
      transparentPixels++;
    }
  }
  return transparentPixels > (data.length / 16) * 0.02; // More than 2% transparent
}

/**
 * Creates a cutout of the image by removing background clutter.
 * 
 * @param {HTMLImageElement|HTMLCanvasElement} sourceImage - The source image
 * @param {object} options
 * @param {boolean} [options.enabled=true] - Whether cutout is active
 * @param {number} [options.sensitivity=38] - Cutout threshold (15 to 80)
 * @returns {HTMLCanvasElement} A canvas containing the cut-out image
 */
export function createSubjectCutout(sourceImage, { enabled = true, sensitivity = 38 } = {}) {
  const width = sourceImage.naturalWidth || sourceImage.width;
  const height = sourceImage.naturalHeight || sourceImage.height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  // Draw original image
  ctx.drawImage(sourceImage, 0, 0, width, height);

  // If disabled, return original image canvas
  if (!enabled) {
    return canvas;
  }

  // If the image already has transparency, respect it directly
  if (hasExistingTransparency(ctx, width, height)) {
    return canvas;
  }

  // Intelligent Background Estimation & Removal
  const imgDataObj = ctx.getImageData(0, 0, width, height);
  const data = imgDataObj.data;

  // 1. Sample background pixels from borders and corners
  const sampleSizeX = Math.max(4, Math.floor(width * 0.08));
  const sampleSizeY = Math.max(4, Math.floor(height * 0.08));
  const bgSamples = [];

  // Top edge (across the entire top)
  for (let y = 0; y < sampleSizeY; y += 2) {
    for (let x = 0; x < width; x += 4) {
      const idx = (y * width + x) * 4;
      bgSamples.push([data[idx], data[idx + 1], data[idx + 2]]);
    }
  }

  // Left and Right top corners
  for (let y = sampleSizeY; y < height * 0.5; y += 4) {
    for (let x = 0; x < sampleSizeX; x += 3) {
      const idxLeft = (y * width + x) * 4;
      bgSamples.push([data[idxLeft], data[idxLeft + 1], data[idxLeft + 2]]);
      const idxRight = (y * width + (width - 1 - x)) * 4;
      bgSamples.push([data[idxRight], data[idxRight + 1], data[idxRight + 2]]);
    }
  }

  // Cluster background samples into 3 representative palette centroids
  const centroids = getKMeansCentroids(bgSamples, 3);

  // Center prior coordinates (portraits are centered around x=0.5, y=0.45)
  const cx = width * 0.5;
  const cy = height * 0.45;
  const maxR = Math.hypot(cx, cy);

  const threshold = Math.max(15, sensitivity);
  const featherRange = 18;

  // 2. Evaluate foreground mask for each pixel
  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Minimum Euclidean color distance to background centroids
      let minDist = 999;
      for (let c = 0; c < centroids.length; c++) {
        const bg = centroids[c];
        const dist = Math.hypot(r - bg[0], g - bg[1], b - bg[2]);
        if (dist < minDist) {
          minDist = dist;
        }
      }

      // Center prior: pixels in center of screen get foreground boost
      const distFromCenter = Math.hypot(x - cx, dy) / maxR;
      const centerFactor = Math.max(0.4, 1.35 - distFromCenter * 0.95);
      const effectiveDist = minDist * centerFactor;

      // Compute smooth alpha feathering
      if (effectiveDist < threshold) {
        // Completely background
        data[idx + 3] = 0;
      } else if (effectiveDist < threshold + featherRange) {
        // Smooth transition edge
        const t = (effectiveDist - threshold) / featherRange;
        data[idx + 3] = Math.round(t * 255);
      }
      // Else fully foreground (alpha remains 255)
    }
  }

  ctx.putImageData(imgDataObj, 0, 0);
  return canvas;
}

/**
 * Fast K-means clustering helper for background color palette.
 */
function getKMeansCentroids(samples, k = 3) {
  if (samples.length === 0) return [[20, 20, 20]];
  if (samples.length <= k) return samples;

  // Pick initial distinct centroids
  const step = Math.floor(samples.length / k);
  const centroids = [];
  for (let i = 0; i < k; i++) {
    centroids.push([...samples[i * step]]);
  }

  // Run 3 quick iterations
  for (let iter = 0; iter < 3; iter++) {
    const sums = Array.from({ length: k }, () => [0, 0, 0, 0]);

    for (let i = 0; i < samples.length; i += 3) {
      const p = samples[i];
      let bestK = 0;
      let bestD = 999999;
      for (let j = 0; j < k; j++) {
        const c = centroids[j];
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bestD) {
          bestD = d;
          bestK = j;
        }
      }
      sums[bestK][0] += p[0];
      sums[bestK][1] += p[1];
      sums[bestK][2] += p[2];
      sums[bestK][3] += 1;
    }

    for (let j = 0; j < k; j++) {
      if (sums[j][3] > 0) {
        centroids[j][0] = Math.round(sums[j][0] / sums[j][3]);
        centroids[j][1] = Math.round(sums[j][1] / sums[j][3]);
        centroids[j][2] = Math.round(sums[j][2] / sums[j][3]);
      }
    }
  }

  return centroids;
}
