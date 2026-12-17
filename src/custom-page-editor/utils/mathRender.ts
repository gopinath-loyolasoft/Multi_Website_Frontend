import katex from 'katex';
import { sanitizeHtml } from './safeHtml';

const escapeHtml = (raw: string): string =>
  raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const renderMathToString = (
  expression: string,
  format: 'latex' | 'mathml' = 'latex',
  displayMode = true
): string => {
  const raw = String(expression || '').trim();
  if (!raw) return '';
  if (format === 'mathml') {
    const markup = raw.startsWith('<math') ? raw : `<math>${raw}</math>`;
    return sanitizeHtml(markup);
  }
  try {
    return katex.renderToString(raw, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      errorColor: '#dc2626',
      output: 'htmlAndMathml',
    });
  } catch {
    return `<code>${escapeHtml(raw)}</code>`;
  }
};
