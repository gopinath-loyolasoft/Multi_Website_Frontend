import React, { useState } from 'react';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Code2,
  BoxSelect,
  ChevronRight,
  Monitor,
  Tablet,
  Smartphone,
} from 'lucide-react';
import { findParentChain } from '../../utils/blockTree';
import { uploadMediaFile } from '../../utils/mediaHelpers';
import { STARTER_THEME_PATTERNS } from '../../constants/starterPatterns';
import { CustomPageSurface } from '../../renderer/CustomPageSurface';
import {
  BlockAlignValue,
  CustomFieldEntry,
  CustomPagePattern,
  CustomPageSettings,
  CustomPageStyles,
  CustomPageTemplate,
  EditorBlock,
  EditorBlockStyles,
  EditorBlockType,
  ViewportDevice,
} from '../../types/customPageEditor.types';
import { BaselineBlockEditor } from '../blocks/BaselineBlockEditor';
import { BlockToolbarContent } from './BlockToolbarContent';
import { SlashCommandMenu } from './SlashCommandMenu';
import { CustomFieldsPanel } from './CustomFieldsPanel';

interface EditorCanvasProps {
  title: string;
  excerpt?: string | null;
  pageSettings?: CustomPageSettings | null;
  showPageTitle?: boolean;
  showCustomFieldsMeta?: boolean;
  showHeaderFooter: boolean;
  siteName?: string;
  isTemplateMode?: boolean;
  topToolbarMode?: boolean;
  pageCustomCss?: string | null;
  blocks: EditorBlock[];
  recentBlockTypes?: EditorBlockType[];
  globalStyles?: CustomPageStyles | null;
  templates?: CustomPageTemplate[];
  patterns?: CustomPagePattern[];
  customFields?: CustomFieldEntry[];
  availableCustomFieldKeys?: string[];
  showCustomFieldsPanel?: boolean;
  onChangeCustomFields?: (nextFields: CustomFieldEntry[]) => void;
  onOpenTemplateEditor?: (templateId: string) => void;
  onDetachPattern?: (blockId: string) => void;
  onEditPattern?: (patternId: string) => void;
  containerWidth?: string;
  backgroundColor?: string;
  selectedBlockId: string | null;
  multiSelectedIds?: string[];
  device: ViewportDevice;
  canvasToolMode?: 'edit' | 'select';
  distractionFree?: boolean;
  showBlockBreadcrumbs?: boolean;
  useThemeStyles?: boolean;
  onChangeCanvasToolMode?: (mode: 'edit' | 'select') => void;
  onUpdateTitle?: (nextTitle: string) => void;
  onExitCodeView?: () => void;
  zoomOut: boolean;
  spotlightMode: boolean;
  codeViewMode: boolean;
  hasCopiedStyle: boolean;
  hasCopiedBlock?: boolean;
  onSelectBlock: (id: string | null, opts?: { shiftKey?: boolean; metaOrCtrlKey?: boolean }) => void;
  onSetMultiSelectedIds?: (ids: string[]) => void;
  onSelectAllBlocks?: () => void;
  onGroupMultipleBlocks?: () => void;
  onDeleteMultipleBlocks?: () => void;
  onDuplicateMultipleBlocks?: () => void;
  onMoveMultipleBlocks?: (direction: 'up' | 'down') => void;
  onUpdateBlockContent: (id: string, partial: Record<string, any>) => void;
  onUpdateBlock?: (id: string, partial: Partial<EditorBlock>) => void;
  onUpdateBlockStyles?: (id: string, partial: Partial<EditorBlockStyles>) => void;
  installedDirectoryIds?: string[];
  onInstallDirectoryBlock?: (pluginId: string) => void;
  onAddBlock: (type: EditorBlockType, options?: { parentId?: string | null; index?: number; initialContent?: Record<string, any> }) => void;
  onInsertPattern?: (pattern: CustomPagePattern, parentId?: string | null, index?: number) => void;
  onInsertRelativeBlock: (targetId: string, type: EditorBlockType, position: 'before' | 'after') => void;
  onBackspaceEmptyBlock?: (blockId: string) => void;
  onMoveBlock: (id: string, direction: 'up' | 'down') => void;
  onMoveBlockTo?: (sourceId: string, targetParentId: string | null, targetIndex: number) => void;
  onTransformBlock?: (
    blockId: string,
    targetType: EditorBlockType,
    initialContent?: Record<string, any>
  ) => void;
  onConvertClassicToBlocks?: (blockId: string) => void;
  onOpenBlockSettings?: () => void;
  onUngroupBlock?: (blockId: string) => void;
  onRecoverBlock?: (id: string) => void;
  onCopyBlock?: (block: EditorBlock) => void;
  onCutBlock?: (block: EditorBlock) => void;
  onPasteBlockAfter?: (targetId: string) => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onOpenLockModal?: (block: EditorBlock) => void;
  onToggleLock: (id: string, locked: boolean) => void;
  onOpenMediaPickerForBlock?: (blockId: string) => void;
  onCopyStyle: (block: EditorBlock) => void;
  onPasteStyle: (blockId: string) => void;
  onSaveAsPattern: (block: EditorBlock) => void;
  onGroupBlock?: (blockId: string) => void;
  onReplaceBlockWithType?: (
    targetId: string,
    type: EditorBlockType,
    initialContent?: Record<string, any>
  ) => void;
  onBrowseAllBlocks?: () => void;
  onUpdateBlockAlign?: (blockId: string, align: BlockAlignValue) => void;
  onApplyCodeJson: (blocks: EditorBlock[]) => void;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  title,
  excerpt = '',
  pageSettings = null,
  showPageTitle = true,
  showCustomFieldsMeta = false,
  showHeaderFooter,
  siteName = 'College Official Portal',
  isTemplateMode = false,
  topToolbarMode = false,
  pageCustomCss = null,
  blocks,
  recentBlockTypes,
  globalStyles,
  templates = [],
  patterns = [],
  customFields = [],
  availableCustomFieldKeys = [],
  showCustomFieldsPanel = false,
  onChangeCustomFields,
  onOpenTemplateEditor,
  onDetachPattern,
  onEditPattern,
  containerWidth = 'wide',
  backgroundColor,
  selectedBlockId,
  multiSelectedIds = [],
  device,
  canvasToolMode = 'edit',
  distractionFree = false,
  showBlockBreadcrumbs = true,
  onChangeCanvasToolMode,
  onUpdateTitle,
  onExitCodeView,
  zoomOut,
  spotlightMode,
  codeViewMode,
  hasCopiedStyle,
  hasCopiedBlock = false,
  onSelectBlock,
  onSetMultiSelectedIds,
  onSelectAllBlocks,
  onGroupMultipleBlocks,
  onDeleteMultipleBlocks,
  onDuplicateMultipleBlocks,
  onMoveMultipleBlocks,
  onUpdateBlockContent,
  onUpdateBlock,
  onUpdateBlockStyles,
  installedDirectoryIds,
  onInstallDirectoryBlock,
  onAddBlock,
  onInsertPattern,
  onInsertRelativeBlock,
  onBackspaceEmptyBlock,
  onMoveBlock,
  onMoveBlockTo,
  onTransformBlock,
  onConvertClassicToBlocks,
  onOpenBlockSettings,
  onUngroupBlock,
  onRecoverBlock,
  onCopyBlock,
  onCutBlock,
  onPasteBlockAfter,
  onDuplicateBlock,
  onDeleteBlock,
  onOpenLockModal,
  onToggleLock,
  onOpenMediaPickerForBlock,
  onCopyStyle,
  onPasteStyle,
  onSaveAsPattern,
  onGroupBlock,
  onReplaceBlockWithType,
  onBrowseAllBlocks,
  onUpdateBlockAlign,
  onApplyCodeJson,
}) => {
  const [inserterAfterId, setInserterAfterId] = useState<string | null>(null);
  const [emptySlashOpen, setEmptySlashOpen] = useState<boolean>(false);
  const [emptyLineText, setEmptyLineText] = useState<string>('');
  const [rawJsonText, setRawJsonText] = useState<string>('');
  const [jsonError, setJsonError] = useState<string | null>(null);
     const [dragDropIndex, setDragDropIndex] = useState<{ parentId: string | null; index: number } | null>(null);
   const [fileDragActive, setFileDragActive] = useState(false);
  const [moveToState, setMoveToState] = useState<{ blockId: string; targetIndex: number } | null>(null);
  const [marqueeRect, setMarqueeRect] = useState<{
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);
  const canvasScrollRef = React.useRef<HTMLDivElement | null>(null);
  const frameHostRef = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const suppressNextCanvasClickRef = React.useRef(false);
  const [frameHostWidth, setFrameHostWidth] = React.useState(0);
  const [frameHeight, setFrameHeight] = React.useState(0);

  React.useEffect(() => {
    if (codeViewMode) {
      setRawJsonText(JSON.stringify(blocks, null, 2));
      setJsonError(null);
    }
  }, [codeViewMode, blocks]);

  React.useEffect(() => {
    const host = frameHostRef.current;
    if (!host) return;
    const update = () => setFrameHostWidth(host.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(host);
    return () => ro.disconnect();
  }, [codeViewMode]);

  React.useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => setFrameHeight(Math.ceil(frame.scrollHeight));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [codeViewMode, device, blocks, title, excerpt, pageSettings, containerWidth, globalStyles]);

  const rootMoreBlocks = blocks.filter((b) => b.type === 'MORE');

  const frameWidth = device === 'mobile' ? 390 : device === 'tablet' ? 768 : 1280;
  const fitScale = frameHostWidth > 0 ? Math.min(1, frameHostWidth / frameWidth) : 1;
  const frameScale = fitScale * (zoomOut ? 0.62 : 1);
  const scaledFrameWidth = frameWidth * frameScale;
  const scaledFrameHeight = Math.max(1, frameHeight) * frameScale;

  const isSupportedDropPayload = (dt: DataTransfer) =>
    dt.types.includes('application/x-cpe-block-type') ||
    dt.types.includes('application/x-cpe-move-id') ||
    dt.types.includes('application/x-cpe-pattern-id') ||
    dt.types.includes('application/x-cpe-media-url');

  const handleDropAtTarget = (
    e: React.DragEvent,
    parentId: string | null,
    dropIdx: number,
    currentBlockId?: string
  ) => {
    const droppedType = e.dataTransfer.getData('application/x-cpe-block-type') as EditorBlockType;
    const moveId = e.dataTransfer.getData('application/x-cpe-move-id');
    const patternId = e.dataTransfer.getData('application/x-cpe-pattern-id');
    const mediaUrl = e.dataTransfer.getData('application/x-cpe-media-url');
    const mediaAlt = e.dataTransfer.getData('application/x-cpe-media-alt');
    const mediaKind = e.dataTransfer.getData('application/x-cpe-media-kind');

    if (!droppedType && !moveId && !patternId && !mediaUrl) return false;
    e.preventDefault();
    e.stopPropagation();
    setDragDropIndex(null);

    if (droppedType) {
      onAddBlock(droppedType, { parentId, index: dropIdx });
    } else if (patternId && onInsertPattern) {
      const foundPat = [...patterns, ...STARTER_THEME_PATTERNS].find((p) => p.id === patternId);
      if (foundPat) onInsertPattern(foundPat, parentId, dropIdx);
    } else if (mediaUrl) {
      if (mediaKind === 'video') {
        onAddBlock('VIDEO', {
          parentId,
          index: dropIdx,
          initialContent: { url: mediaUrl, caption: mediaAlt || '', controls: true },
        });
      } else if (mediaKind === 'audio') {
        onAddBlock('AUDIO', {
          parentId,
          index: dropIdx,
          initialContent: { url: mediaUrl, caption: mediaAlt || '' },
        });
      } else if (mediaKind === 'file') {
        onAddBlock('FILE', {
          parentId,
          index: dropIdx,
          initialContent: {
            url: mediaUrl,
            title: mediaAlt || 'Downloadable Document',
            fileName: mediaAlt || 'document.pdf',
            showDownloadButton: true,
            buttonText: 'Download',
          },
        });
      } else {
        onAddBlock('IMAGE', {
          parentId,
          index: dropIdx,
          initialContent: { url: mediaUrl, alt: mediaAlt || 'Inserted image' },
        });
      }
    } else if (moveId && moveId !== currentBlockId) {
      onMoveBlockTo?.(moveId, parentId, dropIdx);
    }
    return true;
  };

  const renderBlockToolbar = (block: EditorBlock) => {
    if (topToolbarMode || distractionFree) return null;

    if (multiSelectedIds.length > 1 && multiSelectedIds.includes(block.id)) {
      if (multiSelectedIds[0] !== block.id) return null;
      return (
        <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white shadow-xl text-xs whitespace-nowrap">
          <span className="px-2 py-0.5 rounded bg-blue-600 text-[10px] font-bold">
            {multiSelectedIds.length} selected
          </span>
          {onGroupMultipleBlocks && (
            <button
              type="button"
              onClick={onGroupMultipleBlocks}
              className="px-2 py-1 rounded hover:bg-slate-700 inline-flex items-center gap-1 font-semibold"
            >
              <BoxSelect className="w-3.5 h-3.5 text-teal-300" /> Group
            </button>
          )}
          {onMoveMultipleBlocks && (
            <>
              <button
                type="button"
                onClick={() => onMoveMultipleBlocks('up')}
                title="Move Selected Up"
                className="p-1 rounded hover:bg-slate-700"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onMoveMultipleBlocks('down')}
                title="Move Selected Down"
                className="p-1 rounded hover:bg-slate-700"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          {onDuplicateMultipleBlocks && (
            <button
              type="button"
              onClick={onDuplicateMultipleBlocks}
              title="Duplicate Selected"
              className="p-1 rounded hover:bg-slate-700"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          )}
          {onDeleteMultipleBlocks && (
            <button
              type="button"
              onClick={onDeleteMultipleBlocks}
              title="Delete Selected"
              className="p-1 rounded hover:bg-red-600 text-red-300 hover:text-white"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      );
    }

    return (
      <BlockToolbarContent
        variant="floating"
        blocks={blocks}
        block={block}
        recentBlockTypes={recentBlockTypes}
        hasCopiedStyle={hasCopiedStyle}
        hasCopiedBlock={hasCopiedBlock}
        onSelectBlock={(id) => onSelectBlock(id)}
        onUpdateBlockContent={onUpdateBlockContent}
        onUpdateBlock={onUpdateBlock}
        onUpdateBlockStyles={onUpdateBlockStyles}
        onAddBlock={onAddBlock}
        onInsertRelativeBlock={onInsertRelativeBlock}
        onMoveBlock={onMoveBlock}
        onMoveBlockTo={onMoveBlockTo}
        onStartMoveToMode={(id) => {
          const rootIdx = blocks.findIndex((b) => b.id === id);
          setMoveToState({ blockId: id, targetIndex: rootIdx >= 0 ? rootIdx : 0 });
        }}
        onTransformBlock={onTransformBlock}
        onUngroupBlock={onUngroupBlock}
        onCopyBlock={onCopyBlock}
        onCutBlock={onCutBlock}
        onPasteBlockAfter={onPasteBlockAfter}
        onDuplicateBlock={onDuplicateBlock}
        onDeleteBlock={onDeleteBlock}
        onOpenLockModal={onOpenLockModal}
        onToggleLock={onToggleLock}
        onOpenMediaPickerForBlock={onOpenMediaPickerForBlock}
        onCopyStyle={onCopyStyle}
        onPasteStyle={onPasteStyle}
        onSaveAsPattern={onSaveAsPattern}
        onGroupBlock={onGroupBlock}
        onUpdateBlockAlign={onUpdateBlockAlign}
        onBrowseAllBlocks={onBrowseAllBlocks}
        onConvertClassicToBlocks={onConvertClassicToBlocks}
        onOpenBlockSettings={onOpenBlockSettings}
      />
    );
  };

  if (codeViewMode) {
    return (
      <div className="flex-1 bg-slate-100 p-6 overflow-y-auto">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Code2 className="w-4 h-4 text-blue-600" /> Editing Code (JSON AST)
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  try {
                    const parsed = JSON.parse(rawJsonText);
                    setRawJsonText(JSON.stringify(parsed, null, 2));
                    setJsonError(null);
                  } catch (err: any) {
                    setJsonError(err.message || 'Invalid JSON syntax');
                  }
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100"
              >
                Format JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    const parsed = JSON.parse(rawJsonText);
                    if (!Array.isArray(parsed)) throw new Error('Root JSON must be a block array []');
                    onApplyCodeJson(parsed);
                    setJsonError(null);
                  } catch (err: any) {
                    setJsonError(err.message || 'Invalid JSON syntax');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-[#3858e9] text-white text-xs font-semibold hover:bg-[#2c47c6]"
              >
                Apply JSON Changes
              </button>
              {onExitCodeView && (
                <button
                  type="button"
                  onClick={onExitCodeView}
                  className="px-3 py-1.5 rounded-lg bg-[#1e1e1e] text-white text-xs font-semibold hover:bg-[#2c2c2c]"
                >
                  Exit code editor
                </button>
              )}
            </div>
          </div>
          {jsonError && (
            <div className="px-5 py-2 bg-red-50 text-red-700 text-xs border-b border-red-200">{jsonError}</div>
          )}
          <textarea
            value={rawJsonText}
            onChange={(e) => setRawJsonText(e.target.value)}
            rows={26}
            className="w-full p-5 font-mono text-xs bg-slate-900 text-emerald-300 outline-none resize-y"
          />
        </div>
      </div>
    );
  }

  const breadcrumbChain = selectedBlockId ? findParentChain(blocks, selectedBlockId) : [];

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-100/90">
      <div
        ref={canvasScrollRef}
        onMouseDown={(e) => {
          if (e.button !== 0 || !onSetMultiSelectedIds) return;
          const t = e.target as HTMLElement | null;
          if (t && t.closest('[data-cpe-block-id], input, textarea, select, button, a, [role="slider"]')) {
            return;
          }
          const startX = e.clientX;
          const startY = e.clientY;
          let active = false;
          const onMove = (mv: MouseEvent) => {
            if (!active && Math.hypot(mv.clientX - startX, mv.clientY - startY) < 6) return;
            active = true;
            setMarqueeRect({ startX, startY, curX: mv.clientX, curY: mv.clientY });
          };
          const onUp = (up: MouseEvent) => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            setMarqueeRect(null);
            if (!active) return;
            suppressNextCanvasClickRef.current = true;
            const box = {
              left: Math.min(startX, up.clientX),
              right: Math.max(startX, up.clientX),
              top: Math.min(startY, up.clientY),
              bottom: Math.max(startY, up.clientY),
            };
            const host = canvasScrollRef.current;
            if (!host) return;
            const hitIds: string[] = [];
            host.querySelectorAll<HTMLElement>('[data-cpe-root-id]').forEach((el) => {
              const r = el.getBoundingClientRect();
              const intersects =
                r.right >= box.left &&
                r.left <= box.right &&
                r.bottom >= box.top &&
                r.top <= box.bottom;
              const bid = el.getAttribute('data-cpe-root-id');
              if (intersects && bid) hitIds.push(bid);
            });
            onSetMultiSelectedIds(hitIds);
            if (hitIds.length === 1) {
              onSelectBlock(hitIds[0]);
            } else if (hitIds.length === 0) {
              onSelectBlock(null);
            }
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        }}
        onClick={() => {
          if (suppressNextCanvasClickRef.current) {
            suppressNextCanvasClickRef.current = false;
            return;
          }
          onSelectBlock(null);
          setInserterAfterId(null);
          setEmptySlashOpen(false);
          setEmptyLineText('');
        }}
        onKeyDown={(e) => {
          if (moveToState && onMoveBlockTo) {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setMoveToState((s) =>
                s ? { ...s, targetIndex: Math.min(blocks.length, s.targetIndex + 1) } : null
              );
              return;
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setMoveToState((s) =>
                s ? { ...s, targetIndex: Math.max(0, s.targetIndex - 1) } : null
              );
              return;
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              onMoveBlockTo(moveToState.blockId, null, moveToState.targetIndex);
              setMoveToState(null);
              return;
            }
            if (e.key === 'Escape') {
              e.preventDefault();
              setMoveToState(null);
              return;
            }
          }
          const targetEl = e.target as HTMLElement | null;
          const tag = targetEl?.tagName;
          const isEditingField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(targetEl?.isContentEditable);
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && !isEditingField && onSelectAllBlocks) {
            e.preventDefault();
            onSelectAllBlocks();
            return;
          }
          if (isEditingField) return;
          if (e.key === 'Escape' && canvasToolMode === 'edit' && onChangeCanvasToolMode) {
            e.preventDefault();
            onChangeCanvasToolMode('select');
            return;
          }
          if (e.key === 'Enter' && selectedBlockId) {
            if (canvasToolMode === 'select' && onChangeCanvasToolMode) {
              e.preventDefault();
              onChangeCanvasToolMode('edit');
              return;
            }
            e.preventDefault();
            onInsertRelativeBlock(selectedBlockId, 'PARAGRAPH', 'after');
          }
        }}
        tabIndex={-1}
        onDragEnter={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setFileDragActive(true);
          }
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setFileDragActive(true);
          }
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setFileDragActive(false);
        }}
        onDrop={async (e) => {
          if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;
          e.preventDefault();
          setFileDragActive(false);
          for (const file of Array.from(e.dataTransfer.files)) {
            try {
              const uploaded = await uploadMediaFile(file);
              const ct = file.type.toLowerCase();
              const fp = uploaded.fileName.toLowerCase();
              let type: EditorBlockType = 'FILE';
              if (ct.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/.test(fp)) type = 'IMAGE';
              else if (ct.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/.test(fp)) type = 'VIDEO';
              else if (ct.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac)$/.test(fp)) type = 'AUDIO';
              const initialContent =
                type === 'IMAGE'
                  ? { url: uploaded.url, alt: uploaded.fileName }
                  : type === 'VIDEO'
                    ? { url: uploaded.url, caption: uploaded.fileName, controls: true }
                    : type === 'AUDIO'
                      ? { url: uploaded.url, caption: uploaded.fileName }
                      : { url: uploaded.url, title: uploaded.fileName, fileName: uploaded.fileName, showDownloadButton: true, buttonText: 'Download' };
              onAddBlock(type, { initialContent });
            } catch {
              // ignore upload failure
            }
          }
        }}
        className="flex-1 overflow-y-auto outline-none flex flex-col relative p-4 sm:p-6 md:p-8"
      >
        {fileDragActive && (
          <div className="absolute inset-0 z-30 bg-blue-50/70 border-2 border-dashed border-blue-400 flex items-center justify-center text-sm font-semibold text-blue-700 pointer-events-none">
            Drop files to upload — images, video, audio, or documents
          </div>
        )}
        {marqueeRect && (
          <div
            aria-hidden="true"
            style={{
              left: Math.min(marqueeRect.startX, marqueeRect.curX),
              top: Math.min(marqueeRect.startY, marqueeRect.curY),
              width: Math.abs(marqueeRect.curX - marqueeRect.startX),
              height: Math.abs(marqueeRect.curY - marqueeRect.startY),
            }}
            className="fixed z-50 pointer-events-none border border-[#3858e9] bg-[#3858e9]/10 rounded-xs"
          />
        )}
        {moveToState && (
          <div className="mb-3 mx-auto max-w-2xl px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center justify-between shadow-lg">
            <span>Move To mode: Use ↑ / ↓ arrows to pick target position, press Enter to move, or Esc to cancel.</span>
            <button type="button" onClick={() => setMoveToState(null)} className="underline text-[11px] ml-3">
              Cancel
            </button>
          </div>
        )}
        <div
          data-cpe-device-chip="true"
          className="mx-auto mb-2 w-fit px-3 py-1 rounded-full bg-white border border-slate-300 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-sm"
        >
          {device === 'mobile' ? (
            <Smartphone className="w-3 h-3" />
          ) : device === 'tablet' ? (
            <Tablet className="w-3 h-3" />
          ) : (
            <Monitor className="w-3 h-3" />
          )}
          {device === 'mobile' ? 'Mobile' : device === 'tablet' ? 'Tablet' : 'Desktop'} · {frameWidth}px
        </div>
        {showHeaderFooter && (
          <div className="mx-auto mb-2 w-fit px-3 py-1 rounded-full bg-slate-900 text-white/90 text-[11px] font-semibold flex items-center justify-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            {siteName} — Website header active
          </div>
        )}

        <div ref={frameHostRef} className="w-full flex justify-center">
          <div
            style={{ width: scaledFrameWidth, height: scaledFrameHeight }}
            className="relative shrink-0"
          >
            <div
              ref={frameRef}
              style={{
                width: frameWidth,
                transform: `scale(${frameScale})`,
                transformOrigin: 'top left',
              }}
              className={`public-website shrink-0 ${
                device === 'desktop'
                  ? ''
                  : 'overflow-hidden rounded-2xl shadow-2xl ring-1 ring-slate-300'
              }`}
              data-cpe-device={device}
            >
              <CustomPageSurface
                title={title}
                excerpt={excerpt}
                pageSettings={{
                  ...(pageSettings || {}),
                  containerWidth:
                    (containerWidth as CustomPageSettings['containerWidth']) ||
                    pageSettings?.containerWidth,
                  backgroundColor: backgroundColor ?? pageSettings?.backgroundColor,
                  showPageTitle,
                }}
                globalStyles={globalStyles}
                customCss={pageCustomCss}
                blocks={blocks}
                customFields={customFields}
                showTitle={showPageTitle !== false}
                editableTitle={Boolean(onUpdateTitle)}
                titlePlaceholder={isTemplateMode ? 'Template Name' : 'Add title'}
                onUpdateTitle={onUpdateTitle}
                onTitleKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (blocks.length === 0) {
                      onAddBlock('PARAGRAPH');
                    } else {
                      onSelectBlock(blocks[0].id);
                    }
                  }
                }}
                showCustomFieldsMeta={showCustomFieldsMeta}
                afterBlocks={
                  blocks.length > 0 && !distractionFree && !zoomOut && canvasToolMode === 'edit' ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onDragOver={(e) => {
                        if (isSupportedDropPayload(e.dataTransfer)) {
                          e.preventDefault();
                          setDragDropIndex({ parentId: null, index: blocks.length });
                        }
                      }}
                      onDragLeave={() =>
                        setDragDropIndex((cur) =>
                          cur?.parentId === null && cur.index === blocks.length ? null : cur
                        )
                      }
                      onDrop={(e) => {
                        handleDropAtTarget(e, null, blocks.length);
                      }}
                      className="relative"
                    >
                      {dragDropIndex?.parentId === null && dragDropIndex.index === blocks.length && (
                        <div className="absolute left-0 right-0 -top-2.5 h-1 rounded-full bg-blue-600 transition-all" />
                      )}
                      <div
                        onClick={() => setEmptySlashOpen((v) => !v)}
                        className={`mb-2 py-3 px-4 rounded-xl border border-dashed text-center text-xs font-medium cursor-pointer transition ${
                          dragDropIndex?.parentId === null && dragDropIndex.index === blocks.length
                            ? 'border-blue-500 bg-blue-50/70 text-blue-700'
                            : 'border-slate-200 hover:border-blue-300 text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        + Drag element from left or click (+) to add
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={emptyLineText}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val.startsWith('/')) {
                              setEmptyLineText(val);
                              setEmptySlashOpen(true);
                            } else if (val.length > 0) {
                              setEmptyLineText('');
                              setEmptySlashOpen(false);
                              onAddBlock('PARAGRAPH', {
                                index: blocks.length,
                                initialContent: { text: val },
                              });
                            } else {
                              setEmptyLineText('');
                              setEmptySlashOpen(false);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setEmptyLineText('');
                              setEmptySlashOpen(false);
                            } else if (e.key === 'Enter' && !emptyLineText.startsWith('/')) {
                              e.preventDefault();
                              onAddBlock('PARAGRAPH', { index: blocks.length });
                            }
                          }}
                          placeholder="Type / to choose a block"
                          aria-label="Type / to add another block"
                          className="flex-1 bg-transparent border-0 outline-none text-[15px] text-[#1e1e1e] placeholder:text-[#757575] py-1 focus:ring-0"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setEmptyLineText('');
                            setEmptySlashOpen((v) => !v);
                          }}
                          title="Add block at end"
                          className="w-6 h-6 rounded-[2px] bg-[#1e1e1e] hover:bg-[#3858e9] text-white flex items-center justify-center shrink-0 transition"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      {emptySlashOpen && (
                        <div className="mt-2 relative z-50">
                          <SlashCommandMenu
                            externalQuery={emptyLineText.startsWith('/') ? emptyLineText.slice(1) : undefined}
                            hideSearchInput={emptyLineText.startsWith('/')}
                            recentBlockTypes={recentBlockTypes}
                            patterns={patterns}
                            onSelectPattern={(pat) => {
                              onInsertPattern?.(pat, null, blocks.length);
                              setEmptyLineText('');
                              setEmptySlashOpen(false);
                            }}
                            onBrowseAll={onBrowseAllBlocks}
                            onSelect={(type) => {
                              onAddBlock(type, { index: blocks.length });
                              setEmptyLineText('');
                              setEmptySlashOpen(false);
                            }}
                            onClose={() => {
                              setEmptyLineText('');
                              setEmptySlashOpen(false);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ) : undefined
                }
              >
          {blocks.length === 0 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              onDragOver={(e) => {
                if (isSupportedDropPayload(e.dataTransfer)) {
                  e.preventDefault();
                  setDragDropIndex({ parentId: null, index: 0 });
                }
              }}
              onDragLeave={() => setDragDropIndex(null)}
              onDrop={(e) => {
                handleDropAtTarget(e, null, 0);
              }}
              className="relative pt-1"
            >
              {dragDropIndex?.parentId === null && dragDropIndex.index === 0 && (
                <div className="h-0.5 rounded-full bg-[#3858e9] mb-2 transition-all" />
              )}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={emptyLineText}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('/')) {
                      setEmptyLineText(val);
                      setEmptySlashOpen(true);
                    } else if (val.length > 0) {
                      setEmptyLineText('');
                      setEmptySlashOpen(false);
                      onAddBlock('PARAGRAPH', { initialContent: { text: val } });
                    } else {
                      setEmptyLineText('');
                      setEmptySlashOpen(false);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setEmptyLineText('');
                      setEmptySlashOpen(false);
                    } else if (e.key === 'Enter' && !emptyLineText.startsWith('/')) {
                      e.preventDefault();
                      onAddBlock('PARAGRAPH');
                    }
                  }}
                  placeholder="Type / to choose a block"
                  aria-label="Type / to choose a block"
                  className="flex-1 bg-transparent border-0 outline-none text-[15px] text-[#1e1e1e] placeholder:text-[#757575] py-1 focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => {
                    setEmptyLineText('');
                    setEmptySlashOpen((v) => !v);
                  }}
                  title="Add block"
                  aria-label="Add block"
                  className="w-6 h-6 rounded-[2px] bg-[#1e1e1e] hover:bg-[#3858e9] text-white flex items-center justify-center shrink-0 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {emptySlashOpen && (
                <div className="mt-2 relative z-50">
                  <SlashCommandMenu
                    externalQuery={emptyLineText.startsWith('/') ? emptyLineText.slice(1) : undefined}
                    hideSearchInput={emptyLineText.startsWith('/')}
                    recentBlockTypes={recentBlockTypes}
                    patterns={patterns}
                    onSelectPattern={(pat) => {
                      onInsertPattern?.(pat);
                      setEmptyLineText('');
                      setEmptySlashOpen(false);
                    }}
                    onBrowseAll={onBrowseAllBlocks}
                    onSelect={(type) => {
                      onAddBlock(type);
                      setEmptyLineText('');
                      setEmptySlashOpen(false);
                    }}
                    onClose={() => {
                      setEmptyLineText('');
                      setEmptySlashOpen(false);
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <>
              {rootMoreBlocks.length > 1 && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">More: This block can only be used once.</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectBlock(rootMoreBlocks[0].id, {})}
                      className="px-2.5 py-1 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 font-semibold"
                    >
                      Find original
                    </button>
                    <button
                      type="button"
                      onClick={() => rootMoreBlocks[1] && onDeleteBlock(rootMoreBlocks[1].id)}
                      className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold"
                    >
                      Remove extra
                    </button>
                  </div>
                </div>
              )}
              {blocks.map((block, blockIdx) => (
                <div
                  key={block.id}
                  data-cpe-root-id={block.id}
                  onDragOver={(e) => {
                    if (isSupportedDropPayload(e.dataTransfer)) {
                      e.preventDefault();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const dropIdx = e.clientY < rect.top + rect.height / 2 ? blockIdx : blockIdx + 1;
                      setDragDropIndex({ parentId: null, index: dropIdx });
                    }
                  }}
                  onDrop={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const dropIdx = e.clientY < rect.top + rect.height / 2 ? blockIdx : blockIdx + 1;
                    handleDropAtTarget(e, null, dropIdx, block.id);
                  }}
                  onClick={(e) => {
                    if (canvasToolMode === 'select') {
                      onSelectBlock(block.id, { shiftKey: e.shiftKey, metaOrCtrlKey: e.ctrlKey || e.metaKey });
                    }
                  }}
                  onDoubleClick={() => {
                    if (canvasToolMode === 'select' && onChangeCanvasToolMode) {
                      onChangeCanvasToolMode('edit');
                    }
                  }}
                  className={`relative ${canvasToolMode === 'select' ? 'cursor-pointer select-none' : ''} ${
                    zoomOut
                      ? 'rounded-2xl border-2 border-dashed border-slate-300/90 p-3 hover:border-blue-500 transition group/zoom'
                      : ''
                  }`}
                >
                  {((dragDropIndex?.parentId === null && dragDropIndex.index === blockIdx) || moveToState?.targetIndex === blockIdx) && (
                    <div className="absolute left-0 right-0 -top-2.5 h-1 rounded-full bg-blue-600 transition-all z-20 pointer-events-none" />
                  )}
                  {zoomOut && (
                    <div className="mb-2 flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900/90 text-white text-[11px] font-semibold">
                      <span>Section #{blockIdx + 1} · {block.metadataName || block.type}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={(e) => { e.stopPropagation(); onMoveBlock(block.id, 'up'); }} className="p-1 hover:bg-slate-700 rounded">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={(e) => { e.stopPropagation(); onMoveBlock(block.id, 'down'); }} className="p-1 hover:bg-slate-700 rounded">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={(e) => { e.stopPropagation(); onDuplicateBlock(block.id); }} className="p-1 hover:bg-slate-700 rounded">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={(e) => { e.stopPropagation(); onDeleteBlock(block.id); }} className="p-1 hover:bg-red-600 rounded text-red-300">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <BaselineBlockEditor
                    block={block}
                    canvasToolMode={canvasToolMode}
                    pageTitle={title}
                    siteName={siteName}
                    globalStyles={globalStyles}
                    customFields={customFields}
                    templates={templates}
                    patterns={patterns}
                    recentBlockTypes={recentBlockTypes}
                    installedDirectoryIds={installedDirectoryIds}
                    device={device}
                    selectedBlockId={selectedBlockId}
                    multiSelectedIds={multiSelectedIds}
                    spotlightMode={spotlightMode}
                    onSelectBlock={(id, opts) => onSelectBlock(id, opts)}
                    onUpdateBlock={onUpdateBlock}
                    onUpdateContent={onUpdateBlockContent}
                    onQuickAddChild={(parentId, type) => onAddBlock(type, { parentId })}
                    onInsertChildAt={(parentId, type, index) => onAddBlock(type, { parentId, index })}
                    onDropIntoContainer={(e, parentId, idx) => handleDropAtTarget(e, parentId, idx)}
                    onInsertRelativeBlock={onInsertRelativeBlock}
                    onBackspaceEmptyBlock={onBackspaceEmptyBlock}
                    onReplaceBlockWithType={onReplaceBlockWithType}
                    onInsertPattern={onInsertPattern}
                    onRecoverBlock={onRecoverBlock}
                    onTransformToHtml={(id) => onTransformBlock?.(id, 'CUSTOM_HTML')}
                    onConvertToClassic={(id) => onTransformBlock?.(id, 'CLASSIC')}
                    onConvertClassicToBlocks={onConvertClassicToBlocks}
                    onCopyBlock={onCopyBlock}
                    onInstallDirectoryBlock={onInstallDirectoryBlock}
                    onDeleteBlock={onDeleteBlock}
                    onBrowseAllBlocks={onBrowseAllBlocks}
                    onOpenMediaLibrary={onOpenMediaPickerForBlock}
                    onOpenTemplateEditor={onOpenTemplateEditor}
                    onDetachPattern={onDetachPattern}
                    onEditPattern={onEditPattern}
                    renderBlockToolbar={renderBlockToolbar}
                  />

                  {/* Between-block + Inserter & Drag-and-Drop Dropzone */}
                  {!distractionFree && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onDragOver={(e) => {
                        if (isSupportedDropPayload(e.dataTransfer)) {
                          e.preventDefault();
                          setDragDropIndex({ parentId: null, index: blockIdx + 1 });
                        }
                      }}
                      onDragLeave={() =>
                        setDragDropIndex((cur) =>
                          cur?.parentId === null && cur.index === blockIdx + 1 ? null : cur
                        )
                      }
                      onDrop={(e) => {
                        handleDropAtTarget(e, null, blockIdx + 1);
                      }}
                      className={`group/ins absolute left-0 right-0 top-full z-20 flex items-center justify-center ${
                        zoomOut ? '-mt-4 h-8' : '-mt-2.5 h-5'
                      }`}
                    >
                      <div
                        className={`w-full transition ${
                          (dragDropIndex?.parentId === null && dragDropIndex.index === blockIdx + 1) ||
                          moveToState?.targetIndex === blockIdx + 1
                            ? 'h-1 rounded-full bg-blue-600 opacity-100'
                            : zoomOut
                              ? 'h-px bg-blue-300 opacity-80'
                              : 'cpe-hover-only h-px bg-blue-400 opacity-0 group-hover/ins:opacity-100'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setInserterAfterId(inserterAfterId === block.id ? null : block.id)}
                        title={zoomOut ? 'Add section or pattern here' : 'Insert block here'}
                        className={`absolute flex items-center justify-center shadow transition ${
                          zoomOut
                            ? 'px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold gap-1 opacity-100 hover:bg-blue-700'
                            : 'cpe-hover-only w-6 h-6 rounded-full bg-blue-600 text-white opacity-0 group-hover/ins:opacity-100 hover:scale-110'
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {zoomOut && <span>Add Pattern / Section</span>}
                      </button>

                      {inserterAfterId === block.id && (
                        <div className="absolute top-7 z-50">
                          <SlashCommandMenu
                            recentBlockTypes={recentBlockTypes}
                            patterns={patterns}
                            onSelectPattern={(pat) => onInsertPattern?.(pat, null, blockIdx + 1)}
                            onBrowseAll={onBrowseAllBlocks}
                            onSelect={(type) => {
                              onInsertRelativeBlock(block.id, type, 'after');
                              setInserterAfterId(null);
                            }}
                            onClose={() => setInserterAfterId(null)}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

            </>
          )}
              </CustomPageSurface>
            </div>
          </div>
        </div>

        {showCustomFieldsPanel && onChangeCustomFields && (
          <div className="mx-auto mt-4 w-full max-w-3xl">
            <CustomFieldsPanel
              customFields={customFields}
              availableKeys={availableCustomFieldKeys}
              onChange={onChangeCustomFields}
            />
          </div>
        )}

        {showHeaderFooter && (
          <div className="mx-auto mt-2 w-fit px-3 py-1 rounded-full bg-slate-900 text-white/90 text-[11px] font-semibold flex items-center justify-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            {siteName} — Website footer active
          </div>
        )}
      </div>

      {/* Bottom Block Breadcrumb Bar (hidden in Distraction-Free Mode or via Preferences) */}
      {!distractionFree && showBlockBreadcrumbs && (
        <nav
          aria-label="Block Breadcrumb"
          className="h-8 px-4 bg-white border-t border-slate-200 flex items-center gap-1 text-[11px] shrink-0 overflow-x-auto"
        >
        <button
          type="button"
          onClick={() => onSelectBlock(null)}
          className={`px-1.5 py-0.5 rounded font-semibold transition ${
            breadcrumbChain.length === 0
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {isTemplateMode ? 'Template' : 'Page'}
        </button>
        {breadcrumbChain.map((item, idx) => {
          const isLast = idx === breadcrumbChain.length - 1;
          return (
            <React.Fragment key={item.id}>
              <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
              <button
                type="button"
                onClick={() => onSelectBlock(item.id)}
                className={`px-1.5 py-0.5 rounded font-semibold capitalize truncate max-w-[140px] transition ${
                  isLast
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {item.type.toLowerCase().replace(/_/g, ' ')}
              </button>
            </React.Fragment>
          );
        })}
        </nav>
      )}
    </div>
  );
};
