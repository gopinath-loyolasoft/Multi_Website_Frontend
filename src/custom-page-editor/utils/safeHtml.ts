import DOMPurify from 'dompurify';

const SAFE_URL_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

/**
 * Sanitizes untrusted HTML using DOMPurify so rich-text and Custom HTML previews cannot execute scripts.
 */
export const sanitizeHtml = (rawHtml?: string | null): string => {
  if (!rawHtml) return '';
  return DOMPurify.sanitize(rawHtml, {
    USE_PROFILES: { html: true, mathMl: true },
    FORBID_TAGS: ['script', 'object', 'embed', 'applet', 'base', 'meta', 'link', 'style'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur', 'formaction'],
    ADD_ATTR: [
      'data-math-format',
      'data-math-expr',
      'data-footnote-id',
      'data-footnote-text',
      'name',
      'open',
    ],
    ALLOW_UNKNOWN_PROTOCOLS: false,
  });
};

/**
 * Validates href / media URLs against safe protocols and allows single-leading-slash relative paths or # anchors.
 */
export const sanitizeSafeUrl = (rawUrl?: string | null, allowRelative = true): string => {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('#')) return trimmed;
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    return SAFE_URL_PROTOCOLS.includes(parsed.protocol.toLowerCase()) ? trimmed : '#';
  } catch {
    return '#';
  }
};

/**
 * Converts a string into a lowercase URL-safe slug matching backend SlugHelper rules.
 */
export const slugifyText = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Parses a #RRGGBB or #RGB hex color and computes WCAG relative contrast ratio between foreground and background.
 */
export const computeContrastRatio = (fgHex?: string, bgHex?: string): number | null => {
  const parseHex = (hex?: string): [number, number, number] | null => {
    if (!hex) return null;
    const clean = hex.trim().replace('#', '');
    if (clean.length === 3) {
      const r = parseInt(clean[0] + clean[0], 16);
      const g = parseInt(clean[1] + clean[1], 16);
      const b = parseInt(clean[2] + clean[2], 16);
      return [r, g, b];
    }
    if (clean.length === 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
    }
    return null;
  };

  const fg = parseHex(fgHex);
  const bg = parseHex(bgHex);
  if (!fg || !bg) return null;

  const luminance = ([r, g, b]: [number, number, number]) => {
    const [rs, gs, bs] = [r, g, b].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
};
