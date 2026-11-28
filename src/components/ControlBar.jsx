import React, { useRef, useState } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Sliders,
  Palette,
  Type,
  RotateCcw,
  Download,
  FileCode,
  Share2,
  Maximize,
  Minimize,
  Sparkles,
  Scissors,
} from 'lucide-react';
import { COLOR_MODES, THEME_CONFIGS } from '../core/colorThemes';
import { MIN_COLUMNS, MAX_COLUMNS } from '../core/asciiEngine';

const SAMPLES = [
  { id: 'cyber', name: 'Cyber Portrait', path: '/samples/cyber-portrait.jpg' },
  { id: 'ref', name: 'Reference Video Face', path: '/samples/reference-portrait.jpg' },
  { id: 'neon', name: 'Neon Visor', path: '/samples/neon-portrait.jpg' },
];

export default function ControlBar({
  columns,
  onColumnsChange,
  colorMode,
  onColorModeChange,
  customText,
  onCustomTextChange,
  onImageUpload,
  onSelectSample,
  activeSample,
  cutoutEnabled = true,
  onToggleCutout,
  onReplayReveal,
  onDownloadSvg,
  onDownloadPng,
  onDownloadHtml,
  onCopyShareLink,
  isCollapsed,
  onToggleCollapse,
  isFullscreen,
  onToggleFullscreen,
  isIdle = false,
  onGuiMouseEnter,
  onGuiMouseLeave,
  onGuiFocus,
  onGuiBlur,
}) {
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    }
  };

  return (
    <div
      onMouseEnter={onGuiMouseEnter}
      onMouseLeave={onGuiMouseLeave}
      onFocus={onGuiFocus}
      onBlur={onGuiBlur}
      onClick={isCollapsed ? onToggleCollapse : undefined}
      style={{
        transform: isCollapsed
          ? 'translate(-50%, calc(100% - 18px))'
          : isIdle
          ? 'translate(-50%, 24px)'
          : 'translate(-50%, 0px)',
      }}
      className={`fixed bottom-0 left-1/2 z-40 w-[95%] max-w-4xl transition-all duration-500 ease-out ${
        isCollapsed
          ? 'cursor-pointer hover:brightness-125 opacity-100 pointer-events-auto'
          : isIdle
          ? 'opacity-0 pointer-events-none'
          : 'opacity-100 pointer-events-auto'
      }`}
    >
      {/* Main Glassmorphic Dock */}
      <div className="bg-zinc-950/90 border-t border-x border-zinc-800/90 rounded-t-2xl shadow-2xl backdrop-blur-xl px-4 pt-2 pb-4 text-zinc-300">
        {/* Top Interactive Grip Handle */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse();
          }}
          className="group w-full flex flex-col items-center justify-center cursor-pointer select-none py-1.5"
          title={isCollapsed ? 'Click to show controls (Shortcut: H)' : 'Click to minimize controls (Shortcut: H)'}
        >
          <div className="w-12 h-1 rounded-full bg-zinc-600/90 group-hover:bg-emerald-400 group-hover:w-16 transition-all duration-200" />
        </div>

        <div className="flex flex-col gap-3.5">
          {/* Top Row: Presets, Image Upload, and Detail Slider */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/60 pb-3">
            {/* Presets & Upload */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" /> Source:
              </span>

              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => onSelectSample(s.path)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    activeSample === s.path
                      ? 'bg-zinc-800 text-white border border-zinc-600 shadow-sm'
                      : 'bg-zinc-900/60 hover:bg-zinc-800/70 text-zinc-400 hover:text-zinc-200 border border-zinc-800/80'
                  }`}
                >
                  {s.name}
                </button>
              ))}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                  isDragOver
                    ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300'
                    : 'border-dashed border-zinc-700 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white'
                }`}
                title="Upload image or drag & drop"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
              </button>

              {/* Cutout Subject Background Removal Toggle */}
              <button
                onClick={onToggleCutout}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  cutoutEnabled
                    ? 'border-emerald-500 bg-emerald-950/70 text-emerald-300 shadow-sm'
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-500 hover:text-zinc-300'
                }`}
                title="Automatically cut out foreground subject and remove background clutter"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Cutout: {cutoutEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>

            {/* Detail (Columns) Slider */}
            <div className="flex items-center gap-2.5 min-w-[200px] ml-auto">
              <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5" /> Detail:
              </span>
              <input
                type="range"
                min={MIN_COLUMNS}
                max={MAX_COLUMNS}
                value={columns}
                onChange={(e) => onColumnsChange(Number(e.target.value))}
                className="w-28 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <span className="text-xs font-mono font-medium text-zinc-300 w-10 text-right">
                {columns} cols
              </span>
            </div>
          </div>

          {/* Middle Row: Color Modes and Custom Text Input */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Color Mode Segmented Selector */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                <Palette className="w-3.5 h-3.5" /> Style:
              </span>

              {Object.values(COLOR_MODES).map((mode) => {
                const conf = THEME_CONFIGS[mode];
                const isActive = colorMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => onColorModeChange(mode)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                      isActive
                        ? conf.badgeClass + ' shadow-md ring-1 ring-white/10'
                        : 'border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: conf.previewColor }}
                    />
                    <span>{conf.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Text Mode Input */}
            <div className="flex items-center gap-2 flex-1 min-w-[240px] max-w-sm ml-auto">
              <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                <Type className="w-3.5 h-3.5" /> Text:
              </span>
              <div className="relative flex-1">
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => onCustomTextChange(e.target.value)}
                  placeholder="Type phrase (e.g. HAPPY BIRTHDAY)"
                  className="w-full bg-zinc-900/90 border border-zinc-700/80 rounded-lg px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/50"
                  maxLength={40}
                />
                {customText && (
                  <button
                    onClick={() => onCustomTextChange('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
                    title="Clear custom text"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Row: Actions (Replay, Download PNG, Download HTML, Share Link) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/60">
            <div className="flex items-center gap-2">
              <button
                onClick={onReplayReveal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 shadow-sm hover:border-zinc-500 transition-all active:scale-95"
                title="Replay center-outward reveal wave (Shortcut: R or Space)"
              >
                <RotateCcw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Replay Reveal</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.2 bg-zinc-800 border border-zinc-700 rounded text-[10px] text-zinc-400 font-mono">
                  R
                </kbd>
              </button>

              <button
                onClick={onToggleFullscreen}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 transition-colors"
                title="Toggle Fullscreen (Shortcut: F)"
              >
                {isFullscreen ? (
                  <Minimize className="w-3.5 h-3.5" />
                ) : (
                  <Maximize className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onDownloadSvg}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-950/80 hover:bg-emerald-900/90 text-emerald-300 hover:text-emerald-100 border border-emerald-600/80 hover:border-emerald-500 transition-all active:scale-95 shadow-sm"
                title="Download pure vector SVG image (infinite zoom into text/code with zero quality loss)"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download SVG (Vector)</span>
              </button>

              <button
                onClick={onDownloadPng}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 hover:border-zinc-500 transition-all active:scale-95 shadow-sm"
                title="Download Ultra-HD 4K PNG snapshot"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Download PNG (4K)</span>
              </button>

              <button
                onClick={onDownloadHtml}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 hover:border-zinc-500 transition-all active:scale-95 shadow-sm"
                title="Download self-contained offline animated HTML file"
              >
                <FileCode className="w-3.5 h-3.5 text-amber-400" />
                <span>Download Webpage (.html)</span>
              </button>

              <button
                onClick={onCopyShareLink}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-black border border-emerald-400 shadow-md hover:shadow-emerald-500/20 transition-all active:scale-95"
                title="Generate shareable URL and copy to clipboard"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Copy Share Link</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
