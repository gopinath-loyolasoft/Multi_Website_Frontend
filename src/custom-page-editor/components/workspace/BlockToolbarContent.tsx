import React, { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalSpaceBetween,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  BoxSelect,
  ChevronDown,
  ClipboardPaste,
  Code,
  Contrast,
  Copy,
  CornerLeftUp,
  Crop,
  GripVertical,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Keyboard,
  Layers,
  Link2,
  Lock,
  Maximize2,
  MessageSquareText,
  MoreVertical,
  Move,
  Paintbrush,
  Plus,
  RefreshCw,
  RemoveFormatting,
  Settings as SettingsIcon,
  Strikethrough,
  Subscript,
  Superscript,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react';
import {
  BlockAlignValue,
  EditorBlock,
  EditorBlockStyles,
  EditorBlockType,
} from '../../types/customPageEditor.types';
import { findParentChain } from '../../utils/blockTree';
import { getAvailableTransformTargets } from '../../utils/blockTransformHelper';
import { getBlockStyleVariations } from '../../constants/blockCatalog';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { DUOTONE_PRESETS } from '../blocks/blockStyleMapper';
import { applySelectionRichFormat } from '../blocks/RichTextEditable';
import { SlashCommandMenu } from './SlashCommandMenu';

const RICH_TEXT_BLOCK_TYPES = new Set<EditorBlockType>([
  'TEXT_BLOCK',
  'PARAGRAPH',
  'HEADING',
  'QUOTE',
  'PULLQUOTE',
  'BUTTON',
  'CODE',
  'PREFORMATTED',
  'POETRY',
  'CLASSIC',
  'IMAGE',
  'COVER',
  'AUDIO',
  'VIDEO',
  'GALLERY',
  'FILE',
]);

const ALIGNABLE_TEXT_TYPES = new Set<EditorBlockType>([
  'TEXT_BLOCK',
  'PARAGRAPH',
  'HEADING',
  'QUOTE',
  'PULLQUOTE',
  'CODE',
  'PREFORMATTED',
  'POETRY',
  'IMAGE',
  'COVER',
  'VIDEO',
  'GALLERY',
  'MEDIA_TEXT',
]);

interface BlockToolbarContentProps {
  variant?: 'floating' | 'pinned';
  showButtonLabels?: boolean;
  blocks: EditorBlock[];
  block: EditorBlock;
  recentBlockTypes?: EditorBlockType[];
  hasCopiedStyle: boolean;
  hasCopiedBlock?: boolean;
  onSelectBlock: (id: string) => void;
  onUpdateBlockContent: (id: string, partial: Record<string, any>) => void;
  onUpdateBlock?: (id: string, partial: Partial<EditorBlock>) => void;
  onUpdateBlockStyles?: (id: string, partial: Partial<EditorBlockStyles>) => void;
  onAddBlock: (type: EditorBlockType, options?: { parentId?: string | null; index?: number }) => void;
  onInsertRelativeBlock: (targetId: string, type: EditorBlockType, position: 'before' | 'after') => void;
  onMoveBlock: (id: string, direction: 'up' | 'down') => void;
  onMoveBlockTo?: (sourceId: string, targetParentId: string | null, targetIndex: number) => void;
  onStartMoveToMode?: (blockId: string) => void;
  onTransformBlock?: (
    blockId: string,
    targetType: EditorBlockType,
    initialContent?: Record<string, any>
  ) => void;
  onUngroupBlock?: (blockId: string) => void;
  onCopyBlock?: (block: EditorBlock) => void;
  onCutBlock?: (block: EditorBlock) => void;
  onPasteBlockAfter?: (targetId: string) => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onOpenLockModal?: (block: EditorBlock) => void;
  onToggleLock: (id: string, locked: boolean) => void;
  onCopyStyle: (block: EditorBlock) => void;
  onPasteStyle: (blockId: string) => void;
  onSaveAsPattern: (block: EditorBlock) => void;
  onGroupBlock?: (blockId: string) => void;
  onUpdateBlockAlign?: (blockId: string, align: BlockAlignValue) => void;
  onBrowseAllBlocks?: () => void;
  onOpenMediaPickerForBlock?: (blockId: string) => void;
  onConvertClassicToBlocks?: (blockId: string) => void;
  onOpenBlockSettings?: () => void;
}

export const isBlockMoveLocked = (b: EditorBlock) => Boolean(b.lock?.move ?? b.isLocked);
export const isBlockRemoveLocked = (b: EditorBlock) => Boolean(b.lock?.remove ?? b.isLocked);

export const BlockToolbarContent: React.FC<BlockToolbarContentProps> = ({
  variant = 'floating',
  showButtonLabels = false,
  blocks,
  block,
  recentBlockTypes,
  hasCopiedStyle,
  hasCopiedBlock = false,
  onSelectBlock,
  onUpdateBlockContent,
  onUpdateBlock,
  onUpdateBlockStyles,
  onAddBlock,
  onInsertRelativeBlock,
  onMoveBlock,
  onMoveBlockTo,
  onStartMoveToMode,
  onTransformBlock,
  onUngroupBlock,
  onCopyBlock,
  onCutBlock,
  onPasteBlockAfter,
  onDuplicateBlock,
  onDeleteBlock,
  onOpenLockModal,
  onToggleLock,
  onCopyStyle,
  onPasteStyle,
  onSaveAsPattern,
  onGroupBlock,
  onUpdateBlockAlign,
  onBrowseAllBlocks,
  onOpenMediaPickerForBlock,
  onConvertClassicToBlocks,
  onOpenBlockSettings,
}) => {
  const [transformOpen, setTransformOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [alignOpen, setAlignOpen] = useState(false);
  const [constrainedAlignOpen, setConstrainedAlignOpen] = useState(false);
  const [resizeActive, setResizeActive] = useState(false);
  const [imageAlignOpen, setImageAlignOpen] = useState(false);
  const [duotoneOpen, setDuotoneOpen] = useState(false);
  const [imageLinkOpen, setImageLinkOpen] = useState(false);
  const [levelOpen, setLevelOpen] = useState(false);
  const [richMoreOpen, setRichMoreOpen] = useState(false);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [styleVariationsOpen, setStyleVariationsOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkNewTab, setLinkNewTab] = useState(false);
  const [linkRel, setLinkRel] = useState('');
  const [navPages, setNavPages] = useState<{ id: string; slug: string; title: string }[]>([]);
  const [toolbarInserter, setToolbarInserter] = useState<{
    mode: 'before' | 'after' | 'parent';
    parentId?: string;
  } | null>(null);

  useEffect(() => {
    if (!linkPopoverOpen && !imageLinkOpen) return;
    let active = true;
    customPageEditorApi
      .getPublishedNavList()
      .then((list) => {
        if (active) setNavPages(list || []);
      })
      .catch(() => {
        if (active) setNavPages([]);
      });
    return () => {
      active = false;
    };
  }, [linkPopoverOpen, imageLinkOpen]);

  useEffect(() => {
    setResizeActive(false);
  }, [block.id]);

  useEffect(() => {
    const onSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ blockId: string; active: boolean }>).detail;
      if (detail?.blockId === block.id) {
        setResizeActive(Boolean(detail.active));
      }
    };
    window.addEventListener('cpe-resize-sync', onSync);
    return () => window.removeEventListener('cpe-resize-sync', onSync);
  }, [block.id]);

  const chain = findParentChain(blocks, block.id);
  const parentBlock = chain.length > 1 ? chain[chain.length - 2] : null;
  const parentChildIndex = parentBlock?.children
    ? parentBlock.children.findIndex((c) => c.id === block.id)
    : -1;
  const transformTargets = getAvailableTransformTargets(block);
  const canUngroup =
    ['GROUP', 'ROW', 'STACK', 'COLUMNS', 'GRID'].includes(block.type) &&
    Boolean(block.children && block.children.length > 0);
  const moveLocked = isBlockMoveLocked(block);
  const removeLocked = isBlockRemoveLocked(block);
  const hasAnyLock = moveLocked || removeLocked;
  const isFloating = variant === 'floating';

  const btnCls = isFloating
    ? 'p-1 rounded hover:bg-slate-100 text-slate-700 hover:text-slate-900 inline-flex items-center gap-1'
    : 'px-1.5 py-1 rounded hover:bg-[#f0f0f0] text-[#1e1e1e] inline-flex items-center gap-1';

  const dividerCls = isFloating ? 'h-4 w-px bg-slate-200 mx-0.5' : 'h-4 w-px bg-slate-300 mx-1';
  const dropdownCls =
    'absolute left-0 top-full mt-1.5 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1 text-xs text-slate-800 z-50 flex flex-col whitespace-normal';
  const menuItemCls =
    'block w-full px-3 py-1.5 text-left hover:bg-blue-50 hover:text-blue-700 font-medium whitespace-normal';

  const supportsRichText = RICH_TEXT_BLOCK_TYPES.has(block.type) && block.type !== 'IMAGE';
  const supportsTextAlign =
    ALIGNABLE_TEXT_TYPES.has(block.type) && block.type !== 'IMAGE' && Boolean(onUpdateBlockStyles);
  const currentAlign = block.styles?.typography?.textAlign || 'left';

  const filteredNavSuggestions = linkUrl.trim()
    ? navPages.filter(
        (p) =>
          p.title.toLowerCase().includes(linkUrl.trim().toLowerCase()) ||
          p.slug.toLowerCase().includes(linkUrl.trim().toLowerCase())
      )
    : navPages.slice(0, 6);

  return (
    <div
      className={
        isFloating
          ? 'inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-white text-slate-800 border border-slate-200 shadow-lg text-xs whitespace-nowrap relative'
          : 'flex items-center gap-0.5 flex-wrap text-xs whitespace-nowrap relative'
      }
    >
      {/* Parent Selector & Add Inside Parent */}
      {parentBlock && (
        <div className="flex items-center gap-0.5 pr-1 mr-0.5 border-r border-slate-500/30">
          <button
            type="button"
            onClick={() => onSelectBlock(parentBlock.id)}
            title={`Select Parent (${parentBlock.type})`}
            className={btnCls}
          >
            <CornerLeftUp className="w-3.5 h-3.5 text-[#3858e9]" />
            {!isFloating && showButtonLabels && <span className="text-[11px] font-medium">Parent</span>}
          </button>
          <button
            type="button"
            onClick={() =>
              setToolbarInserter((cur) =>
                cur?.mode === 'parent' ? null : { mode: 'parent', parentId: parentBlock.id }
              )
            }
            title={`Add block inside ${parentBlock.type}`}
            className={btnCls}
          >
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
          </button>
        </div>
      )}

      {/* Free-Move 4-Way Handle (8px Grid Snap) */}
      {!moveLocked && onUpdateBlockStyles && (
        <div className="inline-flex items-center gap-0.5">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const wrapper = document.querySelector<HTMLElement>(`[data-cpe-block-id="${block.id}"]`);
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
                onUpdateBlockStyles(block.id, {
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
                });
              };
              window.addEventListener('mousemove', onMove);
              window.addEventListener('mouseup', onUp);
            }}
            title="Drag to freely position block on canvas (8px grid)"
            className={`p-1 rounded transition cursor-move ${
              block.styles?.position?.mode === 'floating'
                ? 'bg-blue-600 text-white'
                : 'hover:bg-slate-100 text-blue-600'
            }`}
          >
            <Move className="w-3.5 h-3.5" />
          </button>
          {block.styles?.position?.mode === 'floating' && (
            <button
              type="button"
              onClick={() =>
                onUpdateBlockStyles(block.id, {
                  position: { ...block.styles?.position, mode: 'flow', posX: undefined, posY: undefined },
                })
              }
              title="Reset block back to normal document flow"
              className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100"
            >
              Flow
            </button>
          )}
        </div>
      )}

      {/* Resize Toggle (shows 8-point bounding handles only when needed) */}
      {!block.isLocked && !['SPACER', 'COLUMNS', 'MEDIA_TEXT'].includes(block.type) && (
        <button
          type="button"
          onClick={() => {
            const next = !resizeActive;
            setResizeActive(next);
            window.dispatchEvent(
              new CustomEvent('cpe-toggle-resize', { detail: { blockId: block.id, active: next } })
            );
          }}
          title={resizeActive ? 'Hide resize handles' : 'Resize block (show 8-point handles)'}
          aria-pressed={resizeActive}
          className={`p-1 rounded transition ${
            resizeActive ? 'bg-blue-600 text-white' : btnCls
          }`}
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Drag Grip Handle (floating toolbar) */}
      {isFloating && !moveLocked && onMoveBlockTo && (
        <div
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData('application/x-cpe-move-id', block.id);
            e.dataTransfer.effectAllowed = 'move';
          }}
          title="Drag to reorder block"
          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </div>
      )}

      {/* Transform To Switcher */}
      <div className="relative">
        <button
          type="button"
          disabled={transformTargets.length === 0 || !onTransformBlock}
          onClick={() => setTransformOpen((v) => !v)}
          title={transformTargets.length > 0 ? 'Transform block type' : block.type}
          className={
            isFloating
              ? `px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                  transformTargets.length > 0 && onTransformBlock
                    ? 'text-[#3858e9] hover:bg-blue-50'
                    : 'text-[#3858e9] cursor-default'
                }`
              : 'px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 font-bold text-[10px] uppercase inline-flex items-center gap-1 disabled:opacity-90'
          }
        >
          {transformTargets.length > 0 && onTransformBlock && <RefreshCw className="w-2.5 h-2.5" />}
          <span>{block.type}</span>
        </button>

        {transformOpen && transformTargets.length > 0 && onTransformBlock && (
          <div className={dropdownCls}>
            <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Transform To
            </div>
            {transformTargets.map((t) => (
              <button
                key={t.type}
                type="button"
                onClick={() => {
                  onTransformBlock(block.id, t.type);
                  setTransformOpen(false);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-blue-50 hover:text-blue-700 font-medium"
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Block-Moving Arrows */}
      {!moveLocked && (
        <>
          <button
            type="button"
            onClick={() => onMoveBlock(block.id, 'up')}
            title="Move Up"
            className={btnCls}
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMoveBlock(block.id, 'down')}
            title="Move Down"
            className={btnCls}
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </>
      )}

      {/* Button Style Switcher (Fill / Outline) */}
      {block.type === 'BUTTON' && (
        <select
          value={block.content?.variant || 'fill'}
          title="Button style"
          onChange={(e) => onUpdateBlockContent(block.id, { variant: e.target.value })}
          className="px-1 py-0.5 rounded border border-slate-300 bg-white text-[10px] text-slate-700"
        >
          <option value="fill">Fill</option>
          <option value="outline">Outline</option>
        </select>
      )}

      {/* Add Column (+) on a Column block */}
      {block.type === 'COLUMN' && parentBlock?.type === 'COLUMNS' && (
        <button
          type="button"
          onClick={() =>
            onAddBlock('COLUMN', {
              parentId: parentBlock.id,
              index: parentChildIndex >= 0 ? parentChildIndex + 1 : undefined,
            })
          }
          title="Add column after this column"
          className={btnCls}
        >
          <Plus className="w-3.5 h-3.5 text-emerald-400" />
          {!isFloating && showButtonLabels && <span className="text-[11px]">Add column</span>}
        </button>
      )}

      {/* List Options in toolbar */}
      {block.type === 'LIST' && (
        <>
          <button
            type="button"
            onClick={() =>
              onUpdateBlockContent(block.id, {
                ordered: !block.content?.ordered,
                listStyleType: block.content?.ordered ? 'disc' : 'decimal',
              })
            }
            title={block.content?.ordered ? 'Switch to bulleted list' : 'Switch to numbered list'}
            className={`${btnCls} text-[11px] font-semibold`}
          >
            {block.content?.ordered ? 'Numbered' : 'Bulleted'}
          </button>
          {onAddBlock && (
            <button
              type="button"
              onClick={() => onAddBlock('LIST_ITEM', { parentId: block.id })}
              title="Add list item"
              className={btnCls}
            >
              <Plus className="w-3.5 h-3.5 text-emerald-600" />
              {(!isFloating || showButtonLabels) && <span className="text-[11px]">Add item</span>}
            </button>
          )}
        </>
      )}

      {/* List Item Indent / Outdent / Reorder / Delete */}
      {block.type === 'LIST_ITEM' && parentBlock?.type === 'LIST' && onUpdateBlock && (() => {
        const siblings = (parentBlock.children || []).filter((ch) => ch.type === 'LIST_ITEM');
        const itemIndex = siblings.findIndex((ch) => ch.id === block.id);
        const currentLevel = Math.max(0, Math.min(6, Number(block.content?.level || 0)));
        const applyItems = (next: EditorBlock[]) => {
          const nonList = (parentBlock.children || []).filter((ch) => ch.type !== 'LIST_ITEM');
          onUpdateBlock(parentBlock.id, { children: [...next, ...nonList] });
        };
        return (
          <>
            <button
              type="button"
              disabled={currentLevel === 0}
              onClick={() =>
                applyItems(
                  siblings.map((it) =>
                    it.id === block.id
                      ? { ...it, content: { ...it.content, level: Math.max(0, currentLevel - 1) } }
                      : it
                  )
                )
              }
              title="Outdent list item (Shift+Tab)"
              className={`${btnCls} disabled:opacity-30 text-[11px]`}
            >
              ←
            </button>
            <button
              type="button"
              disabled={currentLevel >= 6}
              onClick={() =>
                applyItems(
                  siblings.map((it) =>
                    it.id === block.id
                      ? { ...it, content: { ...it.content, level: Math.min(6, currentLevel + 1) } }
                      : it
                  )
                )
              }
              title="Indent list item (Tab)"
              className={`${btnCls} disabled:opacity-30 text-[11px]`}
            >
              →
            </button>
            <button
              type="button"
              disabled={itemIndex <= 0}
              onClick={() => {
                if (itemIndex <= 0) return;
                const next = [...siblings];
                const [moved] = next.splice(itemIndex, 1);
                next.splice(itemIndex - 1, 0, moved);
                applyItems(next);
              }}
              title="Move item up"
              className={`${btnCls} disabled:opacity-30 text-[11px]`}
            >
              ↑
            </button>
            <button
              type="button"
              disabled={itemIndex < 0 || itemIndex >= siblings.length - 1}
              onClick={() => {
                if (itemIndex < 0 || itemIndex >= siblings.length - 1) return;
                const next = [...siblings];
                const [moved] = next.splice(itemIndex, 1);
                next.splice(itemIndex + 1, 0, moved);
                applyItems(next);
              }}
              title="Move item down"
              className={`${btnCls} disabled:opacity-30 text-[11px]`}
            >
              ↓
            </button>
          </>
        );
      })()}

      {/* Accordion Add Item + Heading Level */}
      {block.type === 'ACCORDION' && (
        <>
          <button
            type="button"
            onClick={() => onAddBlock('ACCORDION_ITEM', { parentId: block.id })}
            title="Add Accordion Item"
            className={btnCls}
          >
            <Plus className="w-3.5 h-3.5" />
            {(!isFloating || showButtonLabels) && <span className="text-[11px]">Add Item</span>}
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setLevelOpen((v) => !v)}
              title="Change accordion heading level"
              className={`${btnCls} font-bold text-[11px] px-1.5`}
            >
              H{Number(block.content?.headingLevel || 3)}
            </button>
            {levelOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-36 rounded-xl bg-white border border-slate-200 shadow-xl p-1 text-xs text-slate-800 z-50 grid grid-cols-3 gap-1">
                {[1, 2, 3, 4, 5, 6].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      onUpdateBlockContent(block.id, { headingLevel: lvl });
                      setLevelOpen(false);
                    }}
                    className={`py-1 rounded font-bold ${
                      Number(block.content?.headingLevel || 3) === lvl
                        ? 'bg-blue-600 text-white'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    H{lvl}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Quick Justification + Vertical Alignment for Row / Buttons */}
      {(block.type === 'ROW' || block.type === 'BUTTONS') && block.layout?.type === 'flex' && onUpdateBlock && (
        <>
          <div className="flex items-center gap-0.5 pl-1 border-l border-slate-500/30">
            {(
              [
                { val: 'flex-start', title: 'Justify left', icon: AlignLeft },
                { val: 'center', title: 'Justify center', icon: AlignCenter },
                { val: 'flex-end', title: 'Justify right', icon: AlignRight },
                { val: 'space-between', title: 'Space between items', icon: AlignHorizontalSpaceBetween },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.val}
                  type="button"
                  title={opt.title}
                  onClick={() =>
                    onUpdateBlock(block.id, {
                      layout: { ...block.layout, justifyContent: opt.val },
                    })
                  }
                  className={`${btnCls} ${
                    (block.layout?.justifyContent || 'flex-start') === opt.val
                      ? 'bg-blue-600 text-white'
                      : ''
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
          <select
            value={block.layout.alignItems || 'stretch'}
            title="Vertical alignment"
            onChange={(e) =>
              onUpdateBlock(block.id, {
                layout: { ...block.layout, alignItems: e.target.value as any },
              })
            }
            className="px-1 py-0.5 rounded border border-slate-300 bg-white text-[10px] text-slate-700"
          >
            <option value="stretch">Stretch</option>
            <option value="flex-start">Top</option>
            <option value="center">Middle</option>
            <option value="flex-end">Bottom</option>
          </select>
        </>
      )}

      {/* Heading Level Switcher (H1–H6) */}
      {block.type === 'HEADING' && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setLevelOpen((v) => !v)}
            title="Change heading level"
            className={`${btnCls} font-bold text-[11px] px-1.5`}
          >
            H{block.content?.level || 2}
          </button>
          {levelOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-36 rounded-xl bg-white border border-slate-200 shadow-xl p-1 text-xs text-slate-800 z-50 grid grid-cols-3 gap-1">
              {[1, 2, 3, 4, 5, 6].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    onUpdateBlockContent(block.id, { level: lvl });
                    setLevelOpen(false);
                  }}
                  className={`py-1 rounded font-bold ${
                    Number(block.content?.level || 2) === lvl
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  H{lvl}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Constrained Alignment (None / Wide / Full) for non-IMAGE */}
      {block.type !== 'IMAGE' && parentBlock?.layout?.type === 'constrained' && onUpdateBlockAlign && (
        isFloating ? (
          <div className="relative flex items-center pl-1 border-l border-slate-500/30">
            <button
              type="button"
              onClick={() => setConstrainedAlignOpen((o) => !o)}
              title="Block width alignment"
              className={`${btnCls} text-[10px] font-semibold capitalize`}
            >
              <span>{block.styles?.align || 'none'}</span>
              <ChevronDown className="w-2.5 h-2.5 opacity-75" />
            </button>
            {constrainedAlignOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setConstrainedAlignOpen(false)} />
                <div className="absolute left-0 top-full mt-1.5 w-28 rounded-xl bg-white border border-slate-200 shadow-xl py-1 text-xs text-slate-800 z-50 flex flex-col">
                  {(['none', 'wide', 'full'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onUpdateBlockAlign(block.id, opt);
                        setConstrainedAlignOpen(false);
                      }}
                      className={`block w-full px-3 py-1.5 text-left capitalize font-medium hover:bg-blue-50 hover:text-blue-700 ${
                        (block.styles?.align || 'none') === opt ? 'bg-blue-50 text-blue-700 font-semibold' : ''
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-0.5 pl-1 border-l border-slate-500/30">
            {(['none', 'wide', 'full'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => onUpdateBlockAlign(block.id, opt)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold capitalize ${
                  (block.styles?.align || 'none') === opt
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )
      )}

      {/* WordPress 7.2 Image Block Toolbar Controls: Align | Duotone | Link | Crop | Caption | Add Text Over Image */}
      {block.type === 'IMAGE' && (
        <>
          {onUpdateBlockAlign && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setImageAlignOpen((v) => !v)}
                title="Align image"
                className={btnCls}
              >
                {block.styles?.align === 'center' ? (
                  <AlignCenter className="w-3.5 h-3.5" />
                ) : block.styles?.align === 'right' ? (
                  <AlignRight className="w-3.5 h-3.5" />
                ) : (
                  <AlignLeft className="w-3.5 h-3.5" />
                )}
              </button>
              {imageAlignOpen && (
                <div className={dropdownCls}>
                  {(
                    [
                      { id: 'none', label: 'None' },
                      { id: 'left', label: 'Align left' },
                      { id: 'center', label: 'Align center' },
                      { id: 'right', label: 'Align right' },
                      { id: 'wide', label: 'Wide width' },
                      { id: 'full', label: 'Full width' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onUpdateBlockAlign(block.id, opt.id);
                        setImageAlignOpen(false);
                      }}
                      className={`${menuItemCls} ${
                        (block.styles?.align || 'none') === opt.id ? 'bg-blue-50 text-blue-700 font-bold' : ''
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {onUpdateBlockStyles && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDuotoneOpen((v) => !v)}
                title="Apply duotone filter"
                className={`${btnCls} ${block.styles?.duotonePreset || block.styles?.duotoneColors ? 'text-blue-400' : ''}`}
              >
                <Contrast className="w-3.5 h-3.5" />
              </button>
              {duotoneOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 top-full mt-1.5 w-52 rounded-xl bg-white border border-slate-200 shadow-xl p-2 text-xs text-slate-800 z-50 space-y-1.5 whitespace-normal"
                >
                  <div className="text-[11px] font-bold text-slate-700 px-1">Duotone Filter</div>
                  <div className="grid grid-cols-2 gap-1">
                    {DUOTONE_PRESETS.map((duo) => (
                      <button
                        key={duo.id || 'none'}
                        type="button"
                        onClick={() => {
                          onUpdateBlockStyles(block.id, {
                            duotonePreset: duo.id || undefined,
                            duotoneColors: undefined,
                          });
                          setDuotoneOpen(false);
                        }}
                        className={`px-2 py-1 rounded border text-[10px] font-medium flex items-center gap-1.5 ${
                          !block.styles?.duotoneColors && (block.styles?.duotonePreset || '') === duo.id
                            ? 'border-[#3858e9] bg-[#edf2fe] text-[#3858e9]'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                          style={{
                            background: `linear-gradient(135deg, ${duo.swatch[0]} 50%, ${duo.swatch[1]} 50%)`,
                          }}
                        />
                        <span className="truncate">{duo.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLinkUrl(block.content?.linkUrl || '');
                setLinkNewTab(Boolean(block.content?.openInNewTab));
                setImageLinkOpen((v) => !v);
              }}
              title="Insert link"
              className={`${btnCls} ${block.content?.linkType && block.content.linkType !== 'none' ? 'text-blue-400' : ''}`}
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            {imageLinkOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-full mt-1.5 w-72 rounded-xl bg-white border border-slate-200 shadow-2xl p-3 text-xs text-slate-800 z-50 space-y-2 whitespace-normal"
              >
                <div className="font-bold text-[11px] text-slate-700">Image Link Settings</div>
                <select
                  value={block.content?.linkType || 'none'}
                  onChange={(e) => onUpdateBlockContent(block.id, { linkType: e.target.value })}
                  className="w-full px-2 py-1.5 rounded border border-slate-300 bg-white text-[11px]"
                >
                  <option value="none">None</option>
                  <option value="custom">Custom URL</option>
                  <option value="media">Link to image file</option>
                  <option value="attachment">Link to attachment page</option>
                  <option value="lightbox">Expand on click (Lightbox)</option>
                </select>
                {(block.content?.linkType || 'none') === 'custom' && (
                  <>
                    <input
                      type="text"
                      placeholder="https://... or /page"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-[11px]"
                    />
                    {filteredNavSuggestions.length > 0 && (
                      <div className="max-h-24 overflow-y-auto border border-slate-100 rounded divide-y divide-slate-100">
                        {filteredNavSuggestions.map((pg) => (
                          <button
                            key={pg.id}
                            type="button"
                            onClick={() => setLinkUrl(`/${pg.slug}`)}
                            className="w-full px-2 py-1 text-left hover:bg-blue-50 flex items-center justify-between text-[11px]"
                          >
                            <span className="font-medium truncate">{pg.title}</span>
                            <span className="font-mono text-[10px] text-slate-400 shrink-0">/{pg.slug}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setImageLinkOpen(false)}
                        className="px-2 py-1 rounded border border-slate-200 text-[11px]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateBlockContent(block.id, {
                            linkType: 'custom',
                            linkUrl,
                            openInNewTab: linkNewTab,
                          });
                          setImageLinkOpen(false);
                        }}
                        className="px-2.5 py-1 rounded bg-blue-600 text-white font-semibold text-[11px]"
                      >
                        Apply
                      </button>
                    </div>
                  </>
                )}
                {['custom', 'media', 'attachment'].includes(block.content?.linkType || 'none') && (
                  <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={linkNewTab}
                      onChange={(e) => {
                        setLinkNewTab(e.target.checked);
                        onUpdateBlockContent(block.id, { openInNewTab: e.target.checked });
                      }}
                    />
                    <span>Open in new tab</span>
                  </label>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateBlockContent(block.id, {
                showCaption: !(
                  block.content?.showCaption || block.content?.caption || block.content?.captionHtml
                ),
              })
            }
            title="Add or toggle caption"
            className={`${btnCls} ${
              block.content?.showCaption || block.content?.caption || block.content?.captionHtml
                ? 'text-blue-400'
                : ''
            }`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
          </button>

          {onTransformBlock && (
            <button
              type="button"
              onClick={() => onTransformBlock(block.id, 'COVER')}
              title="Add text over image (Convert to Cover)"
              className={btnCls}
            >
              <Type className="w-3.5 h-3.5" />
            </button>
          )}
        </>
      )}

      {/* Text Alignment Switcher */}
      {supportsTextAlign && onUpdateBlockStyles && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setAlignOpen((v) => !v)}
            title="Change text alignment"
            className={btnCls}
          >
            {currentAlign === 'center' ? (
              <AlignCenter className="w-3.5 h-3.5" />
            ) : currentAlign === 'right' ? (
              <AlignRight className="w-3.5 h-3.5" />
            ) : currentAlign === 'justify' ? (
              <AlignJustify className="w-3.5 h-3.5" />
            ) : (
              <AlignLeft className="w-3.5 h-3.5" />
            )}
          </button>
          {alignOpen && (
            <div className="absolute left-0 top-full mt-1.5 flex items-center gap-0.5 p-1 rounded-xl bg-white border border-slate-200 shadow-xl text-slate-700 z-50">
              {(
                [
                  { id: 'left', icon: AlignLeft, label: 'Align left' },
                  { id: 'center', icon: AlignCenter, label: 'Align center' },
                  { id: 'right', icon: AlignRight, label: 'Align right' },
                  { id: 'justify', icon: AlignJustify, label: 'Justify' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => {
                      onUpdateBlockStyles(block.id, {
                        typography: { ...block.styles?.typography, textAlign: item.id },
                      });
                      setAlignOpen(false);
                    }}
                    className={`p-1.5 rounded-lg ${
                      currentAlign === item.id ? 'bg-blue-600 text-white' : 'hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Rich Text Inline Formatting Controls (Bold, Italic, Link, More ⌄) */}
      {supportsRichText && (
        <>
          <div className={dividerCls} />
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applySelectionRichFormat('bold');
            }}
            title="Bold (Ctrl+B)"
            className={btnCls}
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applySelectionRichFormat('italic');
            }}
            title="Italic (Ctrl+I)"
            className={btnCls}
          >
            <Italic className="w-3.5 h-3.5" />
          </button>

          {/* Insert / Edit Link Popover */}
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setLinkUrl(block.type === 'BUTTON' ? block.content?.url || '' : '');
                setLinkNewTab(Boolean(block.content?.openInNewTab));
                setLinkPopoverOpen((v) => !v);
              }}
              title="Insert link (Ctrl+K)"
              className={btnCls}
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            {linkPopoverOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute left-0 top-full mt-1.5 w-72 rounded-xl bg-white border border-slate-200 shadow-2xl p-3 text-xs text-slate-800 z-50 space-y-2.5 whitespace-normal"
              >
                <div className="font-bold text-[11px] text-slate-700">Insert or search college page link</div>
                <input
                  type="text"
                  placeholder="Paste URL or type page title..."
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 outline-none focus:border-blue-500 text-[11px]"
                />
                {filteredNavSuggestions.length > 0 && (
                  <div className="max-h-28 overflow-y-auto border border-slate-100 rounded-lg divide-y divide-slate-100">
                    {filteredNavSuggestions.map((pg) => (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => setLinkUrl(`/${pg.slug}`)}
                        className="w-full px-2.5 py-1.5 text-left hover:bg-blue-50 flex items-center justify-between text-[11px]"
                      >
                        <span className="font-medium truncate">{pg.title}</span>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">/{pg.slug}</span>
                      </button>
                    ))}
                  </div>
                )}
                <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={linkNewTab}
                    onChange={(e) => setLinkNewTab(e.target.checked)}
                  />
                  <span>Open in new tab</span>
                </label>
                <input
                  type="text"
                  placeholder="Link rel (e.g. noopener noreferrer nofollow)"
                  value={linkRel}
                  onChange={(e) => setLinkRel(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 outline-none focus:border-blue-500 text-[11px]"
                />
                <div className="flex items-center justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      applySelectionRichFormat('unlink');
                      setLinkPopoverOpen(false);
                    }}
                    className="px-2.5 py-1 rounded border border-red-200 text-red-600 text-[11px]"
                  >
                    Unlink
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkPopoverOpen(false)}
                    className="px-2.5 py-1 rounded border border-slate-200 text-[11px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (block.type === 'BUTTON') {
                        onUpdateBlockContent(block.id, { url: linkUrl, openInNewTab: linkNewTab, rel: linkRel });
                      } else {
                        applySelectionRichFormat('link', { url: linkUrl, openInNewTab: linkNewTab, rel: linkRel });
                      }
                      setLinkPopoverOpen(false);
                    }}
                    className="px-3 py-1 rounded bg-blue-600 text-white font-bold text-[11px]"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* More Rich Text Controls (Highlight, Inline Code, Kbd, Strikethrough, Sub, Sup, Clear) */}
          <div className="relative">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setRichMoreOpen((v) => !v)}
              title="More rich text controls"
              className={btnCls}
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {richMoreOpen && (
              <div className={dropdownCls}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySelectionRichFormat('highlight', { backgroundColor: '#fef08a', color: '#0f172a' });
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <Highlighter className="w-3.5 h-3.5 text-amber-500" /> Highlight
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySelectionRichFormat('code');
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <Code className="w-3.5 h-3.5 text-rose-500" /> Inline Code
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySelectionRichFormat('strikethrough');
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <Strikethrough className="w-3.5 h-3.5" /> Strikethrough
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySelectionRichFormat('kbd');
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <Keyboard className="w-3.5 h-3.5" /> Keyboard Input (&lt;kbd&gt;)
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySelectionRichFormat('subscript');
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <Subscript className="w-3.5 h-3.5" /> Subscript
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySelectionRichFormat('superscript');
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <Superscript className="w-3.5 h-3.5" /> Superscript
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    const expr = window.prompt('Math expression (LaTeX, without $)' );
                    if (expr && expr.trim()) {
                      applySelectionRichFormat('math', { mathFormat: 'latex', mathExpr: expr.trim() });
                    }
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <span className="w-3.5 text-center font-bold text-indigo-500">Σ</span> Inline Math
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
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-2"
                >
                  <span className="w-3.5 text-center font-bold text-blue-500">¹</span> Footnote
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applySelectionRichFormat('clear');
                    setRichMoreOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 border-t border-slate-100 mt-1"
                >
                  <RemoveFormatting className="w-3.5 h-3.5" /> Clear formatting
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Block Style Variations (Contrast) Popover */}
      {onUpdateBlockStyles && getBlockStyleVariations(block.type).length > 0 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setStyleVariationsOpen((v) => !v)}
            title="Block styles"
            className={btnCls}
          >
            <Contrast className="w-3.5 h-3.5" />
            {(!isFloating || showButtonLabels) && <span className="text-[11px]">Styles</span>}
          </button>
          {styleVariationsOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl p-1.5 text-xs text-slate-800 z-50 space-y-1">
              {getBlockStyleVariations(block.type).map((v) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => {
                    onUpdateBlockStyles(block.id, { styleVariation: v.name });
                    setStyleVariationsOpen(false);
                  }}
                  className={`w-full px-2.5 py-1 rounded text-left text-[11px] font-medium ${
                    (block.styles?.styleVariation || 'default') === v.name
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {v.label || v.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Table Grid Controls */}
      {block.type === 'TABLE' && (
        <>
          <div className={dividerCls} />
          <button
            type="button"
            onClick={() => {
              const headers = Array.isArray(block.content?.headers) ? block.content.headers : ['Column 1', 'Column 2'];
              const rows = Array.isArray(block.content?.rows) ? block.content.rows : [['Cell 1', 'Cell 2']];
              onUpdateBlockContent(block.id, { rows: [...rows, headers.map(() => 'New value')] });
            }}
            title="Add row"
            className={btnCls}
          >
            <Plus className="w-3.5 h-3.5" /> Row
          </button>
          <button
            type="button"
            onClick={() => {
              const headers = Array.isArray(block.content?.headers) ? block.content.headers : ['Column 1', 'Column 2'];
              const rows = Array.isArray(block.content?.rows) ? block.content.rows : [['Cell 1', 'Cell 2']];
              onUpdateBlockContent(block.id, {
                headers: [...headers, `Col ${headers.length + 1}`],
                rows: rows.map((r: any[]) => [...r, '—']),
              });
            }}
            title="Add column"
            className={btnCls}
          >
            <Plus className="w-3.5 h-3.5" /> Col
          </button>
          <button
            type="button"
            onClick={() => {
              const rows = Array.isArray(block.content?.rows) ? block.content.rows : [];
              if (rows.length > 1) onUpdateBlockContent(block.id, { rows: rows.slice(0, -1) });
            }}
            title="Remove last row"
            className={btnCls}
          >
            − Row
          </button>
          <button
            type="button"
            onClick={() => {
              const headers = Array.isArray(block.content?.headers) ? block.content.headers : [];
              const rows = Array.isArray(block.content?.rows) ? block.content.rows : [];
              if (headers.length > 1) {
                onUpdateBlockContent(block.id, {
                  headers: headers.slice(0, -1),
                  rows: rows.map((r: any[]) => r.slice(0, -1)),
                });
              }
            }}
            title="Remove last column"
            className={btnCls}
          >
            − Col
          </button>
        </>
      )}

      {/* Convert to blocks visible for CLASSIC */}
      {block.type === 'CLASSIC' && onConvertClassicToBlocks && (
        <>
          <div className={dividerCls} />
          <button
            type="button"
            onClick={() => onConvertClassicToBlocks(block.id)}
            title="Convert to blocks"
            className={`${btnCls} text-[11px] font-semibold`}
          >
            Convert to blocks
          </button>
        </>
      )}

      {/* Media Replace Shortcut */}
      {(['IMAGE', 'COVER', 'VIDEO', 'AUDIO', 'FILE', 'GALLERY', 'MEDIA_TEXT'] as EditorBlockType[]).includes(block.type) && onOpenMediaPickerForBlock && (
        <>
          <div className={dividerCls} />
          <button
            type="button"
            onClick={() => onOpenMediaPickerForBlock(block.id)}
            title="Replace media from library"
            className={`${btnCls} px-1.5 text-[11px] font-semibold`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Replace
          </button>
        </>
      )}

      {(block.type === 'IMAGE' || block.type === 'COVER') && (
        <>
          <div className={dividerCls} />
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('cpe-open-image-editor', { detail: { blockId: block.id } }))}
            title={block.type === 'IMAGE' ? 'Crop / Edit image' : 'Edit image'}
            className={`${btnCls} px-1.5 text-[11px] font-semibold`}
          >
            <Crop className="w-3.5 h-3.5" /> {block.type === 'IMAGE' ? 'Crop' : 'Edit Image'}
          </button>
        </>
      )}

      {block.type === 'ICON' && (
        <>
          <div className={dividerCls} />
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('cpe-open-icon-library', { detail: { blockId: block.id } }))}
            title="Replace icon"
            className={`${btnCls} px-1.5 text-[11px] font-semibold`}
          >
            <ImageIcon className="w-3.5 h-3.5" /> Replace Icon
          </button>
        </>
      )}

      {block.type === 'FILE' && block.content?.url && (
        <>
          <div className={dividerCls} />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(block.content?.url || '');
              window.dispatchEvent(new CustomEvent('cpe-toast', { detail: 'File URL copied' }));
            }}
            title="Copy file URL"
            className={`${btnCls} px-1.5 text-[11px] font-semibold`}
          >
            <Copy className="w-3.5 h-3.5" /> Copy URL
          </button>
        </>
      )}

      {!isFloating && (
        <>
          <div className={dividerCls} />

          <button type="button" onClick={() => onDuplicateBlock(block.id)} title="Duplicate (Ctrl+Shift+D)" className={btnCls}>
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => onCopyStyle(block)} title="Copy Styles" className={btnCls}>
            <Paintbrush className="w-3.5 h-3.5" />
          </button>
          {hasCopiedStyle && (
            <button type="button" onClick={() => onPasteStyle(block.id)} title="Paste Styles" className={btnCls}>
              <ClipboardPaste className="w-3.5 h-3.5 text-amber-400" />
            </button>
          )}
          {block.type !== 'TEMPLATE_PART' && (
            <button type="button" onClick={() => onSaveAsPattern(block)} title="Create Pattern" className={btnCls}>
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          )}
          {onGroupBlock && block.type !== 'GROUP' && (
            <button type="button" onClick={() => onGroupBlock(block.id)} title="Wrap in Group" className={btnCls}>
              <BoxSelect className="w-3.5 h-3.5 text-teal-400" />
            </button>
          )}
          <button
            type="button"
            onClick={() => (onOpenLockModal ? onOpenLockModal(block) : onToggleLock(block.id, !hasAnyLock))}
            title={hasAnyLock ? 'Lock settings (Locked)' : 'Lock block'}
            className={btnCls}
          >
            {hasAnyLock ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5" />}
          </button>
          {!removeLocked && (
            <button
              type="button"
              onClick={() => onDeleteBlock(block.id)}
              title="Delete Block"
              className="px-1.5 py-1 rounded hover:bg-red-50 text-red-600"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Settings Gear */}
          {onOpenBlockSettings && (
            <button
              type="button"
              onClick={onOpenBlockSettings}
              title="Block settings"
              className={btnCls}
            >
              <SettingsIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </>
      )}

      {/* Three-dot Block More Options */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          title="More Options"
          className={btnCls}
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>
        {moreOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMoreOpen(false)} />
            <div className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1 text-xs text-slate-700 z-50 flex flex-col whitespace-normal">
              {onCopyBlock && (
                <button
                  type="button"
                  onClick={() => {
                    onCopyBlock(block);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Copy Block
                </button>
              )}
              {onCutBlock && !removeLocked && (
                <button
                  type="button"
                  onClick={() => {
                    onCutBlock(block);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Cut Block
                </button>
              )}
              {hasCopiedBlock && onPasteBlockAfter && (
                <button
                  type="button"
                  onClick={() => {
                    onPasteBlockAfter(block.id);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Paste Block After
                </button>
              )}
              {onStartMoveToMode && !moveLocked && (
                <button
                  type="button"
                  onClick={() => {
                    onStartMoveToMode(block.id);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Move to...
                </button>
              )}
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setToolbarInserter({ mode: 'before' });
                }}
                className={menuItemCls}
              >
                Insert before
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setToolbarInserter({ mode: 'after' });
                }}
                className={menuItemCls}
              >
                Insert after
              </button>
              <button
                type="button"
                onClick={() => {
                  const anchor = block.styles?.anchorId || `block-${block.id.slice(0, 8)}`;
                  if (!block.styles?.anchorId && onUpdateBlockStyles) {
                    onUpdateBlockStyles(block.id, { anchorId: anchor });
                  }
                  const url = `${window.location.origin}${window.location.pathname}#${anchor}`;
                  navigator.clipboard?.writeText(url);
                  window.dispatchEvent(new CustomEvent('cpe-toast', { detail: 'Link copied' }));
                  setMoreOpen(false);
                }}
                className={menuItemCls}
              >
                Copy link
              </button>
              {onConvertClassicToBlocks && block.type === 'CLASSIC' && (
                <button
                  type="button"
                  onClick={() => {
                    onConvertClassicToBlocks(block.id);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Convert to blocks
                </button>
              )}
              {onTransformBlock && block.type !== 'CUSTOM_HTML' && (
                <button
                  type="button"
                  onClick={() => {
                    onTransformBlock(block.id, 'CUSTOM_HTML');
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Edit as HTML
                </button>
              )}
              {canUngroup && onUngroupBlock && (
                <button
                  type="button"
                  onClick={() => {
                    onUngroupBlock(block.id);
                    setMoreOpen(false);
                  }}
                  className="block w-full px-3 py-1.5 text-left hover:bg-amber-50 hover:text-amber-800 font-medium whitespace-normal"
                >
                  Ungroup
                </button>
              )}
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  onDuplicateBlock(block.id);
                  setMoreOpen(false);
                }}
                className={menuItemCls}
              >
                Duplicate (Ctrl+Shift+D)
              </button>
              <button
                type="button"
                onClick={() => {
                  onCopyStyle(block);
                  setMoreOpen(false);
                }}
                className={menuItemCls}
              >
                Copy Styles
              </button>
              {hasCopiedStyle && (
                <button
                  type="button"
                  onClick={() => {
                    onPasteStyle(block.id);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Paste Styles
                </button>
              )}
              {block.type !== 'TEMPLATE_PART' && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveAsPattern(block);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Create Pattern
                </button>
              )}
              {onGroupBlock && block.type !== 'GROUP' && (
                <button
                  type="button"
                  onClick={() => {
                    onGroupBlock(block.id);
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Wrap in Group
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (onOpenLockModal) onOpenLockModal(block);
                  else onToggleLock(block.id, !hasAnyLock);
                  setMoreOpen(false);
                }}
                className={menuItemCls}
              >
                {hasAnyLock ? 'Lock settings (Locked)' : 'Lock block'}
              </button>
              {onOpenBlockSettings && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenBlockSettings();
                    setMoreOpen(false);
                  }}
                  className={menuItemCls}
                >
                  Block settings
                </button>
              )}
              {!removeLocked && (
                <>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteBlock(block.id);
                      setMoreOpen(false);
                    }}
                    className="block w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 font-medium whitespace-normal"
                  >
                    Delete Block
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {toolbarInserter && (
        <div className="absolute left-0 top-full mt-2 z-50">
          <SlashCommandMenu
            recentBlockTypes={recentBlockTypes}
            allowedBlockTypes={
              toolbarInserter.mode === 'parent' ? parentBlock?.allowedBlocks : undefined
            }
            onBrowseAll={onBrowseAllBlocks}
            onSelect={(type) => {
              if (toolbarInserter.mode === 'parent' && toolbarInserter.parentId) {
                onAddBlock(type, { parentId: toolbarInserter.parentId });
              } else {
                onInsertRelativeBlock(
                  block.id,
                  type,
                  toolbarInserter.mode === 'before' ? 'before' : 'after'
                );
              }
              setToolbarInserter(null);
            }}
            onClose={() => setToolbarInserter(null)}
          />
        </div>
      )}
    </div>
  );
};
