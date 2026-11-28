/**
 * Vector SVG Exporter for Vivascii.
 * 
 * Generates mathematically pure scalable vector graphics (.svg) where every character
 * is an individual vector <text> element. Allows infinite zoom in any browser,
 * vector editor (Illustrator, Inkscape, Figma), or viewer with zero pixelation,
 * letting users inspect the exact characters and code it is built with.
 */

import { THEME_CONFIGS, COLOR_MODES } from './colorThemes';

/**
 * Generates an SVG string representation of the living ASCII portrait.
 */
export function generateSvg({
  gridData,
  colorMode = COLOR_MODES.CLASSIC,
  customText = '',
}) {
  const { cols, rows, cells } = gridData;
  const theme = THEME_CONFIGS[colorMode] || THEME_CONFIGS[COLOR_MODES.CLASSIC];
  const isCustomTextActive = Boolean(customText && customText.trim().length > 0);

  // Character cell geometry
  const cellW = 12;
  const cellH = Math.round(cellW / 0.55); // ~21.8px (0.55 aspect ratio)
  const totalWidth = cols * cellW;
  const totalHeight = rows * cellH;
  const fontSize = Math.round(cellH * 1.05);

  let textNodes = '';

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (!cell.isVisible) continue;

    const charToRender = isCustomTextActive ? cell.customChar : cell.asciiChar;
    if (!charToRender || charToRender === ' ') continue;

    const x = Math.round((cell.x + 0.5) * cellW * 10) / 10;
    const y = Math.round((cell.y + 0.5) * cellH * 10) / 10;
    const color = theme.getColor(cell.r, cell.g, cell.b, cell.lum, 0);

    // Escape XML special characters
    let safeChar = charToRender;
    if (safeChar === '&') safeChar = '&amp;';
    else if (safeChar === '<') safeChar = '&lt;';
    else if (safeChar === '>') safeChar = '&gt;';
    else if (safeChar === '"') safeChar = '&quot;';
    else if (safeChar === "'") safeChar = '&apos;';

    textNodes += `<text x="${x}" y="${y}" fill="${color}">${safeChar}</text>\n`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">
  <defs>
    <style>
      text {
        font-family: 'JetBrains Mono', Consolas, 'Courier New', monospace;
        font-weight: 600;
        font-size: ${fontSize}px;
        text-anchor: middle;
        dominant-baseline: central;
      }
    </style>
  </defs>
  <rect width="100%" height="100%" fill="${theme.bg}"/>
  ${textNodes}
</svg>`;
}

/**
 * Initiates direct browser download of the pure vector SVG image.
 */
export function downloadSvg(options) {
  const svgContent = generateSvg(options);
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vivascii-vector-${Date.now()}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Renders an Ultra-HD supersampled PNG (3000px+ resolution) for crystal clear raster zooming.
 */
export function downloadUltraHdPng({
  gridData,
  colorMode = COLOR_MODES.CLASSIC,
  customText = '',
}) {
  const { cols, rows, cells } = gridData;
  const theme = THEME_CONFIGS[colorMode] || THEME_CONFIGS[COLOR_MODES.CLASSIC];
  const isCustomTextActive = Boolean(customText && customText.trim().length > 0);

  // Render at large 4K equivalent resolution: cellW = 24px, cellH = 43px
  const cellW = 24;
  const cellH = Math.round(cellW / 0.55); // 44px
  const width = cols * cellW;
  const height = rows * cellH;
  const fontSize = Math.round(cellH * 1.05);

  const offCanvas = document.createElement('canvas');
  offCanvas.width = width;
  offCanvas.height = height;
  const ctx = offCanvas.getContext('2d');

  // Fill black background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);

  ctx.font = `600 ${fontSize}px 'JetBrains Mono', Consolas, 'Courier New', monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    if (!cell.isVisible) continue;

    const charToRender = isCustomTextActive ? cell.customChar : cell.asciiChar;
    if (!charToRender || charToRender === ' ') continue;

    const x = (cell.x + 0.5) * cellW;
    const y = (cell.y + 0.5) * cellH;
    ctx.fillStyle = theme.getColor(cell.r, cell.g, cell.b, cell.lum, 0);
    ctx.fillText(charToRender, x, y);
  }

  const dataUrl = offCanvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `vivascii-portrait-4k-${Date.now()}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
