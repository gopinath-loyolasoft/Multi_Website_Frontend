import { EditorBlock, EditorBlockType } from '../types/customPageEditor.types';
import { findCatalogEntry } from '../constants/blockCatalog';
import { createBlockId } from './blockTree';
import { sanitizeHtml } from './safeHtml';

const makeBlock = (
  type: EditorBlockType,
  content: Record<string, any> = {},
  children?: EditorBlock[]
): EditorBlock => {
  const fallback = findCatalogEntry(type)?.createDefault();
  const base: EditorBlock =
    fallback ||
    ({
      id: createBlockId(),
      type,
      content: {},
      styles: {},
    } as EditorBlock);
  return {
    ...base,
    id: createBlockId(),
    type,
    content: { ...(base.content || {}), ...content },
    styles: base.styles || {},
    ...(children ? { children } : {}),
  };
};

const listStyleFromElement = (el: Element, ordered: boolean): string => {
  const inline = (el as HTMLElement).style?.listStyleType;
  if (inline) return inline;
  const typeAttr = el.getAttribute('type');
  if (ordered) {
    if (typeAttr === 'a') return 'lower-alpha';
    if (typeAttr === 'A') return 'upper-alpha';
    if (typeAttr === 'i') return 'lower-roman';
    if (typeAttr === 'I') return 'upper-roman';
    return 'decimal';
  }
  if (typeAttr === 'circle') return 'circle';
  if (typeAttr === 'square') return 'square';
  return 'disc';
};

const collectListItems = (listEl: Element, ordered: boolean, level = 0): EditorBlock[] => {
  const items: EditorBlock[] = [];
  Array.from(listEl.children).forEach((child) => {
    if (child.tagName.toLowerCase() !== 'li') return;
    const clone = child.cloneNode(true) as Element;
    const nestedLists: Element[] = [];
    clone.querySelectorAll('ul, ol').forEach((nl) => {
      if (nl.parentElement && nl.parentElement.tagName.toLowerCase() === 'li') {
        if (nl.parentElement === clone) nestedLists.push(nl);
      }
    });
    nestedLists.forEach((nl) => {
      // Only remove first-level nested lists from this clone; deeper ones stay handled recursively
      if (nl.parentElement === clone) clone.removeChild(nl);
    });
    const text = clone.textContent || '';
    items.push(
      makeBlock('LIST_ITEM', {
        text,
        richText: clone.innerHTML,
        level,
      })
    );
    nestedLists.forEach((nl) => {
      const nestedOrdered = nl.tagName.toLowerCase() === 'ol';
      items.push(...collectListItems(nl, nestedOrdered, level + 1));
    });
  });
  return items;
};

