import React, { useEffect, useRef } from 'react';
import { sanitizeHtml, sanitizeSafeUrl } from '../../utils/safeHtml';

export type RichTextFormatCommand =
  | 'bold'
  | 'italic'
  | 'strikethrough'
  | 'code'
  | 'kbd'
  | 'subscript'
  | 'superscript'
  | 'highlight'
  | 'link'
  | 'unlink'
  | 'language'
  | 'math'
  | 'footnote'
  | 'clear';

interface RichTextEditableProps {
  blockId: string;
  tagName?: 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'div' | 'pre';
  multiline?: boolean;
  richText?: string;
  plainText?: string;
  placeholder?: string;
  disabled?: boolean;
  singleLine?: boolean;
  style?: React.CSSProperties;
  className?: string;
  onChange: (nextRichText: string, nextPlainText: string) => void;
  onEnterNext?: () => void;
  onBackspaceEmpty?: () => void;
  onSlashInput?: (query: string | null) => void;
  onTriggerInternalLink?: () => void;
}

const syncElementDom = (el: HTMLElement, richText?: string, plainText?: string) => {
  const cleanHtml = sanitizeHtml(richText || '');
  if (cleanHtml) {
    const doc = new DOMParser().parseFromString(cleanHtml, 'text/html');
    const nodes = Array.from(doc.body.childNodes).map((n) => document.importNode(n, true));
    el.replaceChildren(...nodes);
  } else {
    el.textContent = plainText || '';
  }
};

