import { EditorBlock, EditorBlockType } from '../types/customPageEditor.types';
import { findCatalogEntry } from '../constants/blockCatalog';
import { createBlockId } from './blockTree';
import { serializeBlockToFallbackHtml } from './blockValidation';

export interface TransformOption {
  type: EditorBlockType;
  label: string;
}

const TEXT_GROUP: EditorBlockType[] = [
  'TEXT_BLOCK',
  'PARAGRAPH',
  'HEADING',
  'QUOTE',
  'LIST',
  'PREFORMATTED',
  'CODE',
  'POETRY',
];
const CONTAINER_GROUP: EditorBlockType[] = ['GROUP', 'ROW', 'STACK', 'GRID', 'COLUMNS'];

const LABEL_MAP: Partial<Record<EditorBlockType, string>> = {
  IMAGE: 'Image',
  COVER: 'Cover',
  GALLERY: 'Gallery',
  MEDIA_TEXT: 'Media & Text',
  VIDEO: 'Video',
  AUDIO: 'Audio',
  FILE: 'File',
  ICON: 'Icon',
  PLAYLIST: 'Playlist',
  TEXT_BLOCK: 'Text Block',
  PARAGRAPH: 'Paragraph',
  HEADING: 'Heading',
  QUOTE: 'Quote',
  LIST: 'List',
  PREFORMATTED: 'Preformatted',
  CODE: 'Code',
  POETRY: 'Poetry',
  MATH: 'Math',
  GROUP: 'Group',
  ROW: 'Row',
  STACK: 'Stack',
  GRID: 'Grid',
  COLUMNS: 'Columns',
  ACCORDION: 'Accordion',
  DETAILS: 'Details',
  BUTTONS: 'Buttons',
  SEPARATOR: 'Separator',
  SPACER: 'Spacer',
  PAGE_BREAK: 'Page Break',
  MORE: 'More',
  CUSTOM_HTML: 'Custom HTML',
  EMBED: 'Embed',
  RSS: 'RSS',
  PAGE_LIST: 'Page List',
  SOCIAL_ICONS: 'Social Icons',
  SOCIAL_ICON: 'Social Icon',
  TABS: 'Tabs',
  TAB_PANEL: 'Tab Panel',
  NAVIGATION_OVERLAY_CLOSE: 'Navigation Overlay Close',
  AVATAR: 'Avatar',
  LOGIN_OUT: 'Login/out',
  TIME_TO_READ: 'Time to Read',
  LEGACY_WIDGET: 'Legacy Widget',
  WIDGET_GROUP: 'Widget Group',
  TAG_CLOUD: 'Tag Cloud',
  LATEST_POSTS: 'Latest Posts',
  LATEST_COMMENTS: 'Latest Comments',
};

const EXTRA_TARGETS: Partial<Record<EditorBlockType, EditorBlockType[]>> = {
  ACCORDION: ['COLUMNS', 'DETAILS', 'GROUP'],
  BUTTONS: ['GROUP', 'DETAILS', 'COLUMNS'],
  SEPARATOR: ['SPACER', 'GROUP', 'COLUMNS', 'DETAILS'],
  PAGE_BREAK: ['GROUP', 'COLUMNS'],
  MORE: ['GROUP', 'DETAILS', 'COLUMNS'],
  COLUMNS: ['GROUP', 'ROW', 'GRID', 'COVER', 'DETAILS'],
  GRID: ['GROUP', 'ROW', 'STACK', 'COLUMNS', 'COVER', 'DETAILS'],
  ROW: ['GROUP', 'STACK', 'GRID', 'COLUMNS', 'COVER', 'DETAILS'],
  STACK: ['GROUP', 'ROW', 'GRID', 'COLUMNS', 'DETAILS'],
  GROUP: ['ROW', 'STACK', 'GRID', 'COLUMNS'],
};

