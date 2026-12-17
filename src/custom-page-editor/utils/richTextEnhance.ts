import { EditorBlock } from '../types/customPageEditor.types';
import { sanitizeHtml } from './safeHtml';
import { renderMathToString } from './mathRender';

export interface FootnoteRef {
  id: string;
  text: string;
}

const scanFootnoteRefsInHtml = (html: string, out: FootnoteRef[], seen: Set<string>) => {
  if (!html || !html.includes('data-footnote-id')) return;
  try {
    const doc = new DOMParser().parseFromString(sanitizeHtml(html), 'text/html');
    doc.querySelectorAll('.cpe-footnote-ref, [data-footnote-id]').forEach((el) => {
      const id =
        el.getAttribute('data-footnote-id') ||
        `fn-${out.length + 1}-${Math.random().toString(36).slice(2, 7)}`;
      if (seen.has(id)) return;
      seen.add(id);
      out.push({
        id,
        text: el.getAttribute('data-footnote-text') || '',
      });
    });
  } catch {
    // Ignore malformed HTML
  }
};

export const extractFootnoteRefs = (blocks: EditorBlock[]): FootnoteRef[] => {
  const out: FootnoteRef[] = [];
  const seen = new Set<string>();
  const walk = (list: EditorBlock[]) => {
    for (const block of list) {
      if (block.type === 'FOOTNOTES') {
        // Footnotes block itself does not hold inline references
      } else {
        const c = block.content || {};
        for (const key of ['richText', 'html', 'text']) {
          const val = c[key];
          if (typeof val === 'string' && val.includes('data-footnote-id')) {
            scanFootnoteRefsInHtml(val, out, seen);
          }
        }
      }
      if (block.children?.length) walk(block.children);
      if (block.resolvedBlocks?.length) walk(block.resolvedBlocks);
    }
  };
  walk(blocks);
  return out;
};

export const enhanceRichTextHtml = (
  rawHtml: string | undefined,
  options?: { footnoteNumbers?: Map<string, number> }
): string => {
  const clean = sanitizeHtml(rawHtml || '');
  if (!clean) return '';
  if (!clean.includes('cpe-math-inline') && !clean.includes('data-footnote-id')) {
    return clean;
  }

  try {
    const doc = new DOMParser().parseFromString(clean, 'text/html');

    doc.querySelectorAll('.cpe-math-inline').forEach((el) => {
      const format = (el.getAttribute('data-math-format') || 'latex') === 'mathml' ? 'mathml' : 'latex';
      const expr = el.getAttribute('data-math-expr') || el.textContent || '';
      const rendered = renderMathToString(expr, format, false);
      if (rendered) {
        el.innerHTML = rendered;
        el.setAttribute('contenteditable', 'false');
      }
    });

    const numbers = options?.footnoteNumbers;
    if (numbers) {
      doc.querySelectorAll('.cpe-footnote-ref, [data-footnote-id]').forEach((el) => {
        const id = el.getAttribute('data-footnote-id') || '';
        const num = numbers.get(id) || 1;
        el.setAttribute('data-footnote-number', String(num));
        const anchor = doc.createElement('a');
        anchor.setAttribute('href', `#fn-${encodeURIComponent(id)}`);
        anchor.setAttribute('id', `fnref-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`);
        anchor.className = 'cpe-footnote-link underline font-bold';
        anchor.textContent = String(num);
        el.replaceChildren(anchor);
      });
    }

    return doc.body.innerHTML;
  } catch {
    return clean;
  }
};
