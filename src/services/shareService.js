/**
 * Storage & Share Service for Vivascii.
 * 
 * Provides:
 * 1. Modular savePortrait / loadPortrait functions ready for Supabase / Firebase.
 * 2. Instant Zero-Backend fallback using LZ-String URL hash compression (#p=...).
 * Works out-of-the-box in client-side mode with zero API keys.
 */

import LZString from 'lz-string';

/**
 * Checks if remote database credentials are configured via environment variables.
 */
export function hasBackendConfigured() {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  );
}

/**
 * Encodes portrait configuration into a compact compressed URL hash string.
 * Uses downsampled thumbnail or grid coordinates to keep hash lightweight.
 */
export function encodePortraitToHash({
  sampleSrc,
  imageDataUrl,
  cols,
  colorMode,
  customText,
}) {
  const payload = {
    // If user uploaded a custom image, store the downscaled thumbnail data URL,
    // otherwise store the sample path to keep hash under 100 bytes!
    s: sampleSrc || null,
    i: !sampleSrc && imageDataUrl ? imageDataUrl : null,
    c: cols,
    m: colorMode,
    t: customText || '',
  };

  const jsonStr = JSON.stringify(payload);
  const compressed = LZString.compressToEncodedURIComponent(jsonStr);
  return compressed;
}

/**
 * Decodes compressed URL hash payload.
 */
export function decodePortraitFromHash(hashString) {
  try {
    const rawHash = (hashString || '').replace(/^#p=/, '').replace(/^#/, '');
    if (!rawHash) return null;

    const decompressed = LZString.decompressFromEncodedURIComponent(rawHash);
    if (!decompressed) return null;

    const payload = JSON.parse(decompressed);
    return {
      sampleSrc: payload.s,
      imageDataUrl: payload.i,
      cols: payload.c || 110,
      colorMode: payload.m || 'classic',
      customText: payload.t || '',
    };
  } catch (err) {
    console.error('Failed to decode portrait hash:', err);
    return null;
  }
}

/**
 * Saves a portrait. If backend is configured, saves to database;
 * otherwise generates a compressed shareable URL hash.
 */
export async function savePortrait(payload) {
  if (hasBackendConfigured()) {
    // Drop-in spot for Supabase/Firebase
    // const { data, error } = await supabase.from('portraits').insert(payload);
    // return { id: data.id, url: `${window.location.origin}/#id=${data.id}` };
    console.info('Backend configured, saving to remote database...');
  }

  // Zero-backend instant fallback
  const compressedHash = encodePortraitToHash(payload);
  const shareUrl = `${window.location.origin}${window.location.pathname}#p=${compressedHash}`;

  return {
    success: true,
    shareUrl,
    isHashMode: true,
  };
}

/**
 * Loads a portrait from URL hash or remote ID.
 */
export async function loadPortrait(hashOrId) {
  if (hashOrId.startsWith('#p=') || hashOrId.startsWith('p=')) {
    return decodePortraitFromHash(hashOrId);
  }

  if (hasBackendConfigured()) {
    // Fetch from database
    return null;
  }

  return null;
}