export const getAvailableTransformTargets = (block: EditorBlock): TransformOption[] => {
  let candidates: EditorBlockType[];
  if (TEXT_GROUP.includes(block.type)) {
    candidates = [...TEXT_GROUP];
  } else if (CONTAINER_GROUP.includes(block.type)) {
    candidates = [...CONTAINER_GROUP];
  } else if (block.type === 'IMAGE') {
    candidates = ['COVER', 'GALLERY'];
  } else if (block.type === 'COVER') {
    candidates = ['IMAGE', 'VIDEO', 'MEDIA_TEXT'];
  } else if (block.type === 'GALLERY') {
    candidates = ['IMAGE', 'GRID'];
  } else if (block.type === 'VIDEO') {
    candidates = ['COVER', 'MEDIA_TEXT', 'FILE', 'EMBED'];
  } else if (block.type === 'EMBED') {
    candidates = ['PARAGRAPH', 'GROUP', 'COLUMNS', 'DETAILS'];
  } else if (
    block.type === 'RSS' ||
    block.type === 'PAGE_LIST' ||
    block.type === 'SOCIAL_ICONS' ||
    block.type === 'TAG_CLOUD' ||
    block.type === 'LATEST_POSTS' ||
    block.type === 'LATEST_COMMENTS' ||
    block.type === 'SEARCH' ||
    block.type === 'CALENDAR' ||
    block.type === 'CATEGORIES_LIST' ||
    block.type === 'ARCHIVES' ||
    block.type === 'TABLE'
  ) {
    candidates = ['GROUP', 'COLUMNS', 'DETAILS'];
  } else if (block.type === 'MEDIA_TEXT') {
    candidates = ['IMAGE', 'VIDEO', 'COVER'];
  } else if (block.type === 'FILE') {
    candidates = ['IMAGE'];
  } else if (block.type === 'ICON' || block.type === 'PLAYLIST' || block.type === 'AUDIO') {
    candidates = [...CONTAINER_GROUP];
  } else {
    candidates = [];
  }

  for (const extra of EXTRA_TARGETS[block.type] || []) {
    if (!candidates.includes(extra)) candidates.push(extra);
  }

  const result = candidates
    .filter((t) => t !== block.type)
    .map((t) => ({ type: t, label: LABEL_MAP[t] || t }));

  if (block.type !== 'CUSTOM_HTML' && !CONTAINER_GROUP.includes(block.type)) {
    result.push({ type: 'CUSTOM_HTML', label: 'Custom HTML' });
  }
  if (block.type !== 'CLASSIC' && !CONTAINER_GROUP.includes(block.type)) {
    result.push({ type: 'CLASSIC', label: 'Classic Block' });
  }
  return result;
};

const extractPlainText = (block: EditorBlock): string => {
  const c = block.content || {};
  if (typeof c.text === 'string' && c.text) return c.text;
  if (typeof c.code === 'string' && c.code) return c.code;
  if (Array.isArray(c.items) && c.items.length > 0) {
    return c.items.map((it: any) => (typeof it === 'string' ? it : it?.title || '')).join('\n');
  }
  const listItems = (block.children || []).filter((ch) => ch.type === 'LIST_ITEM');
  if (listItems.length > 0) {
    return listItems.map((ch) => ch.content?.text || '').join('\n');
  }
  if (typeof c.html === 'string' && c.html) return c.html.replace(/<[^>]+>/g, '').trim();
  return '';
};

const flattenColumnsChildren = (children: EditorBlock[] = []): EditorBlock[] =>
  children.flatMap((child) =>
    child.type === 'COLUMN' ? flattenColumnsChildren(child.children || []) : [child]
  );

const wrapColumnsChildren = (
  children: EditorBlock[] = [],
  columnWidths?: number[]
): EditorBlock[] =>
  children.map((child, idx) =>
    child.type === 'COLUMN'
      ? child
      : {
          id: createBlockId(),
          type: 'COLUMN' as const,
          content: { widthPercent: columnWidths?.[idx] ?? Math.floor(100 / Math.max(1, children.length)) },
          styles: {},
          children: [child],
        }
  );

