/**
 * Standalone Offline HTML Webpage Exporter for Vivascii.
 * 
 * Injects gridData, active color theme, custom text, and a tiny self-contained
 * 60 FPS Canvas renderer + reveal wave + shimmer animation engine into a single
 * zero-dependency .html file that runs anywhere completely offline.
 */

import { THEME_CONFIGS, COLOR_MODES } from './colorThemes';
import { DEFAULT_ASCII_RAMP } from './asciiEngine';

export function generateStandaloneHtml({
  gridData,
  colorMode = COLOR_MODES.CLASSIC,
  customText = '',
}) {
  const { cols, rows, cells } = gridData;
  const theme = THEME_CONFIGS[colorMode] || THEME_CONFIGS[COLOR_MODES.CLASSIC];
  const ramp = DEFAULT_ASCII_RAMP;

  // Compact representation of visible cells to keep file size minimal
  // [x, y, r, g, b, lum, dist, rand]
  const compactCells = [];
  for (let i = 0; i < cells.length; i++) {
    const c = cells[i];
    if (c.isVisible) {
      compactCells.push([
        c.x,
        c.y,
        c.r,
        c.g,
        c.b,
        c.lum,
        Math.round(c.distFromCenter * 1000) / 1000,
        Math.round(c.randOffset * 1000) / 1000,
      ]);
    }
  }

  const payload = {
    cols,
    rows,
    colorMode,
    customText: (customText || '').trim(),
    cells: compactCells,
    ramp,
  };

  const jsonPayload = JSON.stringify(payload);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Living ASCII Portrait — Vivascii</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%;
      background: #000000;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'JetBrains Mono', Consolas, 'Courier New', monospace;
      user-select: none;
    }
    #canvas-container {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    canvas {
      display: block;
      box-shadow: 0 0 50px rgba(0,0,0,0.8);
    }
    #badge {
      position: absolute;
      bottom: 16px;
      right: 20px;
      color: rgba(255,255,255,0.4);
      font-size: 11px;
      letter-spacing: 0.1em;
      pointer-events: none;
      text-transform: uppercase;
    }
    #replay-btn {
      position: absolute;
      top: 16px;
      right: 20px;
      background: rgba(255,255,255,0.1);
      border: 1px solid rgba(255,255,255,0.2);
      color: #fff;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 12px;
      cursor: pointer;
      backdrop-filter: blur(8px);
      transition: all 0.2s;
    }
    #replay-btn:hover {
      background: rgba(255,255,255,0.25);
    }
  </style>
