import { EditorBlock } from '../types/customPageEditor.types';
import { findDirectoryEntry } from '../constants/blockDirectoryCatalog';
import { sanitizeHtml } from './safeHtml';

export interface BlockValidationIssue {
  kind: 'invalid-content' | 'missing-directory-plugin';
  message: string;
  currentMarkup: string;
  recoveredContent: Record<string, any>;
  recoveredPreviewText: string;
  pluginId?: string;
  pluginName?: string;
}

const stripAllTags = (raw: string): string =>
  sanitizeHtml(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const hasUnexpectedHtmlSyntax = (raw?: string): string | null => {
  if (!raw || typeof raw !== 'string') return null;
  if (/<\s*script\b/i.test(raw) || /javascript\s*:/i.test(raw) || /\bon[a-z]+\s*=/i.test(raw)) {
    return 'Unsafe or disallowed scripting markup detected inside block content.';
  }
  if (/<\s*p\b[^>]*>\s*<\s*p\b/i.test(raw)) {
    return 'Unexpected duplicate <p> opening tags detected in saved block HTML.';
  }
  if (/<\s*style\b/i.test(raw) || /\sstyle\s*=\s*["']/i.test(raw)) {
    return 'Unsupported inline CSS or <style> tag detected in block markup.';
  }
  const openCount = (raw.match(/<(p|div|a|span|strong|em|blockquote)\b[^>]*>/gi) || []).length;
  const closeCount = (raw.match(/<\/(p|div|a|span|strong|em|blockquote)\s*>/gi) || []).length;
  if (openCount > 0 && Math.abs(openCount - closeCount) > 0) {
    return 'Unclosed or mismatched HTML tags detected in block content.';
  }
  return null;
};

export const serializeBlockToFallbackHtml = (block: EditorBlock): string => {
  const c = block.content || {};
  if (typeof c.html === 'string' && c.html.trim()) return c.html;
  if (typeof c.richText === 'string' && c.richText.trim()) return c.richText;
  if (typeof c.text === 'string' && c.text.trim()) {
    if (block.type === 'HEADING') {
      const lvl = Math.min(6, Math.max(1, Number(c.level || 2)));
      return `<h${lvl}>${c.text}</h${lvl}>`;
    }
    return `<p>${c.text}</p>`;
  }
  if (Array.isArray(c.items)) {
    return `<ul>${c.items.map((it: any) => `<li>${typeof it === 'string' ? it : it?.title || ''}</li>`).join('')}</ul>`;
  }
  return `<!-- ${block.metadataName || block.type} block markup -->\n<div>${JSON.stringify(c)}</div>`;
};

/**
 * Proactive WordPress-style block validation checking directory plugin availability and markup integrity.
 */
export const validateEditorBlock = (
  block: EditorBlock,
  installedDirectoryIds?: string[]
): BlockValidationIssue | null => {
  // 1. Check deactivated/uninstalled Block Directory single-block add-on
  if (block.directoryPluginId && installedDirectoryIds && !installedDirectoryIds.includes(block.directoryPluginId)) {
    const dirEntry = findDirectoryEntry(block.directoryPluginId);
    const pluginName = dirEntry?.name || block.metadataName || 'Directory Block';
    return {
      kind: 'missing-directory-plugin',
      pluginId: block.directoryPluginId,
      pluginName,
      message: `Your site doesn't include support for the "${pluginName}" block add-on. Reinstall it or keep existing content as HTML.`,
      currentMarkup: serializeBlockToFallbackHtml(block),
      recoveredContent: block.content || {},
      recoveredPreviewText: stripAllTags(serializeBlockToFallbackHtml(block)) || pluginName,
    };
  }

  // 2. Check invalid / unexpected HTML or script markup inside content blocks
  const c = block.content || {};
  if (block.type === 'CODE' || block.type === 'PREFORMATTED') {
    return null;
  }

  const fieldsToInspect = ['text', 'richText', 'citation', 'summary', 'caption'];
  if (block.type !== 'CUSTOM_HTML' && block.type !== 'CLASSIC') {
    for (const key of fieldsToInspect) {
      const val = c[key];
      const reason = hasUnexpectedHtmlSyntax(val);
      if (reason) {
        const cleanRich = sanitizeHtml(String(val));
        const cleanPlain = stripAllTags(String(val));
        return {
          kind: 'invalid-content',
          message: reason,
          currentMarkup: String(val),
          recoveredContent: {
            ...c,
            [key]: key === 'richText' ? cleanRich : cleanPlain,
            ...(key === 'richText' ? { text: cleanPlain } : { richText: undefined }),
          },
          recoveredPreviewText: cleanPlain || '(Empty text after cleanup)',
        };
      }
    }
  } else {
    const htmlVal = String(c.html || '');
    if (/<\s*script\b/i.test(htmlVal) || /javascript\s*:/i.test(htmlVal) || /\bon[a-z]+\s*=/i.test(htmlVal)) {
      const cleanHtml = sanitizeHtml(htmlVal);
      return {
        kind: 'invalid-content',
        message: 'Executable <script> or inline event handler detected. Strip active scripting before rendering.',
        currentMarkup: htmlVal,
        recoveredContent: { ...c, html: cleanHtml },
        recoveredPreviewText: stripAllTags(cleanHtml) || 'Cleaned HTML Block',
      };
    }
  }

  return null;
};