const accordionToContainerChildren = (
  block: EditorBlock,
  targetType: EditorBlockType
): EditorBlock[] => {
  const items = (block.children || []).filter((c) => c.type === 'ACCORDION_ITEM');
  const makePanel = (item: EditorBlock, idx: number): EditorBlock[] => {
    const heading: EditorBlock = {
      id: createBlockId(),
      type: 'HEADING',
      content: { text: item.content?.title || `Accordion Item ${idx + 1}`, level: 3 },
      styles: {},
    };
    return [heading, ...(item.children || [])];
  };

  if (targetType === 'COLUMNS') {
    if (items.length === 0) return [];
    return items.map((item, idx) => ({
      id: createBlockId(),
      type: 'COLUMN' as const,
      content: { widthPercent: Math.floor(100 / items.length) },
      styles: {},
      children: makePanel(item, idx),
    }));
  }

  if (targetType === 'GROUP') {
    return items.map((item, idx) => ({
      id: createBlockId(),
      type: 'GROUP' as const,
      content: {},
      styles: {},
      layout: { type: 'constrained' as const, contentSize: '100%' },
      children: makePanel(item, idx),
    }));
  }

  return items.flatMap((item, idx) => makePanel(item, idx));
};

const wrapSingleSourceBlock = (block: EditorBlock): EditorBlock | null => {
  if (CONTAINER_GROUP.includes(block.type)) return null;
  return {
    ...block,
    id: createBlockId(),
    layout: undefined,
  };
};

