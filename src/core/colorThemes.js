/**
 * Color theme definitions and resolver for Vivascii.
 * Supports Classic White, Matrix Green, Amber Retro, and Original Photo Colors.
 */

export const COLOR_MODES = {
  CLASSIC: 'classic',
  MATRIX: 'matrix',
  AMBER: 'amber',
  ORIGINAL: 'original',
};

export const THEME_CONFIGS = {
  [COLOR_MODES.CLASSIC]: {
    id: COLOR_MODES.CLASSIC,
    name: 'Classic White',
    description: 'High-contrast monochrome greyscale on obsidian black',
    bg: '#000000',
    accent: '#ffffff',
    previewColor: '#e4e4e7',
    badgeClass: 'border-zinc-500 text-zinc-200 bg-zinc-900/60',
    getColor: (r, g, b, lum, shimmerOffset = 0) => {
      const v = Math.min(255, Math.max(0, Math.round(lum + shimmerOffset)));
      return `rgb(${v},${v},${v})`;
    },
  },

  [COLOR_MODES.MATRIX]: {
    id: COLOR_MODES.MATRIX,
    name: 'Matrix Green',
    description: 'Cyberpunk phosphor cathode green with highlight bloom',
    bg: '#000000',
    accent: '#22c55e',
    previewColor: '#22c55e',
    badgeClass: 'border-emerald-600 text-emerald-400 bg-emerald-950/60',
    getColor: (r, g, b, lum, shimmerOffset = 0) => {
      const v = Math.min(255, Math.max(0, Math.round(lum + shimmerOffset)));
      if (v > 215) {
        // High bloom
        const rVal = Math.round(v * 0.7);
        return `rgb(${rVal},255,${rVal})`;
      }
      const rVal = Math.round(v * 0.16);
      const bVal = Math.round(v * 0.28);
      return `rgb(${rVal},${v},${bVal})`;
    },
  },

  [COLOR_MODES.AMBER]: {
    id: COLOR_MODES.AMBER,
    name: 'Amber Retro',
    description: 'Warm vintage CRT terminal phosphor glow',
    bg: '#000000',
    accent: '#f59e0b',
    previewColor: '#f59e0b',
    badgeClass: 'border-amber-600 text-amber-400 bg-amber-950/60',
    getColor: (r, g, b, lum, shimmerOffset = 0) => {
      const v = Math.min(255, Math.max(0, Math.round(lum + shimmerOffset)));
      if (v > 220) {
        // High bloom amber
        return `rgb(255,${Math.round(v * 0.88)},${Math.round(v * 0.45)})`;
      }
      const gVal = Math.round(v * 0.65);
      const bVal = Math.round(v * 0.12);
      return `rgb(${v},${gVal},${bVal})`;
    },
  },

  [COLOR_MODES.ORIGINAL]: {
    id: COLOR_MODES.ORIGINAL,
    name: 'Original Colors',
    description: 'Renders each ASCII character using its sampled photo RGB',
    bg: '#000000',
    accent: '#38bdf8',
    previewColor: '#38bdf8',
    badgeClass: 'border-sky-600 text-sky-400 bg-sky-950/60',
    getColor: (r, g, b, lum, shimmerOffset = 0) => {
      if (shimmerOffset === 0) {
        return `rgb(${r},${g},${b})`;
      }
      const factor = 1 + shimmerOffset / 255;
      const sr = Math.min(255, Math.max(0, Math.round(r * factor)));
      const sg = Math.min(255, Math.max(0, Math.round(g * factor)));
      const sb = Math.min(255, Math.max(0, Math.round(b * factor)));
      return `rgb(${sr},${sg},${sb})`;
    },
  },
};
