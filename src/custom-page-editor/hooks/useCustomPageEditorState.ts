import { useState, useEffect, useCallback, useRef } from 'react';
import { customPageEditorApi } from '../services/customPageEditorApi';
import {
  BlockLockSettings,
  CustomPageDetail,
  CustomPagePattern,
  CustomPageRevision,
  CustomPageStyles,
  CustomPageTemplate,
  CustomSiteIdentity,
  CustomTemplateType,
  EditorBlock,
  EditorBlockStyles,
  EditorBlockType,
} from '../types/customPageEditor.types';
import { findCatalogEntry } from '../constants/blockCatalog';
import { BlockDirectoryEntry } from '../constants/blockDirectoryCatalog';
import { validateEditorBlock } from '../utils/blockValidation';
import {
  cloneBlockWithFreshIds,
  containsBlockType,
  createBlockId,
  duplicateBlockInTree,
  findBlockById,
  insertBlockAt,
  insertBlockRelative,
  moveBlockToTargetIndex,
  moveBlockUpDown,
  moveMultipleBlocksToTargetIndex,
  NESTABLE_BLOCK_TYPES,
  removeBlockById,
  replaceBlockWithManyById,
  setBlockLockInTree,
  updateBlockById,
  wrapBlockInGroupInTree,
  wrapMultipleBlocksInGroupInTree,
} from '../utils/blockTree';
import { EditorDocumentSnapshot, useUndoRedo } from './useUndoRedo';
import { buildTransformedBlock } from '../utils/blockTransformHelper';
import { resolveSafeEmbedUrl } from '../utils/embedUrlHelper';
import { migrateBlockTree } from '../utils/blockMigration';
import { classicHtmlToBlocks } from '../utils/classicHtmlToBlocks';
import { extractFootnoteRefs } from '../utils/richTextEnhance';

const EMPTY_SNAPSHOT: EditorDocumentSnapshot = {
  title: '',
  slug: '',
  excerpt: '',
  featuredImageUrl: '',
  templateId: null,
  showHeaderFooter: true,
  overrideLegacyPage: false,
  blocks: [],
  pageSettings: { containerWidth: 'wide', showPageTitle: true },
  seoMeta: {},
  customFields: [],
  customCss: '',
};

const RECENT_BLOCKS_KEY = 'cpe_recent_blocks';
const DEFAULT_RECENT_BLOCKS: EditorBlockType[] = [
  'PARAGRAPH',
  'HEADING',
  'IMAGE',
  'BUTTON',
  'GROUP',
  'LIST',
];

const loadRecentBlockTypes = (): EditorBlockType[] => {
  try {
    const raw = localStorage.getItem(RECENT_BLOCKS_KEY);
    if (!raw) return DEFAULT_RECENT_BLOCKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_RECENT_BLOCKS;
  } catch {
    return DEFAULT_RECENT_BLOCKS;
  }
};

