import React, { useState, useEffect, useRef, useCallback } from 'react';
import AsciiCanvas from './components/AsciiCanvas';
import ControlBar from './components/ControlBar';
import Toast from './components/Toast';
import { COLOR_MODES } from './core/colorThemes';
import {
  loadImage,
  sampleImageToGrid,
  updateGridCustomText,
  DEFAULT_COLUMNS,
} from './core/asciiEngine';
import { downloadStandaloneHtml } from './core/htmlExporter';
import { downloadSvg, downloadUltraHdPng } from './core/svgExporter';
import { createSubjectCutout } from './core/cutoutEngine';
import { savePortrait, loadPortrait } from './services/shareService';
import { Sparkles, Edit3, X } from 'lucide-react';

const DEFAULT_SAMPLE = '/samples/cyber-portrait.jpg';

export default function App() {
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [colorMode, setColorMode] = useState(COLOR_MODES.CLASSIC);
  const [customText, setCustomText] = useState('');
  const [activeSample, setActiveSample] = useState(DEFAULT_SAMPLE);
  const [customImageSrc, setCustomImageSrc] = useState(null);

  // Background Cutout & Image State
  const [cutoutEnabled, setCutoutEnabled] = useState(true);
  const [cutoutCanvas, setCutoutCanvas] = useState(null);

  const [gridData, setGridData] = useState(null);
  const [revealKey, setRevealKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isViewerMode, setIsViewerMode] = useState(false);
  const [toast, setToast] = useState(null);

  // Inactivity auto-fadeout state
  const [isIdle, setIsIdle] = useState(false);
  const isHoveringGuiRef = useRef(false);
  const idleTimerRef = useRef(null);

  const resetIdleTimer = useCallback(() => {
    setIsIdle(false);
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = setTimeout(() => {
      if (!isHoveringGuiRef.current) {
        setIsIdle(true);
      }
    }, 2800); // Fade out after 2.8 seconds of inactivity
  }, []);

  useEffect(() => {
    const handleActivity = () => {
      resetIdleTimer();
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('mousedown', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('touchstart', handleActivity);

    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
    };
  }, [resetIdleTimer]);

  const handleGuiMouseEnter = useCallback(() => {
    isHoveringGuiRef.current = true;
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
  }, []);

  const handleGuiMouseLeave = useCallback(() => {
    isHoveringGuiRef.current = false;
    resetIdleTimer();
  }, [resetIdleTimer]);

  const handleGuiFocus = useCallback(() => {
    isHoveringGuiRef.current = true;
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
  }, []);

  const handleGuiBlur = useCallback(() => {
    isHoveringGuiRef.current = false;
    resetIdleTimer();
  }, [resetIdleTimer]);

  // Cached loaded HTMLImageElement
  const currentImageRef = useRef(null);

  // Show temporary toast notification
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  // Process image sampling onto character grid with automatic background cutout
  const processImage = useCallback(
    async (imgSrc, targetCols, text, isCutout = cutoutEnabled) => {
      try {
        setIsLoading(true);
        const img = await loadImage(imgSrc);
        currentImageRef.current = img;

        // Automatically cut out foreground subject and remove background noise
        const processed = createSubjectCutout(img, { enabled: isCutout });
        setCutoutCanvas(processed);

        const sampledGrid = sampleImageToGrid(processed, targetCols, text);
        setGridData(sampledGrid);
        setRevealKey((k) => k + 1); // Trigger smooth center-outward reveal
      } catch (err) {
        console.error('Image processing failed:', err);
        showToast('Failed to process image', 'error');
      } finally {
        setIsLoading(false);
      }
    },
    [cutoutEnabled, showToast]
  );

  // Toggle Cutout Mode
  const handleToggleCutout = useCallback(() => {
    const next = !cutoutEnabled;
    setCutoutEnabled(next);
    if (currentImageRef.current) {
      const processed = createSubjectCutout(currentImageRef.current, { enabled: next });
      setCutoutCanvas(processed);
      const sampled = sampleImageToGrid(processed, columns, customText);
      setGridData(sampled);
      setRevealKey((k) => k + 1);
      showToast(next ? 'Cutout enabled: Background removed' : 'Cutout disabled: Showing full image');
    }
  }, [cutoutEnabled, columns, customText, showToast]);

  // Initial load: inspect URL hash or load default sample
  useEffect(() => {
    async function init() {
      const hash = window.location.hash;
      if (hash && (hash.startsWith('#p=') || hash.startsWith('p='))) {
        const shared = await loadPortrait(hash);
        if (shared) {
          setIsViewerMode(true);
          setColumns(shared.cols || DEFAULT_COLUMNS);
          setColorMode(shared.colorMode || COLOR_MODES.CLASSIC);
          setCustomText(shared.customText || '');

          const imgSrc = shared.imageDataUrl || shared.sampleSrc || DEFAULT_SAMPLE;
          if (shared.sampleSrc) setActiveSample(shared.sampleSrc);
          if (shared.imageDataUrl) setCustomImageSrc(shared.imageDataUrl);

          await processImage(imgSrc, shared.cols || DEFAULT_COLUMNS, shared.customText || '');
          showToast('Loaded shared living portrait!', 'info');
          return;
        }
      }

      // Default initial load
      await processImage(DEFAULT_SAMPLE, DEFAULT_COLUMNS, '');
    }

    init();
  }, [processImage, showToast]);

  // Handle columns change (debounced re-sampling)
  const handleColumnsChange = useCallback(
    (newCols) => {
      setColumns(newCols);
      const imgSource = cutoutCanvas || currentImageRef.current;
      if (imgSource) {
        const sampledGrid = sampleImageToGrid(imgSource, newCols, customText);
        setGridData(sampledGrid);
      }
    },
    [cutoutCanvas, customText]
  );

  // Handle real-time Custom Text change (instant remapping without re-sampling)
  const handleCustomTextChange = useCallback(
    (newText) => {
      setCustomText(newText);
      if (gridData) {
        const updated = updateGridCustomText({ ...gridData }, newText);
        setGridData(updated);
      }
    },
    [gridData]
  );

  // Handle Sample selection
  const handleSelectSample = useCallback(
    (samplePath) => {
      setActiveSample(samplePath);
      setCustomImageSrc(null);
      processImage(samplePath, columns, customText);
    },
    [columns, customText, processImage]
  );

  // Handle Custom Photo Upload
  const handleImageUpload = useCallback(
    (file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result;
        if (dataUrl) {
          setCustomImageSrc(dataUrl);
          setActiveSample(null);
          processImage(dataUrl, columns, customText);
          showToast('Custom photo loaded successfully!');
        }
      };
      reader.readAsDataURL(file);
    },
    [columns, customText, processImage, showToast]
  );

  // Replay reveal wave
  const handleReplayReveal = useCallback(() => {
    setRevealKey((k) => k + 1);
  }, []);

  // Download Scalable Vector SVG (Infinite zoom into code/characters)
  const handleDownloadSvg = useCallback(() => {
    if (!gridData) return;
    try {
      downloadSvg({
        gridData,
        colorMode,
        customText,
      });
      showToast('Vector SVG downloaded! Infinite zoom enabled.');
    } catch (err) {
      console.error('SVG download failed:', err);
      showToast('Failed to generate SVG', 'error');
    }
  }, [gridData, colorMode, customText, showToast]);

  // Download Ultra-HD 4K PNG snapshot
  const handleDownloadPng = useCallback(() => {
    if (!gridData) return;
    try {
      downloadUltraHdPng({
        gridData,
        colorMode,
        customText,
      });
      showToast('Ultra-HD 4K PNG downloaded!');
    } catch (err) {
      console.error('PNG download failed:', err);
      showToast('Failed to download PNG', 'error');
    }
  }, [gridData, colorMode, customText, showToast]);

  // Download Standalone Offline Webpage (.html)
  const handleDownloadHtml = useCallback(() => {
    if (!gridData) return;
    try {
      downloadStandaloneHtml({
        gridData,
        colorMode,
        customText,
      });
      showToast('Standalone HTML webpage downloaded!');
    } catch (err) {
      console.error('HTML download failed:', err);
      showToast('Failed to generate HTML', 'error');
    }
  }, [gridData, colorMode, customText, showToast]);

  // Copy Shareable Link
  const handleCopyShareLink = useCallback(async () => {
    try {
      // Downscale image if custom upload to keep hash reasonably compact
      let dataUrlToShare = customImageSrc;
      if (customImageSrc && currentImageRef.current) {
        // Create small thumbnail for URL hash payload
        const thumbCanvas = document.createElement('canvas');
        const maxThumbWidth = 320;
        const scale = Math.min(1, maxThumbWidth / currentImageRef.current.width);
        thumbCanvas.width = Math.round(currentImageRef.current.width * scale);
        thumbCanvas.height = Math.round(currentImageRef.current.height * scale);
        const tctx = thumbCanvas.getContext('2d');
        tctx.drawImage(currentImageRef.current, 0, 0, thumbCanvas.width, thumbCanvas.height);
        dataUrlToShare = thumbCanvas.toDataURL('image/jpeg', 0.65);
      }

      const res = await savePortrait({
        sampleSrc: activeSample,
        imageDataUrl: dataUrlToShare,
        cols: columns,
        colorMode,
        customText,
      });

      if (res.shareUrl) {
        await navigator.clipboard.writeText(res.shareUrl);
        showToast('Shareable link copied to clipboard!');
      }
    } catch (err) {
      console.error('Failed to copy share link:', err);
      showToast('Failed to copy link', 'error');
    }
  }, [activeSample, customImageSrc, columns, colorMode, customText, showToast]);

  // Fullscreen toggle
  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => { });
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => { });
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger shortcuts when typing inside an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'r' || e.key === 'R' || e.code === 'Space') {
        e.preventDefault();
        handleReplayReveal();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setIsCollapsed((prev) => !prev);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleReplayReveal, handleToggleFullscreen]);

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden bg-black flex flex-col items-center justify-center font-mono ${isIdle ? 'cursor-none' : 'cursor-default'
        }`}
    >
      {/* Top Header / Brand Badge */}
      <header
        className={`absolute top-4 left-5 z-30 flex items-center gap-2 pointer-events-none select-none transition-opacity duration-700 ${isIdle ? 'opacity-0' : 'opacity-80 hover:opacity-100'
          }`}
      >
        <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl backdrop-blur-md">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <h1 className="text-xs font-bold tracking-widest text-zinc-100 uppercase">
            Vivascii
          </h1>
          <span className="text-[10px] text-zinc-500 font-normal">Living ASCII</span>
        </div>
      </header>

      {/* Shared Viewer Mode Banner */}
      {isViewerMode && (
        <div
          className={`absolute top-4 right-5 z-30 flex items-center gap-2 transition-opacity duration-700 ${isIdle ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
            }`}
        >
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-950/70 border border-emerald-800/80 rounded-xl backdrop-blur-md text-xs text-emerald-300">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Viewing Shared Portrait</span>
            <button
              onClick={() => {
                setIsViewerMode(false);
                setIsCollapsed(false);
              }}
              className="ml-2 flex items-center gap-1 px-2 py-0.5 bg-emerald-800/60 hover:bg-emerald-700/80 text-white rounded text-[11px] transition-colors"
            >
              <Edit3 className="w-3 h-3" />
              <span>Customize</span>
            </button>
          </div>
        </div>
      )}

      {/* Main ASCII Canvas Rendering View */}
      <main className="w-full h-full flex items-center justify-center">
        {gridData ? (
          <AsciiCanvas
            gridData={gridData}
            cutoutImage={cutoutCanvas}
            colorMode={colorMode}
            customText={customText}
            revealKey={revealKey}
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-zinc-500 text-xs">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span>Generating living ASCII portrait...</span>
          </div>
        )}
      </main>

      {/* Floating Dark-Mode Control Dock with Inactivity Auto-Fade */}
      <ControlBar
        columns={columns}
        onColumnsChange={handleColumnsChange}
        colorMode={colorMode}
        onColorModeChange={setColorMode}
        customText={customText}
        onCustomTextChange={handleCustomTextChange}
        onImageUpload={handleImageUpload}
        onSelectSample={handleSelectSample}
        activeSample={activeSample}
        cutoutEnabled={cutoutEnabled}
        onToggleCutout={handleToggleCutout}
        onReplayReveal={handleReplayReveal}
        onDownloadSvg={handleDownloadSvg}
        onDownloadPng={handleDownloadPng}
        onDownloadHtml={handleDownloadHtml}
        onCopyShareLink={handleCopyShareLink}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        isIdle={isIdle}
        onGuiMouseEnter={handleGuiMouseEnter}
        onGuiMouseLeave={handleGuiMouseLeave}
        onGuiFocus={handleGuiFocus}
        onGuiBlur={handleGuiBlur}
      />

      {/* Toast Notification */}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