export const classicHtmlToBlocks = (rawHtml: string): EditorBlock[] => {
  const html = sanitizeHtml(rawHtml || '');
  if (!html.trim()) return [];
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const blocks: EditorBlock[] = [];

  Array.from(doc.body.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.textContent || '';
      if (txt.trim()) blocks.push(makeBlock('PARAGRAPH', { text: txt, richText: '' }));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as Element;
    const tag = el.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tag)) {
      blocks.push(
        makeBlock('HEADING', {
          level: Number(tag[1]),
          text: el.textContent || '',
          richText: el.innerHTML,
        })
      );
      return;
    }

    if (tag === 'p') {
      blocks.push(
        makeBlock('PARAGRAPH', {
          text: el.textContent || '',
          richText: el.innerHTML,
        })
      );
      return;
    }

    if (tag === 'pre') {
      const text = el.textContent || '';
      blocks.push(
        makeBlock('CODE', {
          code: text,
          text,
          richText: el.innerHTML,
        })
      );
      return;
    }

    if (tag === 'blockquote') {
      blocks.push(
        makeBlock('QUOTE', {
          text: el.textContent || '',
          richText: el.innerHTML,
        })
      );
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      const ordered = tag === 'ol';
      const startAttr = Number(el.getAttribute('start'));
      blocks.push(
        makeBlock(
          'LIST',
          {
            ordered,
            listStyleType: listStyleFromElement(el, ordered),
            start: Number.isFinite(startAttr) && startAttr > 0 ? startAttr : 1,
            reversed: el.hasAttribute('reversed'),
          },
          collectListItems(el, ordered)
        )
      );
      return;
    }

    if (tag === 'details') {
      const summaryEl = Array.from(el.children).find((ch) => ch.tagName.toLowerCase() === 'summary');
      const summary = summaryEl?.textContent || 'Details';
      const clone = el.cloneNode(true) as Element;
      const summaryClone = Array.from(clone.children).find(
        (ch) => ch.tagName.toLowerCase() === 'summary'
      );
      if (summaryClone) clone.removeChild(summaryClone);
      const innerBlocks = classicHtmlToBlocks(clone.innerHTML);
      blocks.push(
        makeBlock(
          'DETAILS',
          {
            summary,
            openByDefault: el.hasAttribute('open'),
            name: el.getAttribute('name') || '',
          },
          innerBlocks.length > 0 ? innerBlocks : [makeBlock('PARAGRAPH', { text: '', richText: '' })]
        )
      );
      return;
    }

    if (tag === 'hr') {
      blocks.push(makeBlock('SEPARATOR'));
      return;
    }

    if (tag === 'button' || (tag === 'a' && /\bbtn\b|\bbutton\b/i.test(el.className || ''))) {
      blocks.push(
        makeBlock('BUTTON', {
          text: (el.textContent || 'Button').trim(),
          url: el.getAttribute('href') || '#',
        })
      );
      return;
    }

    if (tag === 'table') {
      const ths = Array.from(el.querySelectorAll('thead th, tr:first-child th')).map((th) =>
        (th.textContent || '').trim()
      );
      const bodyRows = Array.from(el.querySelectorAll('tbody tr, tr'))
        .filter((tr) => tr.querySelectorAll('td').length > 0)
        .map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => (td.textContent || '').trim()));
      const colCount = Math.max(ths.length, bodyRows[0]?.length || 2);
      const headers =
        ths.length > 0 ? ths : Array.from({ length: colCount }, (_, i) => `Column ${i + 1}`);
      blocks.push(
        makeBlock('TABLE', {
          headers,
          rows: bodyRows.length > 0 ? bodyRows : [headers.map(() => '—')],
          striped: true,
        })
      );
      return;
    }

    if (tag === 'section' || tag === 'div' || tag === 'article' || tag === 'header') {
      const childEls = Array.from(el.children);
      const styleAttr = (el.getAttribute('style') || '').toLowerCase();
      const cls = (el.className || '').toLowerCase();
      const isMultiCol =
        childEls.length >= 2 &&
        childEls.length <= 4 &&
        (/\bgrid\b|\bflex\b|\brow\b|\bcolumns?\b/.test(cls) ||
          /display\s*:\s*(grid|flex)/.test(styleAttr));

      if (isMultiCol) {
        const colBlocks = childEls.map((colEl) => {
          const inner = classicHtmlToBlocks(colEl.innerHTML);
          return makeBlock(
            'COLUMN',
            {},
            inner.length > 0
              ? inner
              : [makeBlock('PARAGRAPH', { text: (colEl.textContent || '').trim() })]
          );
        });
        const equal = Number((100 / colBlocks.length).toFixed(1));
        blocks.push(
          makeBlock(
            'COLUMNS',
            { columnWidths: colBlocks.map(() => equal), stackOnMobile: true },
            colBlocks
          )
        );
        return;
      }

      const inner = classicHtmlToBlocks(el.innerHTML);
      if (inner.length > 1 || /background|border/.test(styleAttr) || tag === 'section') {
        if (inner.length > 0) {
          blocks.push(makeBlock('GROUP', {}, inner));
          return;
        }
      } else if (inner.length === 1) {
        blocks.push(inner[0]);
        return;
      }
    }

    const fallbackText = el.textContent || '';
    if (fallbackText.trim()) {
      blocks.push(
        makeBlock('PARAGRAPH', {
          text: fallbackText,
          richText: el.innerHTML,
        })
      );
    }
  });

  return blocks;
};
