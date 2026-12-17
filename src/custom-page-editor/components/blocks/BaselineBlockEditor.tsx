import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Image as ImageIcon,
  Layers,
  Lock,
  Sparkles,
  Code2,
  Unlink,
  Pencil,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Move,
} from 'lucide-react';
import {
  CustomFieldEntry,
  CustomPagePattern,
  CustomPageStyles,
  CustomPageTemplate,
  EditorBlock,
  EditorBlockLayout,
  EditorBlockType,
  ViewportDevice,
} from '../../types/customPageEditor.types';
import {
  buildBlockInlineStyles,
  buildEditorPositionStyle,
  getDuotoneFilterValue,
  getResponsiveVisibilityClasses,
  isVerticalStretchContainer,
  mergeButtonStateStyles,
} from './blockStyleMapper';
import { useEditorPreview } from '../workspace/EditorPreviewContext';
import { DuotoneSvgFilter, SemanticBlockWrapper } from './SemanticBlockWrapper';
import { sanitizeHtml } from '../../utils/safeHtml';
import { BLOCK_CATALOG, findCatalogEntry } from '../../constants/blockCatalog';
import { validateEditorBlock } from '../../utils/blockValidation';
import { BlockErrorBoundary } from './BlockErrorBoundary';
import { BlockBoundingControls } from './BlockBoundingControls';
import { MediaBlocksEditor } from './MediaBlocksEditor';
import { InteractiveDesignBlocksEditor } from './InteractiveDesignBlocksEditor';
import { WidgetAndEmbedBlocksEditor } from './WidgetAndEmbedBlocksEditor';
import { ThemeBlocksEditor } from './ThemeBlocksEditor';
import { RichTextEditable, applySelectionRichFormat } from './RichTextEditable';
import { MathRenderer } from '../common/MathRenderer';
import { extractFootnoteRefs } from '../../utils/richTextEnhance';
import { buildListHierarchy, getAspectRatioCss, getFocalPosition, getMediaUrl, type ListNode } from '../../utils/mediaHelpers';
import { SlashCommandMenu } from '../workspace/SlashCommandMenu';

interface BaselineBlockEditorProps {
  block: EditorBlock;
  pageTitle?: string;
  siteName?: string;
  globalStyles?: CustomPageStyles | null;
  parentLayout?: EditorBlockLayout;
  isRoot?: boolean;
  customFields?: CustomFieldEntry[];
  templates?: CustomPageTemplate[];
  patterns?: CustomPagePattern[];
  recentBlockTypes?: EditorBlockType[];
  installedDirectoryIds?: string[];
  device: ViewportDevice;
  selectedBlockId: string | null;
  multiSelectedIds?: string[];
  spotlightMode?: boolean;
  canvasToolMode?: 'edit' | 'select';
  onSelectBlock: (id: string, opts?: { shiftKey?: boolean; metaOrCtrlKey?: boolean }) => void;
  onUpdateBlock?: (id: string, partial: Partial<EditorBlock>) => void;
  onUpdateContent: (id: string, partialContent: Record<string, any>) => void;
  onQuickAddChild: (parentId: string, type: EditorBlockType) => void;
  onInsertChildAt?: (parentId: string, type: EditorBlockType, index?: number) => void;
  onDropIntoContainer?: (e: React.DragEvent, parentId: string, index: number) => boolean | void;
  onInsertRelativeBlock?: (targetId: string, type: EditorBlockType, position: 'before' | 'after') => void;
  onBackspaceEmptyBlock?: (blockId: string) => void;
  onReplaceBlockWithType?: (
    targetId: string,
    type: EditorBlockType,
    initialContent?: Record<string, any>
  ) => void;
  onInsertPattern?: (pattern: CustomPagePattern, parentId?: string | null, index?: number) => void;
  onRecoverBlock?: (id: string) => void;
  onTransformToHtml?: (id: string) => void;
  onConvertToClassic?: (id: string) => void;
  onConvertClassicToBlocks?: (id: string) => void;
  onCopyBlock?: (block: EditorBlock) => void;
  onInstallDirectoryBlock?: (pluginId: string) => void;
  onDeleteBlock?: (id: string) => void;
  onBrowseAllBlocks?: () => void;
  onOpenMediaLibrary?: (blockId: string) => void;
  onOpenTemplateEditor?: (templateId: string) => void;
  onDetachPattern?: (blockId: string) => void;
  onEditPattern?: (patternId: string) => void;
  renderBlockToolbar?: (block: EditorBlock) => React.ReactNode;
}

const CONTAINER_TYPES = new Set<EditorBlockType>([
  'GROUP',
  'ROW',
  'STACK',
  'GRID',
  'COLUMNS',
  'COLUMN',
  'BUTTONS',
  'COVER',
  'MEDIA_TEXT',
  'ACCORDION',
  'ACCORDION_ITEM',
  'DETAILS',
  'LIST',
  'GALLERY',
]);

interface ResizableImageFrameProps {
  block: EditorBlock;
  safeImg: string;
  ratio?: string;
  objectFit: React.CSSProperties['objectFit'];
  objectPosition: string;
  href: string;
  isSelected: boolean;
  onUpdateContent: (id: string, partialContent: Record<string, any>) => void;
  onOpenMediaLibrary?: (blockId: string) => void;
}

const ResizableImageFrame: React.FC<ResizableImageFrameProps> = ({
  block,
  safeImg,
  ratio,
  objectFit,
  objectPosition,
  href,
  isSelected,
  onUpdateContent,
  onOpenMediaLibrary,
}) => {
  const c = block.content || {};
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [dragSize, setDragSize] = useState<{ w: number; h: number } | null>(null);

  const startResize = (axis: 'width' | 'height', e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const imgEl = imgRef.current;
    if (!imgEl) return;
    const rect = imgEl.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = Math.max(48, Math.round(rect.width));
    const startH = Math.max(36, Math.round(rect.height));
    const aspect = startH > 0 ? startW / startH : 1.5;

    let latestW = startW;
    let latestH = startH;
    setDragSize({ w: startW, h: startH });

    const onMove = (mv: MouseEvent) => {
      if (axis === 'width') {
        latestW = Math.max(64, Math.min(1200, Math.round(startW + (mv.clientX - startX))));
        latestH = Math.max(36, Math.round(latestW / aspect));
      } else {
        latestH = Math.max(48, Math.min(900, Math.round(startH + (mv.clientY - startY))));
        latestW = startW;
      }
      setDragSize({ w: latestW, h: latestH });
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      setDragSize(null);
      onUpdateContent(
        block.id,
        axis === 'width'
          ? { width: `${latestW}px`, height: undefined }
          : { width: `${latestW}px`, height: `${latestH}px` }
      );
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const publicWidth = c.width || (c.height ? 'auto' : '100%');
  const publicHeight = c.height || (ratio ? 'auto' : undefined);
  const wrapperWidth = publicWidth === 'auto' ? undefined : publicWidth;
  const isWrapperFilled = isSelected || Boolean(dragSize);
  const resolvedImgWidth = dragSize ? '100%' : isWrapperFilled ? (publicWidth === 'auto' ? 'auto' : '100%') : publicWidth;
  const resolvedImgHeight = dragSize ? '100%' : publicHeight;

  const imageNode = safeImg ? (
    <img
      ref={imgRef}
      src={safeImg}
      alt={c.decorative ? '' : c.alt || ''}
      aria-hidden={c.decorative ? true : undefined}
      title={c.titleAttr || undefined}
      style={{
        borderRadius: block.styles?.border?.radius || '12px',
        objectFit: objectFit,
        objectPosition,
        aspectRatio: dragSize ? undefined : ratio ? ratio.replace(':', ' / ') : undefined,
        width: resolvedImgWidth,
        height: resolvedImgHeight,
        maxWidth: '100%',
        display: 'block',
      }}
    />
  ) : (
    <div
      style={{
        width: '100%',
        minHeight: publicHeight || '176px',
        height: publicHeight || '100%',
      }}
      className="w-full h-full rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center gap-2.5 text-slate-500 p-4"
    >
      <ImageIcon className="w-8 h-8 text-slate-400" />
      <span className="text-xs font-medium text-center">Upload or pick an image for this block</span>
      {onOpenMediaLibrary && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenMediaLibrary(block.id);
          }}
          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
        >
          Open Media Library
        </button>
      )}
    </div>
  );

  const linkedImage = href && !block.isLocked ? (
    <a href={href} onClick={(e) => e.preventDefault()} className="block">
      {imageNode}
    </a>
  ) : (
    imageNode
  );

  if (!isWrapperFilled) {
    return linkedImage;
  }

  return (
    <div
      className={`relative max-w-full ${publicWidth === 'auto' ? 'inline-block' : ''}`}
      style={dragSize ? { width: dragSize.w, height: dragSize.h } : { width: wrapperWidth }}
    >
      {linkedImage}

      {isSelected && safeImg && !block.isLocked && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              window.dispatchEvent(
                new CustomEvent('cpe-open-image-editor', { detail: { blockId: block.id } })
              );
            }}
            className="absolute top-2 right-2 px-2 py-1 rounded-md bg-slate-900/90 text-white text-[10px] font-semibold shadow z-10"
          >
            Edit Image
          </button>
          {/* WP 7.2 Right & Bottom Circular Resize Handles */}
          <span
            role="slider"
            aria-label="Resize image width"
            aria-valuenow={dragSize?.w ?? 0}
            tabIndex={-1}
            onMouseDown={(e) => startResize('width', e)}
            title="Drag to resize width"
            className="absolute top-1/2 -right-2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ew-resize z-20 hover:scale-110 transition-transform"
          />
          <span
            role="slider"
            aria-label="Resize image height"
            aria-valuenow={dragSize?.h ?? 0}
            tabIndex={-1}
            onMouseDown={(e) => startResize('height', e)}
            title="Drag to resize height"
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ns-resize z-20 hover:scale-110 transition-transform"
          />
          {dragSize && (
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-slate-900/90 text-white text-[10px] font-mono shadow z-20 pointer-events-none">
              {dragSize.w} × {dragSize.h}
            </span>
          )}
        </>
      )}
    </div>
  );
};