export const buildTransformedBlock = (
  block: EditorBlock,
  targetType: EditorBlockType,
  initialContent?: Record<string, any>
): EditorBlock => {
  const catalog = findCatalogEntry(targetType);
  const template = catalog
    ? catalog.createDefault()
    : {
        id: createBlockId(),
        type: targetType,
        content: {},
        styles: {},
      };

  // Separator <-> Spacer
  if (block.type === 'SEPARATOR' && targetType === 'SPACER') {
    return { ...block, type: 'SPACER', content: { height: '48px' }, layout: undefined, children: undefined };
  }
  if (block.type === 'SPACER' && targetType === 'SEPARATOR') {
    return {
      ...block,
      type: 'SEPARATOR',
      content: { styleVariant: 'default', align: 'center' },
      layout: undefined,
      children: undefined,
    };
  }

  // Accordion -> layout containers / Details
  if (block.type === 'ACCORDION' && ['COLUMNS', 'GROUP', 'DETAILS'].includes(targetType)) {
    if (targetType === 'DETAILS') {
      const items = (block.children || []).filter((c) => c.type === 'ACCORDION_ITEM');
      const first = items[0];
      const detailsChildren: EditorBlock[] = [];
      items.forEach((item, idx) => {
        const heading: EditorBlock = {
          id: createBlockId(),
          type: 'HEADING',
          content: { text: item.content?.title || `Accordion Item ${idx + 1}`, level: 3 },
          styles: {},
        };
        detailsChildren.push(heading, ...(item.children || []));
      });
      return {
        ...block,
        type: 'DETAILS',
        content: {
          summary: first?.content?.title || 'Details',
          openByDefault: Boolean(first?.content?.initiallyOpen),
          name: '',
          ...(initialContent || {}),
        },
        layout: undefined,
        children: detailsChildren,
      };
    }
    const children = accordionToContainerChildren(block, targetType);
    return {
      ...block,
      type: targetType,
      content:
        targetType === 'COLUMNS'
          ? { columnCount: children.length, stackOnMobile: true }
          : {},
      layout: { ...(template.layout || {}) },
      children,
    };
  }

  // Layout container family (Group / Row / Stack / Grid / Columns)
  if (CONTAINER_GROUP.includes(block.type) && CONTAINER_GROUP.includes(targetType)) {
    let children = block.children;
    let content = block.content;

    if (block.type === 'COLUMNS' && targetType !== 'COLUMNS') {
      children = flattenColumnsChildren(block.children);
      content = {};
    } else if (block.type !== 'COLUMNS' && targetType === 'COLUMNS') {
      const existingChildren = block.children || [];
      children = wrapColumnsChildren(existingChildren);
      content = { columnCount: children.length, stackOnMobile: true };
    }

    return {
      ...block,
      type: targetType,
      content,
      layout: template.layout ? { ...template.layout } : block.layout,
      children,
    };
  }

  // Media block conversions
  const c = block.content || {};
  if (block.type === 'IMAGE' && targetType === 'COVER') {
    return {
      ...block,
      type: 'COVER',
      content: { ...template.content, backgroundImage: c.url || '', alt: c.alt || '', ...(initialContent || {}) },
      layout: template.layout,
      children: [
        {
          id: createBlockId(),
          type: 'PARAGRAPH',
          content: { text: 'Cover text', richText: '' },
          styles: {},
        },
      ],
    };
  }
  if (block.type === 'IMAGE' && targetType === 'GALLERY') {
    return {
      ...block,
      type: 'GALLERY',
      content: { ...template.content, ...(initialContent || {}) },
      layout: template.layout,
      children: [
        {
          ...block,
          id: createBlockId(),
          layout: undefined,
        },
      ],
    };
  }
  if (block.type === 'COVER' && targetType === 'IMAGE') {
    return {
      ...block,
      type: 'IMAGE',
      content: { ...template.content, url: c.backgroundImage || '', alt: c.alt || '', ...(initialContent || {}) },
      layout: template.layout,
      children: undefined,
    };
  }
  if (block.type === 'COVER' && targetType === 'VIDEO') {
    return {
      ...block,
      type: 'VIDEO',
      content: { ...template.content, url: c.backgroundVideo || c.backgroundImage || '', posterUrl: c.backgroundImage || '', ...(initialContent || {}) },
      layout: template.layout,
      children: undefined,
    };
  }
  if (block.type === 'COVER' && targetType === 'MEDIA_TEXT') {
    return {
      ...block,
      type: 'MEDIA_TEXT',
      content: {
        ...template.content,
        mediaType: c.backgroundVideo ? 'video' : 'image',
        mediaUrl: c.backgroundVideo || c.backgroundImage || '',
        mediaAlt: c.alt || '',
        ...(initialContent || {}),
      },
      layout: template.layout,
      children: block.children,
    };
  }
  if (block.type === 'GALLERY' && targetType === 'IMAGE') {
    const first = (block.children || []).find((ch) => ch.type === 'IMAGE');
    return {
      ...block,
      type: 'IMAGE',
      content: { ...template.content, url: first?.content?.url || '', alt: first?.content?.alt || '', ...(initialContent || {}) },
      layout: template.layout,
      children: undefined,
    };
  }
  if (block.type === 'GALLERY' && targetType === 'GRID') {
    return {
      ...block,
      type: 'GRID',
      content: { columnCount: Math.min(4, Math.max(1, Number(c.columns || 3))) },
      layout: template.layout,
      children: (block.children || []).filter((ch) => ch.type === 'IMAGE'),
    };
  }
  if (block.type === 'VIDEO' && targetType === 'COVER') {
    return {
      ...block,
      type: 'COVER',
      content: { ...template.content, backgroundVideo: c.url || '', backgroundImage: c.posterUrl || '', ...(initialContent || {}) },
      layout: template.layout,
      children: block.children,
    };
  }
  if (block.type === 'VIDEO' && targetType === 'MEDIA_TEXT') {
    return {
      ...block,
      type: 'MEDIA_TEXT',
      content: { ...template.content, mediaType: 'video', mediaUrl: c.url || '', mediaPoster: c.posterUrl || '', ...(initialContent || {}) },
      layout: template.layout,
      children: block.children,
    };
  }
  if (block.type === 'VIDEO' && targetType === 'FILE') {
    return {
      ...block,
      type: 'FILE',
      content: { ...template.content, url: c.url || '', label: 'Download Video', ...(initialContent || {}) },
      layout: template.layout,
      children: undefined,
    };
  }
  if (block.type === 'MEDIA_TEXT' && targetType === 'IMAGE') {
    return {
      ...block,
      type: 'IMAGE',
      content: { ...template.content, url: c.mediaUrl || '', alt: c.mediaAlt || '', ...(initialContent || {}) },
      layout: template.layout,
      children: undefined,
    };
  }
  if (block.type === 'MEDIA_TEXT' && targetType === 'VIDEO') {
    return {
      ...block,
      type: 'VIDEO',
      content: { ...template.content, url: c.mediaUrl || '', posterUrl: c.mediaPoster || '', ...(initialContent || {}) },
      layout: template.layout,
      children: undefined,
    };
  }
  if (block.type === 'MEDIA_TEXT' && targetType === 'COVER') {
    return {
      ...block,
      type: 'COVER',
      content: {
        ...template.content,
        ...(c.mediaType === 'video' ? { backgroundVideo: c.mediaUrl || '' } : { backgroundImage: c.mediaUrl || '' }),
        ...(initialContent || {}),
      },
      layout: template.layout,
      children: block.children,
    };
  }
  if (block.type === 'FILE' && targetType === 'IMAGE') {
    return {
      ...block,
      type: 'IMAGE',
      content: { ...template.content, url: c.url || '', alt: c.label || '', ...(initialContent || {}) },
      layout: template.layout,
      children: undefined,
    };
  }

  const cBlock = block.content || {};
  if (block.type === 'EMBED' && targetType === 'PARAGRAPH') {
    return {
      ...block,
      type: 'PARAGRAPH',
      content: { text: cBlock.url || '', richText: '' },
      layout: template.layout,
      children: undefined,
    };
  }
  if (block.type === 'EMBED' && (targetType === 'GROUP' || targetType === 'ROW' || targetType === 'STACK')) {
    return {
      ...block,
      type: targetType,
      content: {},
      layout: template.layout,
      children: [{ ...block, id: createBlockId(), layout: undefined }],
    };
  }
  if (block.type === 'EMBED' && targetType === 'COLUMNS') {
    return {
      ...block,
      type: 'COLUMNS',
      content: { columnCount: 1, stackOnMobile: true },
      layout: template.layout,
      children: [
        {
          id: createBlockId(),
          type: 'COLUMN',
          content: { widthPercent: 100 },
          styles: {},
          children: [{ ...block, id: createBlockId(), layout: undefined }],
        },
      ],
    };
  }
  if (block.type === 'EMBED' && targetType === 'DETAILS') {
    return {
      ...block,
      type: 'DETAILS',
      content: { summary: 'Details', openByDefault: false, name: '' },
      layout: template.layout,
      children: [{ ...block, id: createBlockId(), layout: undefined }],
    };
  }

  const isWidgetBlock =
    block.type === 'RSS' ||
    block.type === 'PAGE_LIST' ||
    block.type === 'SOCIAL_ICONS' ||
    block.type === 'TAG_CLOUD' ||
    block.type === 'LATEST_POSTS' ||
    block.type === 'LATEST_COMMENTS' ||
    block.type === 'SEARCH' ||
    block.type === 'CALENDAR' ||
    block.type === 'CATEGORIES_LIST' ||
    block.type === 'ARCHIVES' ||
    block.type === 'TABLE';
  if (isWidgetBlock && (targetType === 'GROUP' || targetType === 'ROW' || targetType === 'STACK')) {
    return {
      ...block,
      type: targetType,
      content: {},
      layout: template.layout,
      children: [{ ...block, id: createBlockId(), layout: undefined }],
    };
  }
  if (isWidgetBlock && targetType === 'COLUMNS') {
    return {
      ...block,
      type: 'COLUMNS',
      content: { columnCount: 1, stackOnMobile: true },
      layout: template.layout,
      children: [
        {
          id: createBlockId(),
          type: 'COLUMN',
          content: { widthPercent: 100 },
          styles: {},
          children: [{ ...block, id: createBlockId(), layout: undefined }],
        },
      ],
    };
  }
  if (isWidgetBlock && targetType === 'DETAILS') {
    return {
      ...block,
      type: 'DETAILS',
      content: { summary: 'Details', openByDefault: false, name: '' },
      layout: template.layout,
      children: [{ ...block, id: createBlockId(), layout: undefined }],
    };
  }

  const text = extractPlainText(block);
  const richText =
    typeof block.content?.richText === 'string' ? block.content.richText : '';
  let nextContent: Record<string, any> = { ...template.content };
  let nextChildren = block.children;

  if (targetType === 'PARAGRAPH') {
    nextContent = { text: text || template.content.text, richText };
  } else if (targetType === 'PREFORMATTED') {
    nextContent = { text: text || template.content.text, richText };
  } else if (targetType === 'POETRY') {
    nextContent = { text: text || template.content.text, richText };
  } else if (targetType === 'HEADING') {
    nextContent = {
      text: text || 'Heading',
      richText,
      level: Number(block.content?.level) || 2,
    };
  } else if (targetType === 'QUOTE') {
    nextContent = { text: text || 'Quote', richText, citation: block.content?.citation || '' };
  } else if (targetType === 'LIST') {
    const lines = text ? text.split(/\r?\n/).filter(Boolean) : [];
    nextContent = { ordered: false, listStyleType: 'disc', start: 1, reversed: false };
    nextChildren =
      lines.length > 0
        ? lines.map((line) => ({
            id: createBlockId(),
            type: 'LIST_ITEM' as const,
            content: { text: line, richText: '', level: 0 },
            styles: {},
          }))
        : (template.children || []);
  } else if (targetType === 'CODE') {
    nextContent = { code: text || template.content.code, text: text || '', richText, language: 'text' };
  } else if (targetType === 'DETAILS') {
    nextContent = {
      summary: 'Details',
      openByDefault: false,
      name: '',
    };
    const bodyText = text || serializeBlockToFallbackHtml(block);
    nextChildren =
      CONTAINER_GROUP.includes(block.type) && block.children && block.children.length > 0
        ? block.children
        : [
            {
              id: createBlockId(),
              type: 'PARAGRAPH' as const,
              content: { text: bodyText, richText },
              styles: {},
            },
          ];
  } else if (targetType === 'COLUMNS') {
    const sourceAsChild = wrapSingleSourceBlock(block);
    nextChildren = sourceAsChild
      ? wrapColumnsChildren([sourceAsChild])
      : wrapColumnsChildren(block.children || []);
    nextContent = { columnCount: nextChildren?.length || 1, stackOnMobile: true };
  } else if (targetType === 'GROUP' || targetType === 'ROW' || targetType === 'STACK' || targetType === 'COVER') {
    const sourceAsChild = wrapSingleSourceBlock(block);
    nextChildren = sourceAsChild ? [sourceAsChild] : block.children;
    nextContent = targetType === 'COVER' ? { ...template.content } : {};
  } else if (targetType === 'CUSTOM_HTML') {
    const html =
      block.content?.html ||
      (text ? `<p>${text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>` : '<p>Custom HTML</p>');
    nextContent = { html };
    nextChildren = undefined;
  } else if (targetType === 'CLASSIC') {
    nextContent = {
      html: block.content?.html || serializeBlockToFallbackHtml(block),
    };
    nextChildren = undefined;
  }

  return {
    ...block,
    type: targetType,
    content: { ...nextContent, ...(initialContent || {}) },
    layout: template.layout,
    children: nextChildren,
  };
};