</head>
<body>
  <div id="canvas-container">
    <canvas id="c"></canvas>
    <button id="replay-btn" onclick="startReveal()">Replay Wave</button>
    <div id="badge">Vivascii • Living ASCII Portrait</div>
  </div>

  <script>
    const DATA = ${jsonPayload};
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d', { alpha: false });

    const cols = DATA.cols;
    const rows = DATA.rows;
    const colorMode = DATA.colorMode;
    const customText = DATA.customText || '';
    const isCustomText = customText.length > 0;
    const ramp = DATA.ramp;
    const rampLen = ramp.length;

    // Expand compact cells
    let textCounter = 0;
    const cells = DATA.cells.map(c => {
      const lum = c[5];
      let customChar = ' ';
      if (isCustomText) {
        customChar = customText[textCounter % customText.length];
        textCounter++;
      }
      const rampIndex = Math.min(rampLen - 1, Math.floor((lum / 256) * rampLen));
      return {
        x: c[0], y: c[1], r: c[2], g: c[3], b: c[4], lum: lum,
        dist: c[6], rand: c[7],
        asciiChar: ramp[rampIndex],
        customChar: customChar,
        rampIndex: rampIndex
      };
    });

    function getThemeColor(r, g, b, lum, shimmer) {
      const v = Math.min(255, Math.max(0, Math.round(lum + shimmer)));
      if (colorMode === 'matrix') {
        if (v > 215) return 'rgb(' + Math.round(v * 0.7) + ',255,' + Math.round(v * 0.7) + ')';
        return 'rgb(' + Math.round(v * 0.16) + ',' + v + ',' + Math.round(v * 0.28) + ')';
      }
      if (colorMode === 'amber') {
        if (v > 220) return 'rgb(255,' + Math.round(v * 0.88) + ',' + Math.round(v * 0.45) + ')';
        return 'rgb(' + v + ',' + Math.round(v * 0.65) + ',' + Math.round(v * 0.12) + ')';
      }
      if (colorMode === 'original') {
        if (shimmer === 0) return 'rgb(' + r + ',' + g + ',' + b + ')';
        const f = 1 + shimmer / 255;
        return 'rgb(' + Math.min(255, Math.max(0, Math.round(r * f))) + ',' +
                        Math.min(255, Math.max(0, Math.round(g * f))) + ',' +
                        Math.min(255, Math.max(0, Math.round(b * f))) + ')';
      }
      return 'rgb(' + v + ',' + v + ',' + v + ')';
    }

    let startTime = performance.now();
    let isRevealing = true;
    const duration = 1800;
    let lastShimmerTick = 0;
    const shimmerMap = new Map();

    window.startReveal = function() {
      startTime = performance.now();
      isRevealing = true;
      shimmerMap.clear();
    };

    function resize() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const aspect = cols / (rows / 0.55);
      let rw = vw, rh = vw / aspect;
      if (rh > vh) { rh = vh; rw = vh * aspect; }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rw * dpr);
      canvas.height = Math.round(rh * dpr);
      canvas.style.width = rw + 'px';
      canvas.style.height = rh + 'px';
    }
    window.addEventListener('resize', resize);
    resize();

    function render(now) {
      const cw = canvas.width / cols;
      const ch = canvas.height / rows;
      const fontSize = Math.max(8, Math.round(ch * 1.05));

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = '600 ' + fontSize + 'px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      let progress = 1.0;
      if (isRevealing) {
        const raw = Math.min(1.0, (now - startTime) / duration);
        progress = 1.0 - Math.pow(1.0 - raw, 3);
        if (raw >= 1.0) isRevealing = false;
      }

      if (now - lastShimmerTick > 45) {
        lastShimmerTick = now;
        for (const [idx, item] of shimmerMap.entries()) {
          if (now > item.expires) shimmerMap.delete(idx);
        }
        const shimmerCount = Math.floor(cells.length * 0.035);
        for (let i = 0; i < shimmerCount; i++) {
          const randIdx = Math.floor(Math.random() * cells.length);
          const c = cells[randIdx];
          if (c) {
            const offset = (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 30);
            let sChar = c.asciiChar;
            if (!isCustomText) {
              const delta = Math.random() > 0.5 ? 1 : -1;
              const nIdx = Math.min(rampLen - 1, Math.max(0, c.rampIndex + delta));
              sChar = ramp[nIdx];
            }
            shimmerMap.set(randIdx, { offset, char: sChar, expires: now + 160 + Math.random() * 150 });
          }
        }
      }

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (isRevealing) {
          const threshold = c.dist * 0.85 + c.rand * 0.15;
          if (threshold > progress * 1.04) continue;
          if (Math.abs(threshold - progress) < 0.12 && Math.random() > 0.3) {
            ctx.fillStyle = getThemeColor(c.r, c.g, c.b, Math.min(255, c.lum + 50), 30);
            ctx.fillText(ramp[Math.floor(Math.random() * rampLen)], (c.x + 0.5) * cw, (c.y + 0.5) * ch);
            continue;
          }
        }

        const shimmer = shimmerMap.get(i);
        const shimmerOffset = shimmer ? shimmer.offset : 0;
        let charToDraw = isCustomText ? c.customChar : (shimmer ? shimmer.char : c.asciiChar);
        if (charToDraw === ' ') continue;

        ctx.fillStyle = getThemeColor(c.r, c.g, c.b, c.lum, shimmerOffset);
        ctx.fillText(charToDraw, (c.x + 0.5) * cw, (c.y + 0.5) * ch);
      }

      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  </script>
</body>
</html>`;
}

/**
 * Initiates direct browser download of the standalone HTML webpage.
 */
export function downloadStandaloneHtml(options) {
  const htmlContent = generateStandaloneHtml(options);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vivascii-portrait-${Date.now()}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