export const applySelectionRichFormat = (
  command: RichTextFormatCommand,
  options?: {
    url?: string;
    openInNewTab?: boolean;
    rel?: string;
    color?: string;
    backgroundColor?: string;
    lang?: string;
    dir?: 'ltr' | 'rtl';
    mathFormat?: 'latex' | 'mathml';
    mathExpr?: string;
    noteText?: string;
    footnoteId?: string;
  }
): boolean => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  const activeEl = document.activeElement as HTMLElement | null;
  if (!activeEl || !activeEl.isContentEditable) return false;

  if (command === 'math' || command === 'footnote') {
    const range = sel.getRangeAt(0);
    const marker = document.createElement(command === 'math' ? 'span' : 'sup');
    if (command === 'math') {
      const fmt = options?.mathFormat || 'latex';
      marker.className = 'cpe-math-inline';
      marker.setAttribute('data-math-format', fmt);
      marker.setAttribute('data-math-expr', options?.mathExpr || '');
      marker.textContent = options?.mathExpr
        ? fmt === 'mathml'
          ? options.mathExpr
          : `$${options.mathExpr}$`
        : 'Math';
    } else {
      const id =
        options?.footnoteId ||
        `fn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      marker.className = 'cpe-footnote-ref';
      marker.setAttribute('data-footnote-id', id);
      marker.setAttribute('data-footnote-text', options?.noteText || '');
      marker.textContent = '1';
    }
    if (!range.collapsed) {
      const fragment = range.extractContents();
      if (command === 'math') marker.appendChild(fragment);
    }
    range.insertNode(marker);
    sel.removeAllRanges();
    const after = document.createRange();
    after.setStartAfter(marker);
    after.collapse(true);
    sel.addRange(after);
    activeEl.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }

  if (command === 'bold') {
    document.execCommand('bold');
  } else if (command === 'italic') {
    document.execCommand('italic');
  } else if (command === 'strikethrough') {
    document.execCommand('strikeThrough');
  } else if (command === 'subscript') {
    document.execCommand('subscript');
  } else if (command === 'superscript') {
    document.execCommand('superscript');
  } else if (command === 'clear') {
    document.execCommand('removeFormat');
    if (!sel.isCollapsed) {
      const txt = sel.toString();
      document.execCommand('insertText', false, txt);
    }
  } else {
    const range = sel.getRangeAt(0);
    if (range.collapsed) return false;
    let wrapper: HTMLElement;
    if (command === 'code') {
      wrapper = document.createElement('code');
      wrapper.className = 'px-1 py-0.5 rounded bg-slate-100 text-rose-600 font-mono text-[0.9em]';
    } else if (command === 'kbd') {
      wrapper = document.createElement('kbd');
      wrapper.className = 'px-1.5 py-0.5 rounded border border-slate-300 bg-slate-100 font-mono text-[0.85em] shadow-2xs';
    } else if (command === 'highlight') {
      wrapper = document.createElement('mark');
      if (options?.color) wrapper.style.color = options.color;
      wrapper.style.backgroundColor = options?.backgroundColor || '#fef08a';
      wrapper.style.padding = '0 2px';
      wrapper.style.borderRadius = '2px';
    } else if (command === 'language') {
      wrapper = document.createElement('span');
      if (options?.lang) wrapper.setAttribute('lang', options.lang);
      if (options?.dir) wrapper.setAttribute('dir', options.dir);
    } else if (command === 'link') {
      const safeHref = sanitizeSafeUrl(options?.url || '#');
      const anchor = document.createElement('a');
      anchor.href = safeHref || '#';
      anchor.className = 'underline text-blue-600';
      if (options?.openInNewTab) {
        anchor.target = '_blank';
      }
      const relVal = options?.rel?.trim();
      if (relVal) anchor.rel = relVal;
      else if (options?.openInNewTab) anchor.rel = 'noopener noreferrer';
      wrapper = anchor;
    } else if (command === 'unlink') {
      // Unwrap any enclosing anchor in selection
      const range = sel.getRangeAt(0);
      let node: Node | null = range.commonAncestorContainer;
      while (node && node.nodeName !== 'A') node = node.parentNode;
      if (node && node.nodeName === 'A') {
        const parent = node.parentNode;
        if (parent) {
          while (node.firstChild) parent.insertBefore(node.firstChild, node);
          parent.removeChild(node);
          activeEl.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        }
      }
      return false;
    } else {
      return false;
    }

    const fragment = range.extractContents();
    wrapper.appendChild(fragment);
    range.insertNode(wrapper);
    sel.removeAllRanges();
    const after = document.createRange();
    after.selectNodeContents(wrapper);
    sel.addRange(after);
  }

  activeEl.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
};

/**
 * Shared DOMPurify-safe inline contentEditable surface used across Paragraph, Heading, Quote, and Button blocks.
 */
export const RichTextEditable: React.FC<RichTextEditableProps> = ({
  blockId,
  tagName = 'div',
  multiline = false,
  richText,
  plainText,
  placeholder = 'Type text...',
  disabled = false,
  singleLine = false,
  style,
  className = '',
  onChange,
  onEnterNext,
  onBackspaceEmpty,
  onSlashInput,
  onTriggerInternalLink,
}) => {
  const elRef = useRef<HTMLElement | null>(null);
  const lastBlockIdRef = useRef<string>(blockId);
  const lastSyncedHtmlRef = useRef<string>('');

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const isFocused = document.activeElement === el;
    const nextTargetHtml = sanitizeHtml(richText || '');
    if (
      lastBlockIdRef.current !== blockId ||
      (!isFocused && (nextTargetHtml !== lastSyncedHtmlRef.current || (!nextTargetHtml && el.textContent !== (plainText || ''))))
    ) {
      syncElementDom(el, richText, plainText);
      lastBlockIdRef.current = blockId;
      lastSyncedHtmlRef.current = nextTargetHtml;
    }
  }, [blockId, richText, plainText]);

  const emitInput = (el: HTMLElement) => {
    // Strip browser-injected inline style attributes on non-<mark> elements (e.g. from drag-drop or browser quirks)
    el.querySelectorAll('[style]:not(mark)').forEach((node) => node.removeAttribute('style'));
    const serializer = new XMLSerializer();
    const rawHtml = Array.from(el.childNodes)
      .map((n) => (n.nodeType === Node.TEXT_NODE ? n.textContent || '' : serializer.serializeToString(n)))
      .join('');
    const sanitized = sanitizeHtml(rawHtml);
    const cleanText = (multiline ? el.innerText || el.textContent || '' : el.textContent || '').replace(
      /\u00a0/g,
      ' '
    );
    lastSyncedHtmlRef.current = sanitized;

    if (onSlashInput) {
      if (cleanText.startsWith('/') && !cleanText.includes('\n')) {
        onSlashInput(cleanText.slice(1));
      } else {
        onSlashInput(null);
      }
    }
    if (onTriggerInternalLink && cleanText.endsWith('[[')) {
      onTriggerInternalLink();
    }

    onChange(sanitized, cleanText);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    const el = elRef.current;
    const currentText = (el?.textContent || '').trim();

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      applySelectionRichFormat('bold');
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      applySelectionRichFormat('italic');
      return;
    }
    if (e.key === '`' && window.getSelection() && !window.getSelection()!.isCollapsed) {
      e.preventDefault();
      applySelectionRichFormat('code');
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      if (multiline) {
        e.preventDefault();
        document.execCommand('insertLineBreak');
        return;
      }
      if (singleLine || onEnterNext) {
        if (currentText.startsWith('/') && onSlashInput) {
          return;
        }
        e.preventDefault();
        onEnterNext?.();
      }
      return;
    }
    if (e.key === 'Backspace' && currentText.length === 0 && onBackspaceEmpty) {
      e.preventDefault();
      onBackspaceEmpty();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLElement>) => {
    if (disabled) return;
    e.preventDefault();
    const rawText = e.clipboardData?.getData('text/plain') || '';
    const cleanPaste = singleLine || !multiline ? rawText.replace(/\r?\n+/g, ' ') : rawText;
    if (!cleanPaste) return;

    const inserted = document.execCommand('insertText', false, cleanPaste);
    if (!inserted) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        const textNode = document.createTextNode(cleanPaste);
        range.insertNode(textNode);
        range.setStartAfter(textNode);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    if (elRef.current) {
      emitInput(elRef.current);
    }
  };

  const sharedProps = {
    ref: elRef as any,
    contentEditable: !disabled,
    suppressContentEditableWarning: true,
    role: 'textbox',
    'data-placeholder': placeholder,
    'aria-label': placeholder,
    style,
    className: `cpe-rich-editable empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400 empty:before:pointer-events-none outline-none ${className}`,
    onInput: (e: React.FormEvent<HTMLElement>) => emitInput(e.currentTarget),
    onPaste: handlePaste,
    onKeyDown: handleKeyDown,
  };

  switch (tagName) {
    case 'h1':
      return <h1 {...sharedProps} />;
    case 'h2':
      return <h2 {...sharedProps} />;
    case 'h3':
      return <h3 {...sharedProps} />;
    case 'h4':
      return <h4 {...sharedProps} />;
    case 'h5':
      return <h5 {...sharedProps} />;
    case 'h6':
      return <h6 {...sharedProps} />;
    case 'p':
      return <p {...sharedProps} />;
    case 'span':
      return <span {...sharedProps} />;
    case 'pre':
      return <pre {...sharedProps} />;
    default:
      return <div {...sharedProps} />;
  }
};