export const BaselineBlockEditor: React.FC<BaselineBlockEditorProps> = ({
  block,
  pageTitle,
  siteName,
  globalStyles,
  parentLayout,
  isRoot = true,
  customFields = [],
  templates = [],
  patterns = [],
  recentBlockTypes,
  installedDirectoryIds,
  device,
  selectedBlockId,
  multiSelectedIds = [],
  spotlightMode = false,
  canvasToolMode = 'edit',
  onSelectBlock,
  onUpdateBlock,
  onUpdateContent,
  onQuickAddChild,
  onInsertChildAt,
  onDropIntoContainer,
  onInsertRelativeBlock,
  onBackspaceEmptyBlock,
  onReplaceBlockWithType,
  onInsertPattern,
  onRecoverBlock,
  onTransformToHtml,
  onConvertToClassic,
  onConvertClassicToBlocks,
  onCopyBlock,
  onInstallDirectoryBlock,
  onDeleteBlock,
  onBrowseAllBlocks,
  onOpenMediaLibrary,
  onOpenTemplateEditor,
  onDetachPattern,
  onEditPattern,
  renderBlockToolbar,
}) => {
  const [emptyInserterOpen, setEmptyInserterOpen] = useState(false);
  const [nestedInserterOpen, setNestedInserterOpen] = useState(false);
  const [accordionItemOpen, setAccordionItemOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const { buttonPreview, documentBlocks } = useEditorPreview();
  const [betweenChildIdx, setBetweenChildIdx] = useState<number | null>(null);
  const [childDragIdx, setChildDragIdx] = useState<number | null>(null);
  const [resizeModeActive, setResizeModeActive] = useState(false);
  const [isTypingInside, setIsTypingInside] = useState(false);

  const isSelected = selectedBlockId === block.id;

  useEffect(() => {
    if (!isSelected) {
      setResizeModeActive(false);
      setIsTypingInside(false);
    }
  }, [isSelected]);

  useEffect(() => {
    const onToggleResize = (ev: Event) => {
      const detail = (ev as CustomEvent<{ blockId: string; active: boolean }>).detail;
      if (detail?.blockId === block.id) {
        const next = Boolean(detail.active);
        setResizeModeActive(next);
        if (next) setIsTypingInside(false);
      }
    };
    window.addEventListener('cpe-toggle-resize', onToggleResize);
    return () => window.removeEventListener('cpe-toggle-resize', onToggleResize);
  }, [block.id]);
  const isMultiSelected = multiSelectedIds.length > 1 && multiSelectedIds.includes(block.id);
  const hasLock = Boolean(block.isLocked || block.lock?.move || block.lock?.remove);
  const visibilityCls = getResponsiveVisibilityClasses(block);
  const inlineStyles = {
    ...buildBlockInlineStyles(block, globalStyles, parentLayout),
    ...buildEditorPositionStyle(block, device, isRoot),
  };
  const isContainer = CONTAINER_TYPES.has(block.type);
  const entry = findCatalogEntry(block.type);
  const validationIssue = validateEditorBlock(block, installedDirectoryIds);
  const isNestableContainer = ['GROUP', 'ROW', 'STACK', 'COLUMN', 'GRID', 'BUTTONS', 'ACCORDION_ITEM', 'DETAILS'].includes(block.type);

  const renderChildList = (children: EditorBlock[]) => (
    <>
      {children.map((child) => (
        <BaselineBlockEditor
          key={child.id}
          block={child}
          pageTitle={pageTitle}
          siteName={siteName}
          globalStyles={globalStyles}
          parentLayout={block.layout}
          isRoot={false}
          customFields={customFields}
          templates={templates}
          patterns={patterns}
          recentBlockTypes={recentBlockTypes}
          installedDirectoryIds={installedDirectoryIds}
          device={device}
          selectedBlockId={selectedBlockId}
          multiSelectedIds={multiSelectedIds}
          spotlightMode={spotlightMode}
          onSelectBlock={onSelectBlock}
          onUpdateBlock={onUpdateBlock}
          onUpdateContent={onUpdateContent}
          onQuickAddChild={onQuickAddChild}
          onInsertChildAt={onInsertChildAt}
          onDropIntoContainer={onDropIntoContainer}
          onInsertRelativeBlock={onInsertRelativeBlock}
          onBackspaceEmptyBlock={onBackspaceEmptyBlock}
          onReplaceBlockWithType={onReplaceBlockWithType}
          onInsertPattern={onInsertPattern}
          onRecoverBlock={onRecoverBlock}
          onTransformToHtml={onTransformToHtml}
          onConvertToClassic={onConvertToClassic}
          onConvertClassicToBlocks={onConvertClassicToBlocks}
          onCopyBlock={onCopyBlock}
          onInstallDirectoryBlock={onInstallDirectoryBlock}
          onDeleteBlock={onDeleteBlock}
          onBrowseAllBlocks={onBrowseAllBlocks}
          onOpenMediaLibrary={onOpenMediaLibrary}
          onOpenTemplateEditor={onOpenTemplateEditor}
          onDetachPattern={onDetachPattern}
          onEditPattern={onEditPattern}
          renderBlockToolbar={renderBlockToolbar}
        />

      ))}
      {onDropIntoContainer && children.length > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setChildDragIdx(children.length);
          }}
          onDragLeave={() => setChildDragIdx((cur) => (cur === children.length ? null : cur))}
          onDrop={(e) => {
            setChildDragIdx(null);
            onDropIntoContainer(e, block.id, children.length);
          }}
          className="group/cadd absolute bottom-1 right-1 z-30 flex items-center justify-center"
        >
          <button
            type="button"
            onClick={() => setBetweenChildIdx(betweenChildIdx === -1 ? null : -1)}
            title="Add block inside"
            className={`cpe-hover-only w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow opacity-0 group-hover/blk:opacity-100 focus:opacity-100 transition ${
              childDragIdx === children.length ? 'opacity-100 ring-2 ring-blue-300' : ''
            }`}
          >
            <Plus className="w-3 h-3" />
          </button>
          {betweenChildIdx === -1 && (
            <div className="absolute bottom-7 right-0 z-50">
              <SlashCommandMenu
                recentBlockTypes={recentBlockTypes}
                patterns={patterns}
                onSelectPattern={(pat) => onInsertPattern?.(pat, block.id, children.length)}
                onBrowseAll={onBrowseAllBlocks}
                onSelect={(type) => {
                  onInsertChildAt?.(block.id, type, children.length);
                  setBetweenChildIdx(null);
                }}
                onClose={() => setBetweenChildIdx(null)}
              />
            </div>
          )}
        </div>
      )}
    </>
  );

  const renderInner = () => {
    const c = block.content || {};

    switch (block.type) {
      case 'HEADING': {
        const level = Math.min(6, Math.max(1, Number(c.level || 2)));
        const tag = (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6');
        const defaultSizes: Record<number, string> = {
          1: '2.25rem',
          2: '1.75rem',
          3: '1.375rem',
          4: '1.125rem',
          5: '1rem',
          6: '0.875rem',
        };
        return (
          <RichTextEditable
            blockId={block.id}
            tagName={tag}
            richText={c.richText}
            plainText={c.text ?? ''}
            placeholder="Heading text..."
            singleLine
            onChange={(richText, text) => onUpdateContent(block.id, { richText, text })}
            onEnterNext={() => onInsertRelativeBlock?.(block.id, 'PARAGRAPH', 'after')}
            style={{
              fontSize: inlineStyles.fontSize || defaultSizes[level],
              fontWeight: inlineStyles.fontWeight || '700',
              fontStyle: inlineStyles.fontStyle,
              textDecoration: inlineStyles.textDecoration,
              textTransform: inlineStyles.textTransform,
              letterSpacing: inlineStyles.letterSpacing,
              writingMode: inlineStyles.writingMode,
              lineHeight: inlineStyles.lineHeight,
              textIndent: inlineStyles.textIndent,
              textShadow: inlineStyles.textShadow,
              textWrap: (inlineStyles as any).textWrap,
              textAlign: inlineStyles.textAlign,
              color: inlineStyles.color || 'inherit',
              fontFamily: inlineStyles.fontFamily || globalStyles?.typography?.headingFont,
            }}
            className="tracking-tight leading-tight rounded focus:ring-2 focus:ring-blue-400/40"
          />
        );
      }

      case 'TEXT_BLOCK':
      case 'PARAGRAPH': {
        const paraText = String(c.text ?? '');
        const isEmptyPara = !paraText.trim() && !String(c.richText || '').replace(/<[^>]*>/g, '').trim();
        const slashQuery = paraText.startsWith('/') && !paraText.includes('\n') ? paraText.slice(1) : null;
        const slashMatches =
          slashQuery !== null
            ? BLOCK_CATALOG.filter(
                (b) =>
                  !slashQuery.trim() ||
                  b.label.toLowerCase().includes(slashQuery.trim().toLowerCase()) ||
                  b.keywords.some((k) => k.toLowerCase().includes(slashQuery.trim().toLowerCase()))
              )
            : [];

        const slashInitialContent = (type: EditorBlockType): Record<string, any> | undefined => {
          if (type === 'HEADING' && slashQuery) {
            const m = /^h([1-6])$/i.exec(slashQuery.trim());
            if (m) return { level: Number(m[1]) };
          }
          return undefined;
        };

        return (
          <div
            className="relative"
            onKeyDown={(e) => {
              if (slashQuery !== null && e.key === 'Escape') {
                e.preventDefault();
                onUpdateContent(block.id, { text: '', richText: '' });
              } else if (slashQuery !== null && e.key === 'Enter' && !e.shiftKey && slashMatches.length > 0 && onReplaceBlockWithType) {
                e.preventDefault();
                const remainingText = paraText.replace(/^\/\S*\s*/, '').trim();
                if (remainingText) {
                  onUpdateContent(block.id, { text: remainingText, richText: '' });
                  onInsertRelativeBlock?.(block.id, slashMatches[0].type, 'after');
                } else {
                  onReplaceBlockWithType(
                    block.id,
                    slashMatches[0].type,
                    slashInitialContent(slashMatches[0].type)
                  );
                }
              }
            }}
          >
            <RichTextEditable
              blockId={block.id}
              tagName="p"
              richText={c.richText}
              plainText={paraText}
              placeholder="Type text, / to choose a block, or click +"
              onChange={(richText, text) => {
                const trimmed = text.trimStart();
                const markdownHeading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
                if (markdownHeading && !text.includes('\n') && onReplaceBlockWithType) {
                  onReplaceBlockWithType(block.id, 'HEADING', {
                    text: markdownHeading[2],
                    richText: '',
                    level: markdownHeading[1].length,
                  });
                  return;
                }
                const bulletMatch = /^[-*]\s+(.*)$/.exec(trimmed);
                if (bulletMatch && !text.includes('\n') && onReplaceBlockWithType) {
                  onReplaceBlockWithType(block.id, 'LIST', {
                    ordered: false,
                    listStyleType: 'disc',
                  });
                  return;
                }
                const orderedMatch = /^1\.\s+(.*)$/.exec(trimmed);
                if (orderedMatch && !text.includes('\n') && onReplaceBlockWithType) {
                  onReplaceBlockWithType(block.id, 'LIST', {
                    ordered: true,
                    listStyleType: 'decimal',
                  });
                  return;
                }
                const quoteMatch = /^>\s+(.*)$/.exec(trimmed);
                if (quoteMatch && !text.includes('\n') && onReplaceBlockWithType) {
                  onReplaceBlockWithType(block.id, 'QUOTE', {
                    text: quoteMatch[1],
                    richText: '',
                  });
                  return;
                }
                if (trimmed === '```' && onReplaceBlockWithType) {
                  onReplaceBlockWithType(block.id, 'CODE', {
                    code: '',
                    text: '',
                    richText: '',
                  });
                  return;
                }
                if (/^---+$/.test(trimmed) && onReplaceBlockWithType) {
                  onReplaceBlockWithType(block.id, 'SEPARATOR', {
                    styleVariant: 'default',
                  });
                  return;
                }
                onUpdateContent(block.id, { richText, text });
                if (emptyInserterOpen) setEmptyInserterOpen(false);
              }}
              onEnterNext={() => onInsertRelativeBlock?.(block.id, 'PARAGRAPH', 'after')}
              onBackspaceEmpty={() => onBackspaceEmptyBlock?.(block.id)}
              onSlashInput={(q) => {
                if (q !== null && emptyInserterOpen) setEmptyInserterOpen(false);
              }}
              style={{
                textIndent: inlineStyles.textIndent,
                textShadow: inlineStyles.textShadow,
                textWrap: (inlineStyles as any).textWrap,
                columnCount: inlineStyles.columnCount as any,
                columnGap: inlineStyles.columnGap,
                textAlign: inlineStyles.textAlign,
              }}
              className={`whitespace-pre-line rounded focus:ring-2 focus:ring-blue-400/40 ${
                isEmptyPara ? 'pr-8' : ''
              } ${
                block.styles?.typography?.dropCap
                  ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:leading-none'
                  : ''
              }`}
            />

            {isEmptyPara && !block.isLocked && (
              <div className="absolute right-1 top-1 z-20" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setEmptyInserterOpen((v) => !v)}
                  title="Add block (or type /)"
                  className="w-6 h-6 rounded-md bg-slate-900 hover:bg-blue-600 text-white flex items-center justify-center shadow transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                {emptyInserterOpen && (
                  <div className="absolute right-0 mt-1.5 z-50">
                    <SlashCommandMenu
                      recentBlockTypes={recentBlockTypes}
                      patterns={patterns}
                      onSelectPattern={(pat) => onInsertPattern?.(pat)}
                      onBrowseAll={onBrowseAllBlocks}
                      onSelect={(type) => {
                        if (onReplaceBlockWithType) {
                          onReplaceBlockWithType(block.id, type);
                        } else {
                          onInsertRelativeBlock?.(block.id, type, 'after');
                        }
                        setEmptyInserterOpen(false);
                      }}
                      onClose={() => setEmptyInserterOpen(false)}
                    />
                  </div>
                )}
              </div>
            )}

            {isSelected && slashQuery !== null && onReplaceBlockWithType && (
              <div className="absolute left-0 top-full mt-1 z-50" onClick={(e) => e.stopPropagation()}>
                <SlashCommandMenu
                  hideSearchInput
                  externalQuery={slashQuery}
                  recentBlockTypes={recentBlockTypes}
                  patterns={patterns}
                  onSelectPattern={(pat) => onInsertPattern?.(pat)}
                  onBrowseAll={onBrowseAllBlocks}
                  onSelect={(type) => {
                    const remainingText = paraText.replace(/^\/\S*\s*/, '').trim();
                    if (remainingText) {
                      onUpdateContent(block.id, { text: remainingText, richText: '' });
                      onInsertRelativeBlock?.(block.id, type, 'after');
                    } else {
                      onReplaceBlockWithType(block.id, type, slashInitialContent(type));
                    }
                  }}
                  onClose={() => onUpdateContent(block.id, { text: '' })}
                />
              </div>
            )}
          </div>
        );
      }

      case 'QUOTE':
      case 'PULLQUOTE':
        return (
          <blockquote
            className={
              block.type === 'PULLQUOTE'
                ? 'border-y-2 py-6 px-4 text-center italic space-y-2 my-4'
                : 'border-l-4 pl-5 py-2 italic space-y-2'
            }
            style={{ borderColor: globalStyles?.palette?.primary || '#1d4ed8' }}
          >
            <RichTextEditable
              blockId={block.id}
              tagName="p"
              richText={c.richText}
              plainText={c.text ?? ''}
              placeholder="Write quote..."
              onChange={(richText, text) => onUpdateContent(block.id, { richText, text })}
              className={
                block.type === 'PULLQUOTE'
                  ? 'w-full text-center text-xl font-medium leading-relaxed'
                  : 'w-full text-lg'
              }
            />
            {(c.citation || isSelected) && (
              <input
                type="text"
                value={c.citation ?? ''}
                placeholder="— Citation / Author"
                onChange={(e) => onUpdateContent(block.id, { citation: e.target.value })}
                className={
                  block.type === 'PULLQUOTE'
                    ? 'block w-full bg-transparent text-center text-xs uppercase tracking-wider not-italic opacity-75 outline-none'
                    : 'block w-full bg-transparent text-sm not-italic opacity-75 outline-none'
                }
              />
            )}
          </blockquote>
        );

      case 'CLASSIC':
        return (
          <div className={`relative rounded ${isSelected ? 'ring-2 ring-blue-400/40' : ''}`}>
            {isSelected && onConvertClassicToBlocks && !block.isLocked && (
              <div className="absolute right-1 top-1 z-20 flex items-center gap-1.5 rounded-md border border-slate-200 bg-white/95 px-1.5 py-0.5 shadow-sm">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Classic Editor
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onConvertClassicToBlocks(block.id);
                  }}
                  className="rounded border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Convert to blocks
                </button>
              </div>
            )}
            <RichTextEditable
              blockId={block.id}
              tagName="div"
              multiline
              richText={c.html}
              plainText={c.text ?? ''}
              placeholder="Write Classic content..."
              disabled={block.isLocked}
              onChange={(richText, text) => onUpdateContent(block.id, { html: richText, text })}
              className="w-full whitespace-pre-line rounded outline-none focus:ring-2 focus:ring-blue-400/40"
            />
          </div>
        );

      case 'FOOTNOTES': {
        const refs = extractFootnoteRefs(documentBlocks || []);
        const legacyNotes: string[] = Array.isArray(c.items) ? c.items : [];
        if (refs.length > 0) {
          return (
            <div className="rounded-lg p-3 border border-slate-200 bg-slate-50">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Footnotes (collected automatically)
              </div>
              <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
                {refs.map((ref, idx) => (
                  <li key={ref.id}>
                    <span className="mr-1">{ref.text || '(Empty footnote)'}</span>
                    <span className="text-[10px] text-slate-400">[{idx + 1}]</span>
                  </li>
                ))}
              </ol>
            </div>
          );
        }
        if (legacyNotes.length > 0) {
          return (
            <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700 rounded-lg p-3 border border-slate-200 bg-slate-50">
              {legacyNotes.map((item, idx) => (
                <li key={idx}>
                  <input
                    type="text"
                    value={item}
                    disabled={block.isLocked}
                    onChange={(e) => {
                      const next = [...legacyNotes];
                      next[idx] = e.target.value;
                      onUpdateContent(block.id, { items: next });
                    }}
                    className="w-full bg-transparent outline-none"
                  />
                </li>
              ))}
            </ol>
          );
        }
        return (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-[11px] text-slate-500">
            Footnotes are added from the inline text toolbar (More menu → Footnotes). They are collected and numbered here.
          </div>
        );
      }

      case 'DETAILS': {
        const children = block.children || [];
        return (
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="px-3 py-2.5 bg-slate-50 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDetailsOpen((v) => !v);
                }}
                title={detailsOpen ? 'Collapse details' : 'Expand details'}
                className="text-slate-500 hover:text-slate-900 shrink-0"
              >
                {detailsOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={c.summary || ''}
                disabled={block.isLocked}
                placeholder="Write summary..."
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => onUpdateContent(block.id, { summary: e.target.value })}
                className="flex-1 bg-transparent font-semibold text-sm text-slate-800 outline-none"
              />
              {c.name && (
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 font-mono">
                  name={c.name}
                </span>
              )}
            </div>
            {detailsOpen && (
              <div className="p-3 border-t border-slate-100">
                {children.length > 0 ? (
                  <div className="space-y-2">{renderChildList(children)}</div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAddChild(block.id, 'PARAGRAPH');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <Plus className="w-3 h-3" /> Add content block
                  </button>
                )}
              </div>
            )}
          </div>
        );
      }

      case 'CODE':
      case 'PREFORMATTED':
      case 'POETRY': {
        const isCode = block.type === 'CODE';
        const isPoetry = block.type === 'POETRY';
        const plain = isCode ? (c.code ?? c.text ?? '') : (c.text ?? '');
        const rich = isCode ? c.richText : c.richText;
        return (
          <RichTextEditable
            blockId={block.id}
            tagName="pre"
            multiline
            richText={rich}
            plainText={plain}
            placeholder={isCode ? 'Write code...' : isPoetry ? 'Write poetry...' : 'Write preformatted text...'}
            disabled={block.isLocked}
            onChange={(richText, text) =>
              isCode
                ? onUpdateContent(block.id, { richText, code: text, text })
                : onUpdateContent(block.id, { richText, text })
            }
            style={{
              fontFamily:
                inlineStyles.fontFamily || (isPoetry ? 'Georgia, serif' : 'ui-monospace, SFMono-Regular, Menlo, monospace'),
              fontSize: inlineStyles.fontSize,
              lineHeight: inlineStyles.lineHeight,
              letterSpacing: inlineStyles.letterSpacing,
              color: inlineStyles.color,
              textAlign: inlineStyles.textAlign,
              textShadow: inlineStyles.textShadow,
              columnCount: inlineStyles.columnCount as any,
              columnGap: inlineStyles.columnGap,
              whiteSpace: 'pre-wrap',
              tabSize: 2,
            }}
            className={`w-full min-h-[4rem] rounded-lg p-3 text-sm outline-none overflow-x-auto ${
              isCode && !block.styles?.color?.background && !block.styles?.color?.text
                ? 'bg-slate-900 text-emerald-300'
                : isCode
                  ? 'bg-transparent'
                  : 'bg-slate-50 text-slate-700 border border-slate-200'
            }`}
          />
        );
      }

      case 'MATH': {
        const fmt = c.format === 'mathml' ? 'mathml' : 'latex';
        return (
          <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-1.5">
              {[
                { id: 'latex', label: 'LaTeX' },
                { id: 'mathml', label: 'MathML' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateContent(block.id, { format: f.id });
                  }}
                  className={`px-2 py-1 rounded-md border text-[10px] font-bold ${
                    fmt === f.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={c.expression || ''}
              disabled={block.isLocked}
              placeholder={fmt === 'mathml' ? '<math>...</math>' : 'E = mc^2'}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onUpdateContent(block.id, { expression: e.target.value })}
              className="w-full rounded border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-800 outline-none focus:border-blue-500"
            />
            <div className="rounded-lg border border-slate-100 bg-white p-2 min-h-[2.5rem] flex items-center justify-center">
              <MathRenderer expression={c.expression || ''} format={fmt} displayMode />
            </div>
          </div>
        );
      }

      case 'BUTTON': {
        const previewState = buttonPreview[block.id];
        const effStyles =
          previewState && previewState !== 'default'
            ? mergeButtonStateStyles(block.styles, block.buttonStates?.[previewState])
            : block.styles;
        const hasStateBg = Boolean(previewState && previewState !== 'default' && effStyles?.color?.background);
        const isOutline = c.variant === 'outline' && !hasStateBg;
        const btnTextColor = isOutline
          ? globalStyles?.palette?.primary || '#1d4ed8'
          : effStyles?.color?.text || '#ffffff';
        const btnWidth = effStyles?.dimensions?.width;
        const btnMinHeight = effStyles?.dimensions?.minHeight;
        const commitBtnDimension = (key: 'width' | 'minHeight', val: string | undefined) => {
          onUpdateBlock?.(block.id, {
            styles: {
              ...block.styles,
              dimensions: {
                ...block.styles?.dimensions,
                [key]: val,
              },
            },
          });
        };
        return (
          <div className="relative inline-block group/btn">
            <div
              className={`inline-flex items-center justify-center px-6 py-3 text-sm font-bold transition hover:opacity-90 shadow-xs cursor-text ${
                isOutline ? 'border-2 border-blue-600 text-blue-700 bg-transparent' : ''
              }`}
              style={
                isOutline
                  ? {
                      color: btnTextColor,
                      borderColor: btnTextColor,
                      borderRadius: effStyles?.border?.radius || '10px',
                      width: btnWidth || undefined,
                      minHeight: btnMinHeight || undefined,
                    }
                  : {
                      backgroundColor: effStyles?.color?.background || globalStyles?.palette?.primary || '#1d4ed8',
                      color: btnTextColor,
                      borderRadius: effStyles?.border?.radius || '10px',
                      width: btnWidth || undefined,
                      minHeight: btnMinHeight || undefined,
                    }
              }
            >
              <RichTextEditable
                blockId={block.id}
                tagName="span"
                richText={c.richText}
                plainText={c.text || 'Learn More'}
                placeholder="Learn More"
                singleLine
                onChange={(richText, text) => onUpdateContent(block.id, { richText, text })}
                className="text-center"
              />
            </div>
            {isSelected && !block.isLocked && onUpdateBlock && (
              <>
                <span
                  role="slider"
                  aria-label="Resize button width"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    commitBtnDimension('width', undefined);
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const pill = e.currentTarget.previousElementSibling as HTMLElement | null;
                    if (!pill) return;
                    const startX = e.clientX;
                    const startW = pill.getBoundingClientRect().width || 120;
                    let latest = Math.round(startW);
                    const onMove = (mv: MouseEvent) => {
                      latest = Math.max(72, Math.min(640, Math.round(startW + (mv.clientX - startX))));
                      pill.style.width = `${latest}px`;
                    };
                    const onUp = () => {
                      window.removeEventListener('mousemove', onMove);
                      window.removeEventListener('mouseup', onUp);
                      commitBtnDimension('width', `${latest}px`);
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                  }}
                  title="Drag to resize button width (double-click to reset)"
                  className="absolute top-1/2 -right-2 -translate-y-1/2 w-3 h-3 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ew-resize z-20"
                />
                <span
                  role="slider"
                  aria-label="Resize button height"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    commitBtnDimension('minHeight', undefined);
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const pill = e.currentTarget.parentElement?.firstElementChild as HTMLElement | null;
                    if (!pill) return;
                    const startY = e.clientY;
                    const startH = pill.getBoundingClientRect().height || 40;
                    let latest = Math.round(startH);
                    const onMove = (mv: MouseEvent) => {
                      latest = Math.max(28, Math.min(160, Math.round(startH + (mv.clientY - startY))));
                      pill.style.minHeight = `${latest}px`;
                    };
                    const onUp = () => {
                      window.removeEventListener('mousemove', onMove);
                      window.removeEventListener('mouseup', onUp);
                      commitBtnDimension('minHeight', `${latest}px`);
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                  }}
                  title="Drag to resize button height (double-click to reset)"
                  className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ns-resize z-20"
                />
              </>
            )}
          </div>
        );
      }

      case 'SEPARATOR': {
        const variant = c.styleVariant || 'default';
        const align = c.align || 'left';
        const sepColor = block.styles?.color?.text || '#cbd5e1';
        const width = align === 'center' ? '60%' : '100%';
        return (
          <hr
            className={`my-2 ${
              variant === 'dots'
                ? 'border-t-4 border-dotted'
                : variant === 'wide'
                  ? 'border-t-4'
                  : 'border-t-2'
            }`}
            style={{
              borderColor: sepColor,
              width,
              marginLeft: align === 'center' ? 'auto' : align === 'right' ? 'auto' : '0',
              marginRight: align === 'center' ? 'auto' : '0',
            }}
          />
        );
      }

      case 'SPACER': {
        const spacerHeight = c.height || '48px';
        return (
          <div className="relative w-full" style={{ height: spacerHeight }}>
            <div
              style={{ height: spacerHeight }}
              className={`cpe-hover-only pointer-events-none absolute inset-0 flex items-center justify-center rounded border border-dashed border-blue-400/70 bg-blue-50/20 text-[11px] font-medium text-blue-500 transition-opacity ${
                isSelected ? 'opacity-100' : 'opacity-0 group-hover/blk:opacity-100'
              }`}
            >
              Spacer ({spacerHeight})
            </div>
            {isSelected && !block.isLocked && (
              <span
                role="slider"
                aria-label="Resize spacer height"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const startY = e.clientY;
                  const startH = parseInt(String(spacerHeight).replace(/[^0-9]/g, ''), 10) || 48;
                  let latest = startH;
                  const onMove = (mv: MouseEvent) => {
                    latest = Math.max(16, Math.min(480, Math.round(startH + (mv.clientY - startY))));
                    const el = e.currentTarget as HTMLElement;
                    el.parentElement?.style && (el.parentElement.style.height = `${latest}px`);
                  };
                  const onUp = () => {
                    window.removeEventListener('mousemove', onMove);
                    window.removeEventListener('mouseup', onUp);
                    onUpdateContent(block.id, { height: `${latest}px` });
                  };
                  window.addEventListener('mousemove', onMove);
                  window.addEventListener('mouseup', onUp);
                }}
                title="Drag to resize height"
                className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ns-resize z-20"
              />
            )}
          </div>
        );
      }

      case 'MORE':
        return (
          <div className="my-2 flex items-center gap-3 text-[11px] font-semibold text-blue-700">
            <div className="flex-1 border-t border-dashed border-blue-400" />
            <input
              type="text"
              value={c.text ?? 'Read more'}
              disabled={block.isLocked}
              onChange={(e) => onUpdateContent(block.id, { text: e.target.value })}
              className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-center w-28 outline-none"
            />
            <div className="flex-1 border-t border-dashed border-blue-400" />
          </div>
        );

      case 'PAGE_BREAK':
        return (
          <div className="my-2 flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <div className="flex-1 border-t border-dashed border-slate-300" />
            <span>{c.label || 'Page Break'}</span>
            <div className="flex-1 border-t border-dashed border-slate-300" />
          </div>
        );

      case 'IMAGE': {
        const safeImg = getMediaUrl(c.url);
        const ratio = getAspectRatioCss(c.aspectRatio);
        const objectFit = c.objectFit || 'cover';
        const objectPosition = getFocalPosition(c.focalPoint);
        const linkType = c.linkType || 'none';
        const href =
          linkType === 'custom'
            ? getMediaUrl(c.linkUrl)
            : linkType === 'media' || linkType === 'attachment'
            ? safeImg
            : '';
        const imgAlign = block.styles?.align || 'none';
        const figureAlignCls =
          imgAlign === 'center'
            ? 'mx-auto text-center flex flex-col items-center'
            : imgAlign === 'right'
              ? 'ml-auto text-right flex flex-col items-end'
              : imgAlign === 'left'
                ? 'mr-auto text-left flex flex-col items-start'
                : 'w-full';
        const captionVisible = Boolean(c.showCaption || c.caption || c.captionHtml);
        return (
          <figure className={`space-y-2 ${figureAlignCls}`}>
            <ResizableImageFrame
              block={block}
              safeImg={safeImg}
              ratio={ratio}
              objectFit={objectFit}
              objectPosition={objectPosition}
              href={href}
              isSelected={selectedBlockId === block.id}
              onUpdateContent={onUpdateContent}
              onOpenMediaLibrary={onOpenMediaLibrary}
            />
            {captionVisible && (
              <figcaption
                className="relative text-xs text-center opacity-75"
                onClick={(e) => e.stopPropagation()}
              >
                <RichTextEditable
                  blockId={`${block.id}-caption`}
                  tagName="div"
                  richText={c.captionHtml}
                  plainText={c.caption || ''}
                  placeholder="Write caption..."
                  disabled={block.isLocked}
                  onChange={(richText, text) =>
                    onUpdateContent(block.id, { captionHtml: richText, caption: text })
                  }
                  className="w-full text-center rounded focus:ring-2 focus:ring-blue-400/40"
                />
                {!block.isLocked && (
                  <button
                    type="button"
                    title="Remove caption"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateContent(block.id, { showCaption: false, caption: '', captionHtml: '' });
                    }}
                    className="cpe-hover-only absolute -right-4 top-0 text-[11px] text-slate-400 hover:text-red-500 opacity-0 group-hover/blk:opacity-100"
                  >
                    ×
                  </button>
                )}
              </figcaption>
            )}
            {!captionVisible && !block.isLocked && safeImg && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateContent(block.id, { showCaption: true });
                }}
                className="cpe-hover-only absolute bottom-1 right-1 text-[10px] font-semibold text-blue-600 hover:underline opacity-0 group-hover/blk:opacity-100"
              >
                + Add caption
              </button>
            )}
          </figure>
        );
      }

      case 'CUSTOM_HTML':
        return (
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <Code2 className="w-3 h-3" /> Sanitized HTML Preview
            </div>
            <div
              className="rounded-lg border border-slate-200 p-3 bg-white"
              // Verified sanitized via DOMPurify in utils/safeHtml.ts
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.html) }}
            />
          </div>
        );

      case 'SYNCED_PATTERN': {
        const pid = block.patternId || c.patternId;
        return (
          <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50/40 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                <Layers className="w-4 h-4" /> Synced Pattern: {block.label || c.title || 'Reusable Pattern'}
              </span>
              <div className="flex items-center gap-1.5">
                {pid && onEditPattern && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditPattern(pid);
                    }}
                    className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white border border-indigo-200 hover:border-indigo-400 text-indigo-700 font-semibold"
                  >
                    <Pencil className="w-3 h-3" /> Edit Pattern
                  </button>
                )}
                {onDetachPattern && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDetachPattern(block.id);
                    }}
                    className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                  >
                    <Unlink className="w-3 h-3" /> Detach
                  </button>
                )}
              </div>
            </div>
            {Array.isArray(block.resolvedBlocks) && block.resolvedBlocks.length > 0 && (
              <div className="space-y-2 opacity-90 pointer-events-none">
                {renderChildList(block.resolvedBlocks)}
              </div>
            )}
          </div>
        );
      }

      // Media Blocks
      case 'COVER':
      case 'GALLERY':
      case 'MEDIA_TEXT':
      case 'VIDEO':
      case 'AUDIO':
      case 'FILE':
      case 'ICON':
      case 'PLAYLIST':
        return (
          <MediaBlocksEditor
            block={block}
            globalStyles={globalStyles}
            onUpdateContent={onUpdateContent}
            onUpdateBlock={onUpdateBlock}
            onSelectBlock={onSelectBlock}
            selectedBlockId={selectedBlockId}
            onDeleteBlock={onDeleteBlock}
            onOpenMediaLibrary={onOpenMediaLibrary}
            onQuickAddChild={onQuickAddChild}
            renderChildBlocks={renderChildList}
          />
        );

      case 'ACCORDION': {
        const itemChildren = (block.children || []).filter((ch) => ch.type === 'ACCORDION_ITEM');
        if (itemChildren.length === 0 && Array.isArray(c.items)) {
          return (
            <InteractiveDesignBlocksEditor
              block={block}
              onUpdateContent={onUpdateContent}
              renderChildBlocks={renderChildList}
            />
          );
        }
        return (
          <div className="space-y-2.5">
            {itemChildren.length > 0 ? (
              renderChildList(itemChildren)
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickAddChild(block.id, 'ACCORDION_ITEM');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Plus className="w-3 h-3" /> Add Accordion Item
              </button>
            )}
          </div>
        );
      }

      case 'ACCORDION_ITEM': {
        return (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAccordionItemOpen((v) => !v);
                }}
                title={accordionItemOpen ? 'Collapse item' : 'Expand item'}
                className="text-slate-500 hover:text-slate-900 shrink-0"
              >
                {accordionItemOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={c.title || ''}
                disabled={block.isLocked}
                placeholder="Accordion heading"
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => onUpdateContent(block.id, { title: e.target.value })}
                className="flex-1 bg-transparent font-semibold text-sm text-slate-800 outline-none"
              />
              {!block.isLocked && onDeleteBlock && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteBlock(block.id);
                  }}
                  title="Remove Accordion Item"
                  className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"
                >
                  ×
                </button>
              )}
            </div>
            {accordionItemOpen && (
              <div className="p-3 border-t border-slate-100">
                {(block.children || []).length > 0 ? (
                  <div className="space-y-2">{renderChildList(block.children || [])}</div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAddChild(block.id, 'PARAGRAPH');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    <Plus className="w-3 h-3" /> Add content block
                  </button>
                )}
              </div>
            )}
          </div>
        );
      }

      case 'LIST': {
        const items = (block.children || []).filter((ch) => ch.type === 'LIST_ITEM');
        if (items.length === 0 && Array.isArray(c.items)) {
          return (
            <InteractiveDesignBlocksEditor
              block={block}
              onUpdateContent={onUpdateContent}
              renderChildBlocks={renderChildList}
            />
          );
        }
        const ordered = Boolean(c.ordered);
        const styleType = String(c.listStyleType || (ordered ? 'decimal' : 'disc'));
        const isCheckmark = styleType === 'checkmark';
        const hierarchy = buildListHierarchy(items);

        const updateItems = (next: EditorBlock[]) => {
          onUpdateBlock?.(block.id, { children: next });
        };

        const addItemAfter = (idx: number) => {
          const newItem = findCatalogEntry('LIST_ITEM')?.createDefault() || {
            id: `li-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: 'LIST_ITEM' as const,
            content: { text: 'List item', richText: '', level: 0 },
            styles: {},
          };
          const next = [...items];
          next.splice(idx + 1, 0, newItem);
          updateItems(next);
          onSelectBlock(newItem.id);
        };

        const updateItemLevel = (itemId: string, delta: number) => {
          const next = items.map((it) => {
            if (it.id !== itemId) return it;
            const lvl = Math.max(0, Math.min(6, Number(it.content?.level || 0)));
            return { ...it, content: { ...it.content, level: Math.max(0, Math.min(6, lvl + delta)) } };
          });
          updateItems(next);
        };

        const renderItemTools = (item: EditorBlock, idx: number) => (
          <div
            className="absolute right-1 top-0.5 z-30 flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white/95 px-1 py-0.5 shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onMouseDown={(e) => { e.preventDefault(); applySelectionRichFormat('bold'); }}
              title="Bold (Ctrl+B)"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[11px] font-bold"
            >
              B
            </button>
            <button
              type="button"
              onMouseDown={(e) => { e.preventDefault(); applySelectionRichFormat('italic'); }}
              title="Italic (Ctrl+I)"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[11px] italic"
            >
              I
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                const url = window.prompt('Link URL');
                if (url) applySelectionRichFormat('link', { url });
              }}
              title="Insert link"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[10px]"
            >
              Link
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                const expr = window.prompt('Math expression (LaTeX, without $)');
                if (expr && expr.trim()) {
                  applySelectionRichFormat('math', { mathFormat: 'latex', mathExpr: expr.trim() });
                }
              }}
              title="Insert inline math"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[10px] font-bold"
            >
              Σ
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                const note = window.prompt('Footnote text');
                if (note !== null) {
                  applySelectionRichFormat('footnote', {
                    noteText: note,
                    footnoteId: `fn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
                  });
                }
              }}
              title="Insert footnote"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[10px] font-bold"
            >
              ¹
            </button>
            <button
              type="button"
              onClick={() => updateItemLevel(item.id, -1)}
              title="Outdent (Shift+Tab)"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[10px]"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => updateItemLevel(item.id, 1)}
              title="Indent (Tab)"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[10px]"
            >
              →
            </button>
            <button
              type="button"
              disabled={idx <= 0}
              onClick={() => {
                const next = [...items];
                const [moved] = next.splice(idx, 1);
                next.splice(idx - 1, 0, moved);
                updateItems(next);
              }}
              title="Move item up"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[10px] disabled:opacity-30"
            >
              ↑
            </button>
            <button
              type="button"
              disabled={idx === items.length - 1}
              onClick={() => {
                const next = [...items];
                const [moved] = next.splice(idx, 1);
                next.splice(idx + 1, 0, moved);
                updateItems(next);
              }}
              title="Move item down"
              className="px-1.5 py-0.5 rounded hover:bg-slate-200 text-[10px] disabled:opacity-30"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => {
                const next = items.filter((_, i) => i !== idx);
                updateItems(next);
                onSelectBlock(block.id);
              }}
              title="Delete item"
              className="px-1.5 py-0.5 rounded hover:bg-red-50 text-red-500 text-[11px]"
            >
              ×
            </button>
          </div>
        );

        const renderLevel = (
          nodes: ListNode[],
          depth: number,
          isRootLevel: boolean
        ): React.ReactNode => {
          const Tag = ordered ? 'ol' : 'ul';
          const startNum = Number(c.start || 1);
          const extraProps: Record<string, any> = {};
          if (ordered && isRootLevel) {
            if (Number.isFinite(startNum) && startNum > 1) extraProps.start = startNum;
            if (c.reversed) extraProps.reversed = true;
          }
          return (
            <Tag
              {...extraProps}
              className={`${isCheckmark ? 'list-none' : 'pl-6'} space-y-1.5 my-1`}
              style={{
                listStyleType: isCheckmark ? 'none' : styleType,
                paddingLeft: isCheckmark ? '0' : undefined,
              }}
            >
              {nodes.map((node) => {
                const item = node.item;
                const idx = items.findIndex((it) => it.id === item.id);
                const isItemSelected = selectedBlockId === item.id;
                const itemStyles = buildBlockInlineStyles(item, globalStyles, block.layout);
                const editable = (
                  <RichTextEditable
                    blockId={item.id}
                    tagName="div"
                    richText={item.content?.richText}
                    plainText={item.content?.text ?? ''}
                    placeholder="List item..."
                    disabled={block.isLocked || item.isLocked}
                    onChange={(richText, text) => onUpdateContent(item.id, { richText, text })}
                    onEnterNext={() => addItemAfter(idx)}
                    className="w-full rounded focus:ring-2 focus:ring-blue-400/40"
                  />
                );
                return (
                  <li
                    key={item.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBlock(item.id, {
                        shiftKey: e.shiftKey,
                        metaOrCtrlKey: e.ctrlKey || e.metaKey,
                      });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Tab') {
                        e.preventDefault();
                        updateItemLevel(item.id, e.shiftKey ? -1 : 1);
                      }
                    }}
                    className={`relative ${isItemSelected ? 'rounded ring-2 ring-blue-500 bg-blue-50/40' : ''}`}
                    style={itemStyles}
                  >
                    {isCheckmark ? (
                      <div className="flex items-start gap-2">
                        <span className="select-none shrink-0 font-bold text-emerald-600">✓</span>
                        <div className="min-w-0 flex-1">{editable}</div>
                      </div>
                    ) : (
                      editable
                    )}
                    {isItemSelected && !block.isLocked && renderItemTools(item, idx)}
                    {node.children.length > 0 && renderLevel(node.children, depth + 1, false)}
                  </li>
                );
              })}
            </Tag>
          );
        };

        return (
          <>
            {renderLevel(hierarchy, 0, true)}
            {!block.isLocked && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addItemAfter(items.length - 1);
                }}
                className={`cpe-hover-only absolute -bottom-7 right-0 z-20 inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-sm transition-opacity hover:bg-slate-50 ${
                  selectedBlockId === block.id
                    ? 'opacity-100'
                    : 'pointer-events-none opacity-0 group-hover/blk:pointer-events-auto group-hover/blk:opacity-100'
                }`}
              >
                <Plus className="w-3 h-3" /> Add list item
              </button>
            )}
          </>
        );
      }

      // Interactive Design Blocks
      case 'COLUMNS':
        return (
          <InteractiveDesignBlocksEditor
            block={block}
            onUpdateContent={onUpdateContent}
            renderChildBlocks={renderChildList}
          />
        );

      // Widgets & Safe Embeds
      case 'TABLE':
      case 'EMBED':
      case 'SEARCH':
      case 'CALENDAR':
      case 'CATEGORIES_LIST':
      case 'ARCHIVES':
      case 'TAG_CLOUD':
      case 'LATEST_POSTS':
      case 'LATEST_COMMENTS':
      case 'SHORTCODE':
      case 'WIDGET_GROUP':
      case 'LEGACY_WIDGET':
        return (
          <WidgetAndEmbedBlocksEditor
            block={block}
            isSelected={isSelected}
            siteName={siteName}
            globalStyles={globalStyles}
            customFields={customFields}
            onUpdateContent={onUpdateContent}
            onUpdateBlock={onUpdateBlock}
            renderChildBlocks={renderChildList}
          />
        );

      // Pure WordPress Theme & Custom Page Navigation Blocks
      case 'SITE_LOGO':
      case 'SITE_TITLE':
      case 'SITE_TAGLINE':
      case 'NAVIGATION':
      case 'HOME_LINK':
      case 'NAVIGATION_LINK':
      case 'NAVIGATION_SUBMENU':
      case 'BREADCRUMBS':
      case 'PAGE_LIST':
      case 'QUERY_LOOP':
      case 'CUSTOM_FIELDS':
      case 'TEMPLATE_PART':
      case 'POST_TITLE':
      case 'POST_CONTENT':
      case 'POST_EXCERPT':
      case 'POST_DATE':
      case 'POST_FEATURED_IMAGE':
      case 'AVATAR':
      case 'AUTHOR_NAME':
      case 'AUTHOR_BIOGRAPHY':
      case 'POST_TERMS':
      case 'POST_NAVIGATION_LINK':
      case 'READ_MORE':
      case 'TIME_TO_READ':
      case 'LOGIN_OUT':
      case 'QUERY_TITLE':
      case 'QUERY_TOTAL':
      case 'POST_TEMPLATE':
      case 'PAGINATION':
      case 'NO_RESULTS':
      case 'QUERY_PAGINATION_NEXT':
      case 'QUERY_PAGINATION_PAGE_NUMBERS':
      case 'QUERY_PAGINATION_PREVIOUS':
      case 'TERMS_QUERY':
      case 'TERM_TEMPLATE':
      case 'TERM_NAME':
      case 'TERM_COUNT':
      case 'TERM_DESCRIPTION':
      case 'COMMENTS':
      case 'COMMENTS_TITLE':
      case 'COMMENTS_COUNT':
      case 'COMMENTS_FORM':
      case 'COMMENTS_LINK':
      case 'COMMENT_TEMPLATE':
      case 'COMMENT_AUTHOR_NAME':
      case 'COMMENT_CONTENT':
      case 'COMMENT_DATE':
      case 'COMMENT_EDIT_LINK':
      case 'COMMENT_REPLY_LINK':
      case 'COMMENTS_PAGINATION':
      case 'COMMENTS_NEXT_PAGE':
      case 'COMMENTS_PAGE_NUMBERS':
      case 'COMMENTS_PREVIOUS_PAGE':
        return (
          <ThemeBlocksEditor
            block={block}
            pageTitle={pageTitle}
            globalStyles={globalStyles}
            customFields={customFields}
            templates={templates}
            onUpdateContent={onUpdateContent}
            onOpenTemplateEditor={onOpenTemplateEditor}
            renderChildBlocks={renderChildList}
          />
        );

      // Standard Recursive Containers
      case 'GROUP':
      case 'ROW':
      case 'STACK':
      case 'GRID':
      case 'COLUMN':
      case 'BUTTONS': {
        const children = block.children || [];
        return children.length === 0 ? (
          <div
            onDragOver={(e) => {
              if (onDropIntoContainer) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            onDrop={(e) => {
              onDropIntoContainer?.(e, block.id, 0);
            }}
            className="py-6 border border-dashed border-slate-300 rounded-lg text-center"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAddChild(block.id, 'PARAGRAPH');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" /> Add Paragraph Inside {block.type}
            </button>
          </div>
        ) : (
          renderChildList(children)
        );
      }

      case 'TABS': {
        const panels = (block.children || []).filter((ch) => ch.type === 'TAB_PANEL');
        const active = Number(c.activeTab || 0);
        return (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center gap-1 px-2 py-2 bg-slate-50 border-b border-slate-200">
              {panels.length === 0 ? (
                <span className="text-xs text-slate-400 px-2">No tabs yet</span>
              ) : (
                panels.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateContent(block.id, { activeTab: idx });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      idx === active ? 'bg-white text-blue-700 shadow' : 'text-slate-600 hover:bg-white/60'
                    }`}
                  >
                    {p.content?.title || `Tab ${idx + 1}`}
                  </button>
                ))
              )}
              {!block.isLocked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAddChild(block.id, 'TAB_PANEL');
                  }}
                  className="ml-1 px-2 py-1 rounded-lg border border-dashed border-slate-300 text-[11px] text-slate-500 hover:bg-white"
                >
                  +
                </button>
              )}
            </div>
            <div className="p-3">
              {panels.length > 0 ? (
                renderChildList([panels[Math.min(active, panels.length - 1)]])
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAddChild(block.id, 'TAB_PANEL');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Plus className="w-3 h-3" /> Add Tab Panel
                </button>
              )}
            </div>
          </div>
        );
      }

      case 'TAB_LIST':
      case 'TAB_PANELS':
      case 'TAB_PANEL':
      case 'ACCORDION_PANEL': {
        const inner = block.children || [];
        return inner.length > 0 ? (
          <div className="space-y-2">{renderChildList(inner)}</div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAddChild(block.id, 'PARAGRAPH');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Plus className="w-3 h-3" /> Add Paragraph inside {block.type === 'TAB_PANEL' ? (c.title || 'Tab Panel') : block.type.replace(/_/g, ' ')}
          </button>
        );
      }

      case 'LIST_ITEM':
      case 'ACCORDION_HEADING':
        return (
          <input
            type="text"
            value={String(c.text || '')}
            disabled={block.isLocked}
            placeholder={block.type === 'ACCORDION_HEADING' ? 'Accordion heading...' : 'List item text...'}
            onChange={(e) => onUpdateContent(block.id, { text: e.target.value })}
            onClick={(e) => e.stopPropagation()}
            className={`w-full bg-transparent focus:outline-none text-sm ${
              block.type === 'ACCORDION_HEADING' ? 'font-bold text-slate-900' : 'text-slate-700'
            }`}
          />
        );

      case 'PLAYLIST_TRACK':
        return (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span className="font-semibold text-slate-800">{c.title || 'Untitled Track'}</span>
            {c.artist && <span className="text-slate-500">{c.artist}</span>}
          </div>
        );

      case 'SOCIAL_ICON':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
            {c.network || c.service || c.label || 'Social Link'}
          </span>
        );

      case 'NAVIGATION_OVERLAY_CLOSE':
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold">
            {c.displayMode === 'text' ? (c.text || 'Close') : '×'}
          </div>
        );

      case 'RSS': {
        const items: { title: string; date?: string; url?: string }[] = Array.isArray(c.items) ? c.items : [];
        return (
          <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
            <div className="text-xs font-bold text-slate-800">{c.feedTitle || 'RSS Feed Entries'}</div>
            <ul className="space-y-1 text-xs text-slate-600">
              {items.map((it, i) => (
                <li key={i} className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-blue-700">{it.title}</span>
                  {c.showDate !== false && it.date && <span className="text-[10px] text-slate-400 shrink-0">{it.date}</span>}
                </li>
              ))}
              {items.length === 0 && (
                <li className="text-[10px] text-slate-400 italic">No feed items yet. Add items in the inspector.</li>
              )}
            </ul>
          </div>
        );
      }

      case 'SOCIAL_ICONS': {
        const links: { network: string; url: string }[] = Array.isArray(c.links) ? c.links : [];
        const childIcons = block.children || [];
        return (
          <div className="flex flex-wrap items-center gap-2 p-2">
            {childIcons.length > 0 ? (
              renderChildList(childIcons)
            ) : (
              links.map((lk, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold"
                >
                  {lk.network}
                </span>
              ))
            )}
          </div>
        );
      }

      default:
        return (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/90 p-4 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <div className="text-xs font-bold text-slate-800">{entry?.label || block.type}</div>
              <div className="text-[11px] text-slate-500">{entry?.description || block.type}</div>
            </div>
          </div>
        );
    }
  };

  const spotlightOpacity =
    spotlightMode && selectedBlockId && !isSelected && !isContainer ? 'opacity-45' : 'opacity-100';

  const stretchItemsCls = isVerticalStretchContainer(block) ? '[&>*]:w-full [&_a]:w-full' : '';
  const duotoneFilter =
    block.type === 'IMAGE' || block.type === 'COVER' || block.type === 'GALLERY' || block.type === 'VIDEO'
      ? getDuotoneFilterValue(block.id, block.styles?.duotonePreset, block.styles?.duotoneColors)
      : undefined;

  return (
    <SemanticBlockWrapper
      element={block.styles?.htmlElement}
      id={block.styles?.anchorId || undefined}
      blockId={block.id}
      aria-label={block.styles?.ariaLabel || undefined}
      onClick={(e) => {
        e.stopPropagation();
        onSelectBlock(block.id, { shiftKey: e.shiftKey, metaOrCtrlKey: e.ctrlKey || e.metaKey });
      }}
      onFocusCapture={(e) => {
        const t = e.target as HTMLElement | null;
        if (
          t &&
          (t.isContentEditable || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')
        ) {
          setIsTypingInside(true);
          setResizeModeActive(false);
          window.dispatchEvent(
            new CustomEvent('cpe-resize-sync', { detail: { blockId: block.id, active: false } })
          );
        }
      }}
      onBlurCapture={() => setIsTypingInside(false)}
      style={{ ...inlineStyles, ...(duotoneFilter ? { filter: duotoneFilter } : {}) }}
      className={`cpe-blk-scope ${isContainer ? 'cpe-container-blk' : ''} group/blk relative transition-all ${
        block.styles?.styleVariation ? `is-style-${block.styles.styleVariation.replace(/[^a-z0-9-]/gi, '')}` : ''
      } ${spotlightOpacity} ${stretchItemsCls} ${visibilityCls} ${
        isMultiSelected
          ? 'ring-2 ring-indigo-600 ring-offset-2 ring-offset-white bg-indigo-50/15'
          : isSelected
            ? 'ring-2 ring-blue-600 ring-offset-2 ring-offset-white'
            : 'hover:ring-1 hover:ring-blue-300/90'
      } ${block.styles?.customClass || ''}`}
    >
      <DuotoneSvgFilter blockId={block.id} duotoneColors={block.styles?.duotoneColors} />
      {isRoot && !(block.lock?.move ?? block.isLocked) && !isSelected && (
        <div
          className="cpe-hover-only absolute -left-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-1 transition-opacity opacity-0 group-hover/blk:opacity-100"
        >
          <div
            draggable
            onMouseDown={(e) => e.stopPropagation()}
            onDragStart={(e) => {
              e.stopPropagation();
              e.dataTransfer.setData('application/x-cpe-move-id', block.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            title={`Drag to reorder ${block.type}`}
            aria-label={`Drag to reorder ${block.type}`}
            className="w-5 h-6 rounded bg-white/95 border border-slate-200 shadow-xs flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-300 cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-3 h-3" />
          </div>
          {onUpdateBlock && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const wrapper = e.currentTarget.parentElement?.parentElement;
                if (!wrapper) return;
                const parentBox = wrapper.parentElement;
                const parentW = parentBox?.clientWidth || 1280;
                const scale =
                  parentBox && parentBox.clientWidth > 0
                    ? parentBox.getBoundingClientRect().width / parentBox.clientWidth
                    : 1;
                const startX = e.clientX;
                const startY = e.clientY;
                const pos = block.styles?.position;
                const initX =
                  pos?.posXPercent !== undefined
                    ? (pos.posXPercent / 100) * parentW
                    : pos?.posX ?? (wrapper.offsetLeft || 24);
                const initY = pos?.posY ?? (wrapper.offsetTop || 24);
                const boxW = wrapper.offsetWidth || 320;
                const maxX = Math.max(0, parentW - boxW);
                const clampSnapX = (v: number) => Math.min(maxX, Math.max(0, Math.round(v / 8) * 8));
                const clampSnapY = (v: number) => Math.max(0, Math.round(v / 8) * 8);
                const onMove = (mv: MouseEvent) => {
                  const nextX = clampSnapX(initX + (mv.clientX - startX) / scale);
                  const nextY = clampSnapY(initY + (mv.clientY - startY) / scale);
                  wrapper.style.position = 'absolute';
                  wrapper.style.left = `${Math.round((nextX / Math.max(1, parentW)) * 1000) / 10}%`;
                  wrapper.style.top = `${nextY}px`;
                  wrapper.style.zIndex = String(pos?.zIndex ?? 25);
                };
                const onUp = (up: MouseEvent) => {
                  window.removeEventListener('mousemove', onMove);
                  window.removeEventListener('mouseup', onUp);
                  const finalX = clampSnapX(initX + (up.clientX - startX) / scale);
                  const finalY = clampSnapY(initY + (up.clientY - startY) / scale);
                  const posXPercent = Math.round((finalX / Math.max(1, parentW)) * 1000) / 10;
                  onUpdateBlock(block.id, {
                    styles: {
                      ...block.styles,
                      position: {
                        ...pos,
                        mode: 'floating',
                        posX: finalX,
                        posXPercent,
                        posY: finalY,
                        zIndex: pos?.zIndex ?? 25,
                      },
                      ...(block.styles?.dimensions?.width
                        ? {}
                        : { dimensions: { ...block.styles?.dimensions, width: `${Math.round(boxW)}px` } }),
                    },
                  });
                };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
              title={`Free-move ${block.type} anywhere on canvas (8px grid)`}
              aria-label={`Free-move ${block.type}`}
              className={`w-5 h-6 rounded border shadow-xs flex items-center justify-center cursor-move ${
                block.styles?.position?.mode === 'floating'
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white/95 border-slate-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300'
              }`}
            >
              <Move className="w-3 h-3" />
            </button>
          )}
        </div>
      )}
      {isSelected && renderBlockToolbar && (
        <div
          className={`absolute -top-11 ${(block.styles?.position?.posX ?? 0) > 280 ? 'right-0' : 'left-0'} z-40`}
          onClick={(e) => e.stopPropagation()}
        >
          {renderBlockToolbar(block)}
        </div>
      )}

      {(hasLock || block.isContentOnly) && (
        <div className="absolute top-1.5 right-1.5 z-20 flex items-center gap-1">
          {block.isContentOnly && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-700/90 text-white text-[10px] font-semibold">
              <Lock className="w-2.5 h-2.5" />
              <span>Content-Only</span>
              {onUpdateBlock && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateBlock(block.id, { isContentOnly: false });
                  }}
                  className="ml-1 underline hover:text-purple-200"
                >
                  Edit pattern
                </button>
              )}
            </span>
          )}
          {hasLock && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-800/85 text-white text-[10px] pointer-events-none">
              <Lock className="w-2.5 h-2.5" /> Locked
            </span>
          )}
        </div>
      )}

      <BlockErrorBoundary
        block={block}
        isEditor
        validationIssue={validationIssue}
        onAttemptRecovery={() => onRecoverBlock?.(block.id)}
        onConvertToHtml={() => onTransformToHtml?.(block.id)}
        onConvertToClassic={onConvertToClassic ? () => onConvertToClassic(block.id) : undefined}
        onCopyBlock={onCopyBlock ? () => onCopyBlock(block) : undefined}
        onInstallDirectoryBlock={onInstallDirectoryBlock}
        onDeleteBlock={() => onDeleteBlock?.(block.id)}
      >
        {renderInner()}
      </BlockErrorBoundary>

      {isSelected && isNestableContainer && !block.isLocked && !block.isContentOnly && (
        <div
          className="absolute bottom-1.5 right-1.5 z-20"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setNestedInserterOpen((v) => !v)}
            title={`Add block inside ${block.type}`}
            className="w-6 h-6 rounded-md bg-slate-900 hover:bg-blue-600 text-white flex items-center justify-center shadow transition"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          {nestedInserterOpen && (
            <div className="absolute right-0 bottom-8 z-50">
              <SlashCommandMenu
                recentBlockTypes={recentBlockTypes}
                allowedBlockTypes={block.allowedBlocks}
                patterns={patterns}
                onSelectPattern={(pat) => onInsertPattern?.(pat, block.id)}
                onBrowseAll={onBrowseAllBlocks}
                onSelect={(type) => {
                  if (onInsertChildAt) {
                    onInsertChildAt(block.id, type);
                  } else {
                    onQuickAddChild(block.id, type);
                  }
                  setNestedInserterOpen(false);
                }}
                onClose={() => setNestedInserterOpen(false)}
              />
            </div>
          )}
        </div>
      )}

      {isSelected &&
        !block.isLocked &&
        onUpdateBlock &&
        !['SPACER', 'COLUMNS', 'MEDIA_TEXT'].includes(block.type) &&
        (resizeModeActive || (canvasToolMode === 'select' && !isTypingInside)) && (
          <BlockBoundingControls block={block} onUpdateBlock={onUpdateBlock} />
        )}
    </SemanticBlockWrapper>
  );
};
