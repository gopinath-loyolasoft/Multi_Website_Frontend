import { EditorBlock } from '../types/customPageEditor.types';
import { createBlockId } from './blockTree';

/**
 * Migrates legacy block data shapes into the current child-block models:
 * - ACCORDION items[{title, body}] -> ACCORDION_ITEM children
 * - DETAILS body text -> PARAGRAPH children
 * - LIST items[string] -> LIST_ITEM children
 */
export const migrateBlockTree = (blocks: EditorBlock[]): EditorBlock[] =>
  blocks.map((block) => {
    const migratedChildren = block.children?.length ? migrateBlockTree(block.children) : block.children;
    const content = { ...(block.content || {}) };

    if (block.type === 'ACCORDION') {
      const legacyItems = Array.isArray(content.items) ? content.items : [];
      const hasItems = Boolean(migratedChildren?.some((c) => c.type === 'ACCORDION_ITEM'));

      if (!hasItems && legacyItems.length > 0) {
        const nextChildren: EditorBlock[] = legacyItems.map((it: any) => ({
          id: createBlockId(),
          type: 'ACCORDION_ITEM',
          content: {
            title: typeof it === 'string' ? it : it?.title || 'Accordion Item',
            initiallyOpen: false,
          },
          styles: {},
          children: [
            {
              id: createBlockId(),
              type: 'PARAGRAPH',
              content: { text: typeof it === 'string' ? '' : it?.body || '' },
              styles: {},
            },
          ],
        }));
        delete content.items;
        return {
          ...block,
          content: {
            autoClose: true,
            showIcon: true,
            iconPosition: 'right',
            headingLevel: 3,
            ...content,
          },
          children: nextChildren,
        };
      }

      if (content.items !== undefined) delete content.items;
      return {
        ...block,
        content: {
          autoClose: true,
          showIcon: true,
          iconPosition: 'right',
          headingLevel: 3,
          ...content,
        },
        children: migratedChildren,
      };
    }

    if (block.type === 'GALLERY') {
      const legacyImages = Array.isArray(content.images) ? content.images : [];
      const existingImages = (migratedChildren || []).filter((c) => c.type === 'IMAGE');
      let children = migratedChildren;
      if (existingImages.length === 0 && legacyImages.length > 0) {
        children = legacyImages.map((img: any) => ({
          id: createBlockId(),
          type: 'IMAGE' as const,
          content: {
            url: typeof img === 'string' ? img : img?.url || '',
            alt: typeof img === 'string' ? '' : img?.alt || '',
            caption: typeof img === 'string' ? '' : img?.caption || '',
            captionHtml: '',
            showCaption: Boolean(typeof img === 'object' && img?.caption),
            aspectRatio: 'auto',
            objectFit: 'cover',
            focalPoint: { x: 50, y: 50 },
            linkType: 'none',
            openInNewTab: Boolean(content.openInNewTab),
          },
          styles: {},
        }));
      }
      delete content.images;
      return {
        ...block,
        content: {
          columns: 3,
          gap: '16px',
          variation: 'default',
          orderBy: 'custom',
          resolution: 'full',
          openInNewTab: false,
          aspectRatio: 'auto',
          cropImages: true,
          linkType: 'none',
          lightboxNavType: 'both',
          caption: '',
          captionHtml: '',
          showCaption: false,
          gridMaxColumns: 4,
          gridMinColumnWidth: '180px',
          dynamicSource: false,
          ...content,
        },
        children: children || [],
      };
    }

    if (block.type === 'DETAILS') {
      let children = migratedChildren;
      if (typeof content.body === 'string' && content.body.trim() && !children?.length) {
        children = [
          {
            id: createBlockId(),
            type: 'PARAGRAPH',
            content: { text: content.body },
            styles: {},
          },
        ];
      }
      delete content.body;
      return {
        ...block,
        content: {
          summary: 'Details',
          openByDefault: false,
          name: '',
          ...content,
        },
        children,
      };
    }

    if (block.type === 'LIST') {
      const legacyItems = Array.isArray(content.items) ? content.items : [];
      const hasItems = Boolean(migratedChildren?.some((c) => c.type === 'LIST_ITEM'));
      if (!hasItems && legacyItems.length > 0) {
        const nextChildren: EditorBlock[] = legacyItems.map((it: any) => ({
          id: createBlockId(),
          type: 'LIST_ITEM',
          content: {
            text: typeof it === 'string' ? it : it?.text || '',
            richText: typeof it === 'object' && it?.richText ? it.richText : '',
            level: typeof it === 'object' && Number(it?.level) ? Number(it.level) : 0,
          },
          styles: {},
        }));
        delete content.items;
        return {
          ...block,
          content: {
            ordered: Boolean(content.ordered),
            listStyleType: content.listStyleType || (content.ordered ? 'decimal' : 'disc'),
            ...content,
          },
          children: nextChildren,
        };
      }
      if (content.items !== undefined) delete content.items;
      return {
        ...block,
        content: {
          ordered: Boolean(content.ordered),
          listStyleType: content.listStyleType || (content.ordered ? 'decimal' : 'disc'),
          ...content,
        },
        children: migratedChildren,
      };
    }

    if (migratedChildren !== block.children) {
      return { ...block, children: migratedChildren };
    }
    return block;
  });
