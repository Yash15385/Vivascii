import React, { useEffect, useRef, useState, useCallback } from 'react';
import { THEME_CONFIGS, COLOR_MODES } from '../core/colorThemes';
import { DEFAULT_ASCII_RAMP } from '../core/asciiEngine';
import { ZoomIn, ZoomOut, RotateCcw, Move } from 'lucide-react';

/**
 * AsciiCanvas Component
 * Handles high-performance 60 FPS canvas rendering with:
 * - Center-outward Euclidean distance reveal wave with organic phase jitter
 * - Entrance character cycling during reveal
 * - Continuous ~3% stochastic phosphor shimmer
 * - Interactive Zoom & Pan (Wheel to zoom, drag to pan, double-click to reset)
 * - Sharp text rasterization at high zoom levels
 */
export default function AsciiCanvas({
  gridData,
  cutoutImage = null,
  colorMode = COLOR_MODES.CLASSIC,
  customText = '',
  revealKey = 0,
  onAnimationComplete = null,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // Zoom and Pan state
  const [zoomLevel, setZoomLevel] = useState(100);
  const zoomRef = useRef(1.0);
  const panRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Animation state tracking
  const animStateRef = useRef({
    startTime: performance.now(),
    isRevealing: true,
    revealDuration: 2300, // 2.3 seconds total: ~700ms cutout photo preview -> wave morphs into living ASCII
    lastShimmerTick: 0,
    shimmerMap: new Map(),
  });

  // Reset reveal animation whenever revealKey, gridData or cutoutImage changes
  useEffect(() => {
    animStateRef.current.startTime = performance.now();
    animStateRef.current.isRevealing = true;
    animStateRef.current.shimmerMap.clear();
  }, [revealKey, gridData, cutoutImage]);

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    const next = Math.min(8.0, Math.round((zoomRef.current * 1.25) * 10) / 10);
    zoomRef.current = next;
    setZoomLevel(Math.round(next * 100));
  }, []);

  const handleZoomOut = useCallback(() => {
    const next = Math.max(0.6, Math.round((zoomRef.current * 0.8) * 10) / 10);
    zoomRef.current = next;
    setZoomLevel(Math.round(next * 100));
  }, []);

  const handleResetZoom = useCallback(() => {
    zoomRef.current = 1.0;
    panRef.current = { x: 0, y: 0 };
    setZoomLevel(100);
  }, []);

  // Mouse Wheel Zoom
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    const next = Math.min(8.0, Math.max(0.6, Math.round((zoomRef.current * factor) * 100) / 100));
    zoomRef.current = next;
    setZoomLevel(Math.round(next * 100));
  }, []);

  // Drag to Pan
  const handleMouseDown = useCallback((e) => {
    if (e.button === 0 || e.button === 1) {
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: e.clientX - panRef.current.x,
        y: e.clientY - panRef.current.y,
      };
    }
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (isDraggingRef.current) {
      panRef.current = {
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      };
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  // Attach wheel listener with passive: false to allow e.preventDefault()
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, [handleWheel]);

  // Main 60 FPS render & animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gridData) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    let animationFrameId;

    const ramp = DEFAULT_ASCII_RAMP;
    const rampLen = ramp.length;
    const theme = THEME_CONFIGS[colorMode] || THEME_CONFIGS[COLOR_MODES.CLASSIC];
    const isCustomTextActive = Boolean(customText && customText.trim().length > 0);

    const render = (now) => {
      const state = animStateRef.current;
      const { cols, rows, cells } = gridData;

      // Responsive container sizing & DPR scaling
      const container = containerRef.current;
      const displayWidth = container ? container.clientWidth : window.innerWidth;
      const displayHeight = container ? container.clientHeight : window.innerHeight;

      // Fit aspect ratio cleanly within container
      const gridAspect = cols / (rows / 0.55);
      let renderWidth = displayWidth;
      let renderHeight = displayWidth / gridAspect;

      if (renderHeight > displayHeight) {
        renderHeight = displayHeight;
        renderWidth = displayHeight * gridAspect;
      }

      // Crisp scaling for High-DPI & Zoom clarity
      const baseDpr = window.devicePixelRatio || 1;
      const zoomScale = zoomRef.current;
      const dpr = Math.min(baseDpr * Math.min(2.5, Math.max(1, zoomScale)), 4.0);

      const targetCanvasWidth = Math.round(renderWidth * dpr);
      const targetCanvasHeight = Math.round(renderHeight * dpr);

      if (canvas.width !== targetCanvasWidth || canvas.height !== targetCanvasHeight) {
        canvas.width = targetCanvasWidth;
        canvas.height = targetCanvasHeight;
        canvas.style.width = `${renderWidth}px`;
        canvas.style.height = `${renderHeight}px`;
      }

      // Cell dimensions on base coordinate space
      const cellW = targetCanvasWidth / cols;
      const cellH = targetCanvasHeight / rows;
      const fontSize = Math.max(8, Math.round(cellH * 1.05));

      // Clear full canvas with theme background
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, targetCanvasWidth, targetCanvasHeight);

      // Save context state for zoom and pan transform
      ctx.save();
      const cx = targetCanvasWidth / 2;
      const cy = targetCanvasHeight / 2;
      ctx.translate(cx + panRef.current.x * dpr, cy + panRef.current.y * dpr);
      ctx.scale(zoomScale, zoomScale);
      ctx.translate(-cx, -cy);

      // Monospace typography styling
      ctx.font = `600 ${fontSize}px 'JetBrains Mono', 'Fira Code', 'Courier New', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // 1. Calculate Reveal Wave Progress (Phase 1: Cutout Photo, Phase 2: Morph to ASCII)
      let revealProgress = 1.0;
      const photoHoldTime = cutoutImage ? 700 : 0; // Show cutout photo first for 700ms

      if (state.isRevealing) {
        const elapsed = now - state.startTime;
        if (elapsed < photoHoldTime) {
          revealProgress = 0.0;
        } else {
          const waveElapsed = elapsed - photoHoldTime;
          const rawProgress = Math.min(1.0, waveElapsed / (state.revealDuration - photoHoldTime));
          revealProgress = 1.0 - Math.pow(1.0 - rawProgress, 3);

          if (rawProgress >= 1.0) {
            state.isRevealing = false;
            if (onAnimationComplete) onAnimationComplete();
          }
        }
      }

      // Draw cutout photo during reveal phase before/during ASCII wave
      if (state.isRevealing && cutoutImage) {
        const photoAlpha = revealProgress === 0.0 ? 1.0 : Math.max(0, 1.0 - revealProgress * 1.35);
        if (photoAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = photoAlpha;
          ctx.drawImage(cutoutImage, 0, 0, targetCanvasWidth, targetCanvasHeight);
          ctx.restore();
        }
      }

      // 2. Continuous Shimmer Update (~20 ticks per second)
      if (now - state.lastShimmerTick > 45) {
        state.lastShimmerTick = now;

        for (const [idx, item] of state.shimmerMap.entries()) {
          if (now > item.expires) {
            state.shimmerMap.delete(idx);
          }
        }

        const total = cells.length;
        const shimmerCount = Math.floor(total * 0.035);

        for (let i = 0; i < shimmerCount; i++) {
          const randIdx = Math.floor(Math.random() * total);
          const cell = cells[randIdx];

          if (cell && cell.isVisible) {
            const duration = 120 + Math.random() * 200;
            const offset = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 32);

            let shimmerChar = cell.asciiChar;
            if (!isCustomTextActive) {
              const delta = Math.random() > 0.5 ? 1 : -1;
              const newRampIdx = Math.min(rampLen - 1, Math.max(0, cell.rampIndex + delta));
              shimmerChar = ramp[newRampIdx];
            }

            state.shimmerMap.set(randIdx, {
              offset,
              char: shimmerChar,
              expires: now + duration,
            });
          }
        }
      }

      // 3. Batch Glyph Rendering
      const totalCells = cells.length;
      const waveSpread = 0.12;

      for (let i = 0; i < totalCells; i++) {
        const cell = cells[i];
        if (!cell.isVisible) continue;

        if (state.isRevealing) {
          const cellThreshold = cell.distFromCenter * 0.85 + cell.randOffset * 0.15;
          if (cellThreshold > revealProgress * 1.04) {
            continue;
          }

          if (Math.abs(cellThreshold - revealProgress) < waveSpread && Math.random() > 0.3) {
            const entranceChar = ramp[Math.floor(Math.random() * rampLen)];
            const cxPos = (cell.x + 0.5) * cellW;
            const cyPos = (cell.y + 0.5) * cellH;
            ctx.fillStyle = theme.getColor(cell.r, cell.g, cell.b, Math.min(255, cell.lum + 50), 30);
            ctx.fillText(entranceChar, cxPos, cyPos);
            continue;
          }
        }

        const shimmer = state.shimmerMap.get(i);
        const shimmerOffset = shimmer ? shimmer.offset : 0;

        let charToRender;
        if (isCustomTextActive) {
          charToRender = cell.customChar || ' ';
        } else if (shimmer && shimmer.char) {
          charToRender = shimmer.char;
        } else {
          charToRender = cell.asciiChar;
        }

        if (charToRender === ' ') continue;

        const posX = (cell.x + 0.5) * cellW;
        const posY = (cell.y + 0.5) * cellH;

        ctx.fillStyle = theme.getColor(cell.r, cell.g, cell.b, cell.lum, shimmerOffset);
        ctx.fillText(charToRender, posX, posY);
      }

      // Restore transform
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [gridData, cutoutImage, colorMode, customText, onAnimationComplete]);

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onDoubleClick={handleResetZoom}
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-black select-none ${zoomLevel > 100 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
    >
      <canvas
        ref={canvasRef}
        className="block shadow-2xl transition-opacity duration-300"
      />

      {/* Floating On-Screen Zoom Controls */}
      <div className="absolute top-4 right-5 z-30 flex items-center gap-1.5 px-2.5 py-1.5 bg-zinc-950/80 border border-zinc-800/90 rounded-xl shadow-xl backdrop-blur-md text-xs text-zinc-300">
        <button
          onClick={handleZoomOut}
          className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-100 transition-colors"
          title="Zoom Out (Scroll Down)"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleResetZoom}
          className="px-1.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-200 hover:text-emerald-400 transition-colors"
          title="Reset Zoom to 100% (Double-click canvas)"
        >
          {zoomLevel}%
        </button>

        <button
          onClick={handleZoomIn}
          className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-100 transition-colors"
          title="Zoom In (Scroll Up)"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>

        {zoomLevel !== 100 && (
          <span className="hidden md:inline-block pl-1.5 ml-1 border-l border-zinc-800 text-[10px] text-zinc-500 font-normal">
            Drag to pan • 2x click to reset
          </span>
        )}
      </div>
    </div>
  );
}