export const useCustomPageEditorState = (
  pageId?: string,
  mode: 'page' | 'template' = 'page',
  options?: { onDraftCreated?: (newId: string) => void }
) => {
  const isTemplateMode = mode === 'template';
  const isNewRoute = !isTemplateMode && (!pageId || pageId === 'new');
  const activePageIdRef = useRef<string | null>(isNewRoute ? null : pageId || null);
  const activeSlugRef = useRef<string>('');
  const creatingDraftRef = useRef<Promise<string | null> | null>(null);
  const onDraftCreatedRef = useRef(options?.onDraftCreated);
  onDraftCreatedRef.current = options?.onDraftCreated;
  const [recentBlockTypes, setRecentBlockTypes] = useState<EditorBlockType[]>(loadRecentBlockTypes);
  const [clipboardBlock, setClipboardBlock] = useState<EditorBlock | null>(() => {
    try {
      const raw = localStorage.getItem('cpe_copied_block');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [page, setPage] = useState<CustomPageDetail | null>(null);
  const [templateData, setTemplateData] = useState<CustomPageTemplate | null>(null);
  const [templateType, setTemplateTypeState] = useState<CustomTemplateType>('PAGE');
  const [isDefaultTemplate, setIsDefaultTemplateState] = useState<boolean>(false);
  const [templates, setTemplates] = useState<CustomPageTemplate[]>([]);
  const [patterns, setPatterns] = useState<CustomPagePattern[]>([]);
  const [revisions, setRevisions] = useState<CustomPageRevision[]>([]);
  const [globalStyles, setGlobalStyles] = useState<CustomPageStyles | null>(null);
  const [customFieldKeys, setCustomFieldKeys] = useState<string[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [copiedStyle, setCopiedStyle] = useState<EditorBlockStyles | null>(null);

  const { current: doc, canUndo, canRedo, applyChange, undo, redo, resetHistory } = useUndoRedo(EMPTY_SNAPSHOT);

  const toSnapshot = (detail: CustomPageDetail): EditorDocumentSnapshot => {
    const activeBlocks =
      Array.isArray(detail.draftBlocks) && detail.draftBlocks.length > 0
        ? detail.draftBlocks
        : Array.isArray(detail.draftBlocks)
          ? detail.draftBlocks
          : detail.blocks || [];

    return {
      title: detail.title,
      slug: detail.slug,
      excerpt: detail.excerpt || '',
      featuredImageUrl: detail.featuredImageUrl || '',
      templateId: detail.templateId ?? null,
      showHeaderFooter: detail.showHeaderFooter,
      overrideLegacyPage: detail.overrideLegacyPage,
      blocks: migrateBlockTree(activeBlocks),
      pageSettings: detail.pageSettings || { containerWidth: 'wide', showPageTitle: true },
      seoMeta: detail.seoMeta || {},
      customFields: Array.isArray(detail.customFields) ? detail.customFields : [],
      customCss: detail.customCss || '',
    };
  };

  const toTemplateSnapshot = (tpl: CustomPageTemplate): EditorDocumentSnapshot => ({
    title: tpl.name,
    slug: tpl.slug,
    excerpt: tpl.description || '',
    featuredImageUrl: '',
    templateId: tpl.id,
    showHeaderFooter: true,
    overrideLegacyPage: false,
    blocks: migrateBlockTree(tpl.blocks || []),
    pageSettings: (tpl.settings as any) || { containerWidth: 'wide', showPageTitle: true },
    seoMeta: {},
    customFields: [],
    customCss: '',
  });

  const loadWorkspaceData = useCallback(async () => {
    if (!pageId) return;
    if (!isTemplateMode && activePageIdRef.current && pageId === activePageIdRef.current && page) {
      return;
    }
    try {
      setLoading(true);
      setError(null);
      if (isTemplateMode) {
        activePageIdRef.current = null;
        const [tplData, tplList, patList, stylesData] = await Promise.all([
          customPageEditorApi.getTemplateById(pageId),
          customPageEditorApi.getTemplates(),
          customPageEditorApi.getPatterns(),
          customPageEditorApi.getGlobalStyles(),
        ]);
        setTemplateData(tplData);
        setTemplateTypeState(tplData.templateType);
        setIsDefaultTemplateState(Boolean(tplData.isDefault));
        setPage(null);
        setTemplates(tplList);
        setPatterns(patList);
        setGlobalStyles(stylesData);
        setRevisions([]);
        resetHistory(toTemplateSnapshot(tplData));
      } else if (pageId === 'new') {
        activePageIdRef.current = null;
        activeSlugRef.current = '';
        creatingDraftRef.current = null;
        const [tplList, patList, stylesData, cfKeys] = await Promise.all([
          customPageEditorApi.getTemplates(),
          customPageEditorApi.getPatterns(),
          customPageEditorApi.getGlobalStyles(),
          customPageEditorApi.getCustomFieldKeys(),
        ]);
        setTemplateData(null);
        setPage(null);
        setTemplates(tplList);
        setPatterns(patList);
        setGlobalStyles(stylesData);
        setRevisions([]);
        setCustomFieldKeys(cfKeys);
        resetHistory(EMPTY_SNAPSHOT);
      } else {
        activePageIdRef.current = pageId;
        const [pageData, tplList, patList, stylesData, revList, cfKeys] = await Promise.all([
          customPageEditorApi.getPageById(pageId),
          customPageEditorApi.getTemplates(),
          customPageEditorApi.getPatterns(),
          customPageEditorApi.getGlobalStyles(),
          customPageEditorApi.getRevisions(pageId),
          customPageEditorApi.getCustomFieldKeys(),
        ]);

        setTemplateData(null);
        setPage(pageData);
        setTemplates(tplList);
        setPatterns(patList);
        setGlobalStyles(stylesData);
        setRevisions(revList);
        setCustomFieldKeys(cfKeys);
        resetHistory(toSnapshot(pageData));
      }
      setIsDirty(false);
    } catch (err: any) {
      setError(err.message || 'Failed to load Custom Page Editor workspace.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageId, isTemplateMode, resetHistory]);

  useEffect(() => {
    loadWorkspaceData();
  }, [loadWorkspaceData]);

  const selectedBlock = findBlockById(doc.blocks, selectedBlockId);

  const mutateDoc = useCallback(
    (updater: (prev: EditorDocumentSnapshot) => EditorDocumentSnapshot) => {
      applyChange(updater);
      setIsDirty(true);
    },
    [applyChange]
  );

  // ── Document Metadata Mutations ──────────────────────────────────────────────
  const updateDocumentFields = useCallback(
    (partial: Partial<EditorDocumentSnapshot>) => {
      mutateDoc((prev) => ({ ...prev, ...partial }));
    },
    [mutateDoc]
  );

  // ── Block Mutations ──────────────────────────────────────────────────────────
  const recordRecentBlockType = useCallback((type: EditorBlockType) => {
    setRecentBlockTypes((prev) => {
      const next = [type, ...prev.filter((t) => t !== type)].slice(0, 6);
      try {
        localStorage.setItem(RECENT_BLOCKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const addBlockByType = useCallback(
    (
      type: EditorBlockType,
      options?: { parentId?: string | null; index?: number; initialContent?: Record<string, any> }
    ) => {
      const catalogItem = findCatalogEntry(type);
      if (!catalogItem) return;
      if (type === 'MORE' && containsBlockType(doc.blocks, 'MORE')) {
        setError('More: This block can only be used once.');
        return;
      }
      // Insert inside a container only when the caller passes an explicit parentId
      // (e.g. the "Add inside" button). Default add always creates a separate block.
      const targetParentId = options?.parentId || null;
      const targetContainer = targetParentId ? findBlockById(doc.blocks, targetParentId) : null;
      if (type === 'ACCORDION_ITEM' && targetContainer?.type !== 'ACCORDION') {
        setError('Accordion Item can only be added inside an Accordion block.');
        return;
      }
      if (type === 'LIST_ITEM' && targetContainer?.type !== 'LIST') {
        setError('List Item can only be added inside a List block.');
        return;
      }
      if (type === 'LIST' && targetContainer?.type === 'LIST') {
        setError('List cannot be placed inside another List block.');
        return;
      }
      if (targetContainer?.allowedBlocks?.length && !targetContainer.allowedBlocks.includes(type)) {
        setError(`Block '${catalogItem.label}' is not in the Allowed Blocks list for '${targetContainer.type}'.`);
        return;
      }
      const newBlock = catalogItem.createDefault();
      if (options?.initialContent) {
        newBlock.content = { ...newBlock.content, ...options.initialContent };
      }
      if (type === 'BUTTON' && targetContainer?.type === 'BUTTONS') {
        const sibling = (targetContainer.children || []).find((ch) => ch.type === 'BUTTON');
        if (sibling) {
          newBlock.styles = structuredClone(sibling.styles || {});
          if (sibling.content?.variant) newBlock.content.variant = sibling.content.variant;
        }
      }
      mutateDoc((prev) => {
        if (!options?.parentId && options?.index === undefined && selectedBlockId) {
          const selected = findBlockById(prev.blocks, selectedBlockId);
          if (selected) {
            return {
              ...prev,
              blocks: insertBlockRelative(prev.blocks, selected.id, newBlock, 'after'),
            };
          }
        }
        return {
          ...prev,
          blocks: insertBlockAt(prev.blocks, newBlock, options),
        };
      });
      setSelectedBlockId(newBlock.id);
      recordRecentBlockType(type);
    },
    [doc.blocks, mutateDoc, recordRecentBlockType, selectedBlockId]
  );

  const insertDirectoryBlock = useCallback(
    (entry: BlockDirectoryEntry) => {
      const freshBlock = entry.buildBlock();
      mutateDoc((prev) => {
        if (selectedBlockId) {
          const selected = findBlockById(prev.blocks, selectedBlockId);
          if (selected) {
            return {
              ...prev,
              blocks: insertBlockRelative(prev.blocks, selected.id, freshBlock, 'after'),
            };
          }
        }
        return {
          ...prev,
          blocks: insertBlockAt(prev.blocks, freshBlock),
        };
      });
      setSelectedBlockId(freshBlock.id);
      recordRecentBlockType(freshBlock.type);
      setStatusMessage(`Installed & inserted '${entry.name}'`);
    },
    [mutateDoc, recordRecentBlockType, selectedBlockId]
  );

  const insertRelativeBlock = useCallback(
    (targetId: string, type: EditorBlockType, position: 'before' | 'after') => {
      const catalogItem = findCatalogEntry(type);
      if (!catalogItem) return;
      if (type === 'MORE' && containsBlockType(doc.blocks, 'MORE')) {
        setError('More: This block can only be used once.');
        return;
      }
      const newBlock = catalogItem.createDefault();
      mutateDoc((prev) => ({
        ...prev,
        blocks: insertBlockRelative(prev.blocks, targetId, newBlock, position),
      }));
      setSelectedBlockId(newBlock.id);
      recordRecentBlockType(type);
    },
    [doc.blocks, mutateDoc, recordRecentBlockType]
  );

  const replaceBlockWithType = useCallback(
    (targetId: string, type: EditorBlockType, initialContent?: Record<string, any>) => {
      const catalogItem = findCatalogEntry(type);
      if (!catalogItem) return;
      const base = catalogItem.createDefault();
      const newBlock = initialContent
        ? { ...base, content: { ...base.content, ...initialContent } }
        : base;
      mutateDoc((prev) => ({
        ...prev,
        blocks: replaceBlockWithManyById(prev.blocks, targetId, [newBlock]),
      }));
      setSelectedBlockId(newBlock.id);
      recordRecentBlockType(type);
    },
    [mutateDoc, recordRecentBlockType]
  );

  const convertClassicToBlocks = useCallback(
    (blockId: string) => {
      const target = findBlockById(doc.blocks, blockId);
      if (!target || target.type !== 'CLASSIC') return;
      const parsed = classicHtmlToBlocks(target.content?.html || target.content?.text || '');
      const fallback = findCatalogEntry('PARAGRAPH')?.createDefault();
      const replacement = parsed.length > 0 ? parsed : fallback ? [fallback] : [];
      if (replacement.length === 0) return;
      mutateDoc((prev) => ({
        ...prev,
        blocks: replaceBlockWithManyById(prev.blocks, blockId, replacement),
      }));
      setSelectedBlockId(replacement[0].id);
      setStatusMessage('Converted Classic block to blocks');
    },
    [doc.blocks, mutateDoc]
  );

  const insertPattern = useCallback(
    (pattern: CustomPagePattern, parentId?: string | null, index?: number) => {
      const resolveCursorTarget = (list: EditorBlock[]): { targetParentId?: string | null; targetIndex?: number } => {
        if (parentId !== undefined || index !== undefined) {
          return { targetParentId: parentId, targetIndex: index };
        }
        // Patterns are top-level sections: always insert at root level right after the active root section (never nest/merge inside an existing section)
        if (selectedBlockId) {
          const rootIdx = list.findIndex(
            (rootBlk) => rootBlk.id === selectedBlockId || Boolean(findBlockById([rootBlk], selectedBlockId))
          );
          if (rootIdx >= 0) {
            return { targetParentId: null, targetIndex: rootIdx + 1 };
          }
        }
        return { targetParentId: null, targetIndex: list.length };
      };

      if (pattern.isSynced) {
        const syncedRef: EditorBlock = {
          id: createBlockId(),
          type: 'SYNCED_PATTERN',
          label: pattern.title,
          patternId: pattern.id,
          content: { patternId: pattern.id, title: pattern.title },
          styles: {},
          resolvedBlocks: pattern.blocks,
        };
        mutateDoc((prev) => {
          const { targetParentId, targetIndex } = resolveCursorTarget(prev.blocks);
          return {
            ...prev,
            blocks: insertBlockAt(prev.blocks, syncedRef, { parentId: targetParentId, index: targetIndex }),
          };
        });
        setSelectedBlockId(syncedRef.id);
        setStatusMessage(`Block pattern "${pattern.title}" inserted.`);
        return;
      }

      // Standard or Starter pattern: insert cloned independent blocks with fresh nested IDs
      mutateDoc((prev) => {
        const { targetParentId, targetIndex } = resolveCursorTarget(prev.blocks);
        let nextBlocks = prev.blocks;
        let lastId: string | null = null;
        let curIdx = targetIndex;
        for (const patBlock of pattern.blocks || []) {
          const cloned = cloneBlockWithFreshIds(patBlock);
          if (NESTABLE_BLOCK_TYPES.has(cloned.type)) {
            cloned.isContentOnly = true;
          }
          nextBlocks = insertBlockAt(nextBlocks, cloned, {
            parentId: targetParentId,
            index: curIdx,
          });
          if (curIdx !== undefined) curIdx += 1;
          lastId = cloned.id;
        }
        if (lastId) setSelectedBlockId(lastId);
        return { ...prev, blocks: nextBlocks };
      });
      setStatusMessage(`Block pattern "${pattern.title}" inserted.`);
    },
    [mutateDoc, selectedBlockId]
  );

  const updateBlockContent = useCallback(
    (id: string, partialContent: Record<string, any>) => {
      const addsFootnote = ['richText', 'html', 'text'].some(
        (k) => typeof partialContent[k] === 'string' && partialContent[k].includes('data-footnote-id')
      );
      mutateDoc((prev) => {
        const target = findBlockById(prev.blocks, id);
        let blocks = prev.blocks;
        if (
          target?.type === 'VIDEO' &&
          typeof partialContent.url === 'string' &&
          partialContent.url.trim()
        ) {
          const resolved = resolveSafeEmbedUrl(partialContent.url);
          if (resolved.isValid && resolved.embedUrl) {
            blocks = updateBlockById(prev.blocks, id, (b) => ({
              ...b,
              type: 'EMBED' as EditorBlockType,
              content: { ...b.content, ...partialContent, url: resolved.embedUrl, provider: resolved.provider },
            }));
            if (addsFootnote && !containsBlockType(blocks, 'FOOTNOTES')) {
              const footnotesDefault = findCatalogEntry('FOOTNOTES')?.createDefault();
              if (footnotesDefault) blocks = [...blocks, footnotesDefault];
            }
            return { ...prev, blocks };
          }
        }
        blocks = updateBlockById(prev.blocks, id, (b) => ({
          ...b,
          content: { ...b.content, ...partialContent },
        }));
        if (addsFootnote && !containsBlockType(blocks, 'FOOTNOTES')) {
          const footnotesDefault = findCatalogEntry('FOOTNOTES')?.createDefault();
          if (footnotesDefault) blocks = [...blocks, footnotesDefault];
        }
        return { ...prev, blocks };
      });
    },
    [mutateDoc]
  );

  const updateBlock = useCallback(
    (id: string, partial: Partial<EditorBlock>) => {
      mutateDoc((prev) => ({
        ...prev,
        blocks: updateBlockById(prev.blocks, id, (b) => ({ ...b, ...partial })),
      }));
    },
    [mutateDoc]
  );

  const updateBlockStyles = useCallback(
    (id: string, partialStyles: Partial<EditorBlockStyles>) => {
      mutateDoc((prev) => ({
        ...prev,
        blocks: updateBlockById(prev.blocks, id, (b) => ({
          ...b,
          styles: { ...b.styles, ...partialStyles },
        })),
      }));
    },
    [mutateDoc]
  );

  const deleteBlock = useCallback(
    (id: string) => {
      const target = findBlockById(doc.blocks, id);
      if (target?.lock?.remove ?? target?.isLocked) return;
      if (target?.type === 'FOOTNOTES' && extractFootnoteRefs(doc.blocks).length > 0) {
        const ok = window.confirm(
          'This page has footnote references. Remove the Footnotes block? Inline references stay in the text.'
        );
        if (!ok) return;
      }
      mutateDoc((prev) => ({
        ...prev,
        blocks: removeBlockById(prev.blocks, id),
      }));
      if (selectedBlockId === id) setSelectedBlockId(null);
    },
    [doc.blocks, mutateDoc, selectedBlockId]
  );

  const backspaceDeleteEmptyBlock = useCallback(
    (id: string) => {
      const target = findBlockById(doc.blocks, id);
      if (!target || (target.lock?.remove ?? target.isLocked)) return;
      const rootIdx = doc.blocks.findIndex((b) => b.id === id);
      const prevRootId = rootIdx > 0 ? doc.blocks[rootIdx - 1].id : null;
      mutateDoc((prev) => ({
        ...prev,
        blocks: removeBlockById(prev.blocks, id),
      }));
      setSelectedBlockId(prevRootId);
    },
    [doc.blocks, mutateDoc]
  );

  const duplicateBlock = useCallback(
    (id: string) => {
      const target = findBlockById(doc.blocks, id);
      if (target?.type === 'MORE') {
        setError('More: This block can only be used once.');
        return;
      }
      mutateDoc((prev) => ({
        ...prev,
        blocks: duplicateBlockInTree(prev.blocks, id),
      }));
    },
    [doc.blocks, mutateDoc]
  );

  const moveBlock = useCallback(
    (id: string, direction: 'up' | 'down') => {
      const target = findBlockById(doc.blocks, id);
      if (target?.lock?.move ?? target?.isLocked) return;
      mutateDoc((prev) => ({
        ...prev,
        blocks: moveBlockUpDown(prev.blocks, id, direction),
      }));
    },
    [doc.blocks, mutateDoc]
  );

  const moveBlockTo = useCallback(
    (sourceId: string, targetParentId: string | null, targetIndex: number) => {
      const target = findBlockById(doc.blocks, sourceId);
      if (target?.lock?.move ?? target?.isLocked) return;
      mutateDoc((prev) => ({
        ...prev,
        blocks: moveBlockToTargetIndex(prev.blocks, sourceId, targetParentId, targetIndex),
      }));
      setSelectedBlockId(sourceId);
    },
    [mutateDoc]
  );

  const transformBlock = useCallback(
    (blockId: string, targetType: EditorBlockType, initialContent?: Record<string, any>) => {
      if (targetType === 'MORE' && containsBlockType(doc.blocks, 'MORE')) {
        setError('More: This block can only be used once.');
        return;
      }
      mutateDoc((prev) => ({
        ...prev,
        blocks: updateBlockById(prev.blocks, blockId, (b) =>
          buildTransformedBlock(b, targetType, initialContent)
        ),
      }));
      recordRecentBlockType(targetType);
      setStatusMessage(`Transformed block to ${targetType}`);
    },
    [doc.blocks, mutateDoc, recordRecentBlockType]
  );

  const ungroupBlock = useCallback(
    (blockId: string) => {
      const target = findBlockById(doc.blocks, blockId);
      if (!target || !target.children?.length) return;
      const childrenCopy = target.children.map((c) => structuredClone(c));
      mutateDoc((prev) => ({
        ...prev,
        blocks: replaceBlockWithManyById(prev.blocks, blockId, childrenCopy),
      }));
      if (childrenCopy[0]) setSelectedBlockId(childrenCopy[0].id);
      setStatusMessage(`Ungrouped ${target.type} container`);
    },
    [doc.blocks, mutateDoc]
  );

  const recoverBlock = useCallback(
    (blockId: string) => {
      mutateDoc((prev) => ({
        ...prev,
        blocks: updateBlockById(prev.blocks, blockId, (b) => {
          const validation = validateEditorBlock(b);
          const fallback = findCatalogEntry(b.type)?.createDefault();
          const baseContent = typeof b.content === 'object' && b.content ? b.content : {};
          const nextContent =
            validation?.kind === 'invalid-content'
              ? { ...(fallback?.content || {}), ...validation.recoveredContent }
              : { ...(fallback?.content || {}), ...baseContent };
          return {
            ...b,
            content: nextContent,
            styles: b.styles || {},
          };
        }),
      }));
      setStatusMessage('Block recovered to clean schema');
    },
    [mutateDoc]
  );

  const copyBlockToClipboard = useCallback((block: EditorBlock) => {
    const cloned = cloneBlockWithFreshIds(block);
    setClipboardBlock(cloned);
    try {
      localStorage.setItem('cpe_copied_block', JSON.stringify(cloned));
      navigator.clipboard?.writeText(JSON.stringify(cloned, null, 2));
    } catch {
      // Ignore clipboard failures
    }
    setStatusMessage(`Copied ${block.type} block to clipboard`);
  }, []);

  const cutBlockToClipboard = useCallback(
    (block: EditorBlock) => {
      if (block.isLocked) return;
      copyBlockToClipboard(block);
      deleteBlock(block.id);
      setStatusMessage(`Cut ${block.type} block to clipboard`);
    },
    [copyBlockToClipboard, deleteBlock]
  );

  const pasteBlockAfter = useCallback(
    (targetId?: string | null) => {
      if (!clipboardBlock) return;
      if (clipboardBlock.type === 'MORE' && containsBlockType(doc.blocks, 'MORE')) {
        setError('More: This block can only be used once.');
        return;
      }
      const fresh = cloneBlockWithFreshIds(clipboardBlock);
      mutateDoc((prev) => ({
        ...prev,
        blocks: targetId
          ? insertBlockRelative(prev.blocks, targetId, fresh, 'after')
          : insertBlockAt(prev.blocks, fresh),
      }));
      setSelectedBlockId(fresh.id);
      setStatusMessage(`Pasted ${fresh.type} block`);
    },
    [clipboardBlock, doc.blocks, mutateDoc]
  );

  const copyStylesFromBlock = useCallback((block: EditorBlock) => {
    setCopiedStyle(structuredClone(block.styles || {}));
    setStatusMessage(`Copied styles from ${block.type}`);
  }, []);

  const pasteStylesToBlock = useCallback(
    (blockId: string) => {
      if (!copiedStyle) return;
      updateBlockStyles(blockId, structuredClone(copiedStyle));
      setStatusMessage('Pasted styles onto selected block');
    },
    [copiedStyle, updateBlockStyles]
  );

  const replaceAllBlocks = useCallback(
    (nextBlocks: EditorBlock[]) => {
      mutateDoc((prev) => ({ ...prev, blocks: migrateBlockTree(nextBlocks) }));
    },
    [mutateDoc]
  );

  // ── Persistence Operations ───────────────────────────────────────────────────
  const ensureDraftPageId = useCallback(async (): Promise<string | null> => {
    if (isTemplateMode) return pageId || null;
    if (activePageIdRef.current) return activePageIdRef.current;
    if (creatingDraftRef.current) return creatingDraftRef.current;

    const createPromise = (async () => {
      const hasCustomSlug = Boolean(doc.slug.trim());
      const created = await customPageEditorApi.createPage({
        title: doc.title.trim() || 'Untitled Page',
        slug: doc.slug.trim() || undefined,
        showHeaderFooter: doc.showHeaderFooter,
        templateId: doc.templateId,
        autoDeduplicateSlug: !hasCustomSlug || !doc.title.trim(),
        starterBlocks: doc.blocks,
      });
      activePageIdRef.current = created.id;
      activeSlugRef.current = created.slug;
      setPage(created);
      onDraftCreatedRef.current?.(created.id);
      return created.id;
    })();

    creatingDraftRef.current = createPromise;
    try {
      return await createPromise;
    } finally {
      creatingDraftRef.current = null;
    }
  }, [doc.blocks, doc.showHeaderFooter, doc.slug, doc.templateId, doc.title, isTemplateMode, pageId]);

  const saveDraft = useCallback(
    async (options?: { createRevisionSnapshot?: boolean; revisionNote?: string }): Promise<string | undefined> => {
      if (!pageId) return undefined;
      try {
        setIsSaving(true);
        setError(null);
        if (isTemplateMode) {
          const updatedTpl = await customPageEditorApi.updateTemplate(pageId, {
            name: doc.title,
            slug: doc.slug,
            description: doc.excerpt,
            templateType,
            blocks: doc.blocks,
            settings: doc.pageSettings,
            isDefault: isDefaultTemplate,
          });
          setTemplateData(updatedTpl);
          setTemplates((prev) => prev.map((t) => (t.id === updatedTpl.id ? updatedTpl : t)));
          setIsDirty(false);
          setLastSavedAt(new Date());
          setStatusMessage('Template changes saved');
          return updatedTpl.id;
        }
        const resolvedId = await ensureDraftPageId();
        if (!resolvedId) return undefined;
        const saved = await customPageEditorApi.saveDraft(resolvedId, {
          title: doc.title.trim() || 'Untitled Page',
          slug: doc.slug.trim() || activeSlugRef.current || page?.slug || 'untitled-page',
          excerpt: doc.excerpt,
          featuredImageUrl: doc.featuredImageUrl,
          templateId: doc.templateId,
          showHeaderFooter: doc.showHeaderFooter,
          overrideLegacyPage: doc.overrideLegacyPage,
          blocks: doc.blocks,
          pageSettings: doc.pageSettings,
          seoMeta: doc.seoMeta,
          customFields: doc.customFields,
          customCss: doc.customCss,
          createRevisionSnapshot: options?.createRevisionSnapshot,
          revisionNote: options?.revisionNote,
        });
        setPage(saved);
        setIsDirty(false);
        setLastSavedAt(new Date());
        setCustomFieldKeys((prev) =>
          Array.from(
            new Set([
              ...prev,
              ...(saved.customFields || []).map((f) => f.key.trim()).filter(Boolean),
            ])
          ).sort((a, b) => a.localeCompare(b))
        );
        if (options?.createRevisionSnapshot) {
          const revList = await customPageEditorApi.getRevisions(resolvedId);
          setRevisions(revList);
          setStatusMessage('Revision checkpoint saved');
        }
        return saved.id;
      } catch (err: any) {
        setError(err.message || 'Failed to save draft.');
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [doc, ensureDraftPageId, isDefaultTemplate, isTemplateMode, pageId, templateType]
  );

  const publish = useCallback(
    async (scheduledAt?: string | null, revisionNote?: string) => {
      if (!pageId) return;
      try {
        setIsPublishing(true);
        setError(null);
        if (isTemplateMode) {
          await saveDraft();
          setStatusMessage('Template saved & active!');
          return;
        }
        const savedId = await saveDraft();
        const targetId = savedId || activePageIdRef.current;
        if (!targetId) return;
        const published = await customPageEditorApi.publishPage(targetId, {
          scheduledAt: scheduledAt || null,
          revisionNote,
        });
        setPage(published);
        const revList = await customPageEditorApi.getRevisions(targetId);
        setRevisions(revList);
        setIsDirty(false);
        setLastSavedAt(new Date());
        setStatusMessage(scheduledAt ? 'Page scheduled successfully' : 'Page published live!');
      } catch (err: any) {
        setError(err.message || 'Failed to publish page.');
      } finally {
        setIsPublishing(false);
      }
    },
    [isTemplateMode, pageId, saveDraft]
  );

  const restoreRevision = useCallback(
    async (revisionId: string) => {
      const targetId = activePageIdRef.current || pageId;
      if (!targetId || targetId === 'new') return;
      try {
        setIsSaving(true);
        setError(null);
        const restored = await customPageEditorApi.restoreRevisionToDraft(targetId, revisionId);
        setPage(restored);
        resetHistory(toSnapshot(restored));
        setIsDirty(false);
        setStatusMessage('Revision restored into draft');
      } catch (err: any) {
        setError(err.message || 'Failed to restore revision.');
      } finally {
        setIsSaving(false);
      }
    },
    [pageId, resetHistory]
  );

  const createPreviewLink = useCallback(async () => {
    const targetId = activePageIdRef.current || (await saveDraft());
    if (!targetId || targetId === 'new') return null;
    if (isDirty) {
      await saveDraft();
    }
    return await customPageEditorApi.createPreviewToken(targetId);
  }, [isDirty, saveDraft]);

  const createPatternFromBlock = useCallback(
    async (block: EditorBlock, payload: { title: string; category: string; isSynced: boolean; description?: string }) => {
      if (block.type === 'TEMPLATE_PART') {
        throw new Error('Template Parts represent site structure and cannot be saved inside a Pattern or Synced Pattern.');
      }
      const created = await customPageEditorApi.createPattern({
        title: payload.title,
        category: payload.category,
        description: payload.description,
        isSynced: payload.isSynced,
        blocks: [block],
      });
      setPatterns((prev) => [created, ...prev]);
      setStatusMessage(`Saved '${created.title}' to Patterns`);
      return created;
    },
    []
  );

  const detachSyncedPattern = useCallback(
    (blockId: string) => {
      const target = findBlockById(doc.blocks, blockId);
      if (!target || target.type !== 'SYNCED_PATTERN') return;
      const pid = target.patternId || target.content?.patternId;
      const sourcePat = patterns.find((p) => p.id === pid);
      const rawChildren: EditorBlock[] =
        (Array.isArray(target.resolvedBlocks) && target.resolvedBlocks.length > 0
          ? target.resolvedBlocks
          : sourcePat?.blocks) || [];

      const clonedBlocks = rawChildren.map((b) => cloneBlockWithFreshIds(b));
      mutateDoc((prev) => ({
        ...prev,
        blocks: replaceBlockWithManyById(prev.blocks, blockId, clonedBlocks),
      }));
      setSelectedBlockId(clonedBlocks[0]?.id || null);
      setStatusMessage(
        clonedBlocks.length > 0
          ? 'Synced pattern detached into independent blocks'
          : 'Empty synced pattern removed'
      );
    },
    [doc.blocks, mutateDoc, patterns]
  );

  const syncPatternUpdated = useCallback((updatedPattern: CustomPagePattern) => {
    setPatterns((prev) => prev.map((p) => (p.id === updatedPattern.id ? updatedPattern : p)));
    setStatusMessage(`Updated synced pattern '${updatedPattern.title}'`);
  }, []);

  const refreshGlobalStyles = useCallback(async () => {
    const styles = await customPageEditorApi.getGlobalStyles();
    setGlobalStyles(styles);
  }, []);

  const updateSiteIdentity = useCallback(
    async (patch: Partial<CustomSiteIdentity>) => {
      const current = globalStyles || (await customPageEditorApi.getGlobalStyles());
      const nextIdentity: CustomSiteIdentity = { ...(current.siteIdentity || {}), ...patch };
      const updated = await customPageEditorApi.updateGlobalStyles({
        activePresetName: current.activePresetName || 'College Default',
        palette: current.palette,
        typography: current.typography,
        layout: current.layout,
        blocksDefaultStyles: current.blocksDefaultStyles,
        siteIdentity: nextIdentity,
        homepageSettings: current.homepageSettings,
        customCss: current.customCss ?? null,
      });
      setGlobalStyles(updated);
      setStatusMessage('Site identity & icon updated');
    },
    [globalStyles]
  );

  const applyBlockStylesGlobally = useCallback(
    async (blockType: EditorBlockType, styles: EditorBlockStyles) => {
      const current = globalStyles || (await customPageEditorApi.getGlobalStyles());
      const nextDefaults = {
        ...(current.blocksDefaultStyles || {}),
        [blockType]: styles,
      };
      const updated = await customPageEditorApi.updateGlobalStyles({
        activePresetName: current.activePresetName || 'College Default',
        palette: current.palette,
        typography: current.typography,
        layout: current.layout,
        blocksDefaultStyles: nextDefaults,
        siteIdentity: current.siteIdentity,
        homepageSettings: current.homepageSettings,
        customCss: current.customCss ?? null,
      });
      setGlobalStyles(updated);
      setStatusMessage(`Applied styles globally to all ${blockType} blocks`);
    },
    [globalStyles]
  );

  const setTemplateType = useCallback((nextType: CustomTemplateType) => {
    setTemplateTypeState(nextType);
    setIsDirty(true);
  }, []);

  const setIsDefaultTemplate = useCallback((nextDefault: boolean) => {
    setIsDefaultTemplateState(nextDefault);
    setIsDirty(true);
  }, []);

  const resetTemplate = useCallback(() => {
    if (!isTemplateMode || !templateData) return;
    resetHistory(toTemplateSnapshot(templateData));
    setTemplateTypeState(templateData.templateType);
    setIsDefaultTemplateState(Boolean(templateData.isDefault));
    setSelectedBlockId(null);
    setIsDirty(false);
    setStatusMessage('Template reset to last saved version');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTemplateMode, templateData, resetHistory]);

  return {
    isTemplateMode,
    page,
    templateData,
    resetTemplate,
    templateType,
    setTemplateType,
    isDefaultTemplate,
    setIsDefaultTemplate,
    doc,
    templates,
    setTemplates,
    patterns,
    revisions,
    globalStyles,
    setGlobalStyles,
    customFieldKeys,
    loading,
    isDirty,
    isSaving,
    isPublishing,
    lastSavedAt,
    error,
    setError,
    statusMessage,
    setStatusMessage,
    selectedBlockId,
    setSelectedBlockId,
    selectedBlock,
    hoveredBlockId,
    setHoveredBlockId,
    copiedStyle,
    canUndo,
    canRedo,
    undo: () => {
      const prev = undo();
      if (prev) setIsDirty(true);
    },
    redo: () => {
      const next = redo();
      if (next) setIsDirty(true);
    },
    updateDocumentFields,
    recentBlockTypes,
    addBlockByType,
    insertDirectoryBlock,
    insertRelativeBlock,
    replaceBlockWithType,
    convertClassicToBlocks,
    insertPattern,
    updateBlock,
    updateBlockContent,
    updateBlockStyles,
    deleteBlock,
    backspaceDeleteEmptyBlock,
    duplicateBlock,
    deleteMultipleBlocks: (ids: string[]) => {
      mutateDoc((prev) => {
        let next = prev.blocks;
        for (const id of ids) {
          const found = findBlockById(next, id);
          if (!(found?.lock?.remove ?? found?.isLocked)) {
            next = removeBlockById(next, id);
          }
        }
        return { ...prev, blocks: next };
      });
      setSelectedBlockId(null);
    },
    duplicateMultipleBlocks: (ids: string[]) => {
      mutateDoc((prev) => {
        let next = prev.blocks;
        for (const id of ids) {
          next = duplicateBlockInTree(next, id);
        }
        return { ...prev, blocks: next };
      });
    },
    moveBlock,
    moveBlockTo,
    moveMultipleBlocksTo: (sourceIds: string[], targetParentId: string | null, targetIndex: number) => {
      mutateDoc((prev) => ({
        ...prev,
        blocks: moveMultipleBlocksToTargetIndex(prev.blocks, sourceIds, targetParentId, targetIndex),
      }));
    },
    transformBlock,
    ungroupBlock,
    recoverBlock,
    clipboardBlock,
    copyBlockToClipboard,
    cutBlockToClipboard,
    pasteBlockAfter,
    wrapBlockInGroup: (id: string) => {
      const { nextBlocks, newGroupId } = wrapBlockInGroupInTree(doc.blocks, id);
      if (newGroupId) {
        mutateDoc((prev) => ({ ...prev, blocks: nextBlocks }));
        setSelectedBlockId(newGroupId);
        setStatusMessage('Wrapped block inside a Group container');
      }
    },
    copyStylesFromBlock,
    pasteStylesToBlock,
    replaceAllBlocks,
    saveDraft,
    publish,
    switchToDraft: async () => {
      const targetId = activePageIdRef.current || pageId;
      if (!targetId || targetId === 'new' || isTemplateMode) return;
      try {
        setIsSaving(true);
        setError(null);
        await customPageEditorApi.unpublishPage(targetId);
        const refreshed = await customPageEditorApi.getPageById(targetId);
        setPage(refreshed);
        setStatusMessage('Page switched to Draft');
      } catch (err: any) {
        setError(err.message || 'Failed to switch page to Draft.');
      } finally {
        setIsSaving(false);
      }
    },
    restoreRevision,
    createPreviewLink,
    createPatternFromBlock,
    duplicateOrSavePattern: async (pattern: CustomPagePattern) => {
      const created = await customPageEditorApi.createPattern({
        title: `${pattern.title} (Copy)`,
        category: pattern.category,
        description: pattern.description || undefined,
        isSynced: pattern.isSynced,
        blocks: (pattern.blocks || []).map(cloneBlockWithFreshIds),
      });
      setPatterns((prev) => [created, ...prev]);
      setStatusMessage(`Saved '${created.title}' to My Patterns`);
      return created;
    },
    deletePatternItem: async (patternId: string) => {
      await customPageEditorApi.deletePattern(patternId);
      setPatterns((prev) => prev.filter((p) => p.id !== patternId));
      setStatusMessage('Pattern deleted');
    },
    renamePatternItem: async (pattern: CustomPagePattern, newTitle: string) => {
      const clean = newTitle.trim();
      if (!clean || clean === pattern.title) return pattern;
      const updated = await customPageEditorApi.updatePattern(pattern.id, {
        title: clean,
        slug: pattern.slug,
        category: pattern.category,
        description: pattern.description || undefined,
        isSynced: pattern.isSynced,
        blocks: pattern.blocks,
      });
      setPatterns((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setStatusMessage(`Renamed pattern to '${updated.title}'`);
      return updated;
    },
    groupMultipleBlocks: (ids: string[]) => {
      const { nextBlocks, newGroupId } = wrapMultipleBlocksInGroupInTree(doc.blocks, ids);
      if (newGroupId) {
        mutateDoc((prev) => ({ ...prev, blocks: nextBlocks }));
        setSelectedBlockId(newGroupId);
        setStatusMessage(`Grouped ${ids.length} blocks into a Group container`);
      }
    },
    toggleRecursiveLock: (
      id: string,
      locked: boolean,
      applyToChildren: boolean,
      lockSettings?: BlockLockSettings
    ) => {
      mutateDoc((prev) => ({
        ...prev,
        blocks: setBlockLockInTree(prev.blocks, id, locked, applyToChildren, lockSettings),
      }));
      setStatusMessage(
        locked
          ? applyToChildren
            ? 'Locked container & nested blocks'
            : 'Updated block lock'
          : 'Unlocked block'
      );
    },
    detachSyncedPattern,
    syncPatternUpdated,
    refreshGlobalStyles,
    updateSiteIdentity,
    applyBlockStylesGlobally,
  };
};
