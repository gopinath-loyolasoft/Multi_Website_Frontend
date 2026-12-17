import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Lock,
  Unlock,
  BoxSelect,
  GripVertical,
  MoreVertical,
  ChevronsDownUp,
  ChevronsUpDown,
  Trash2,
  Copy,
  Diamond,
  LayoutTemplate,
} from 'lucide-react';
import { EditorBlock } from '../../types/customPageEditor.types';
import { findCatalogEntry } from '../../constants/blockCatalog';
import { sanitizeSafeUrl } from '../../utils/safeHtml';
import { findBlockById, findParentChain } from '../../utils/blockTree';
import { BlockCatalogIcon } from './BlockAndPatternPreview';

interface BlockLayersTreeProps {
  blocks: EditorBlock[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onMoveBlock: (id: string, direction: 'up' | 'down') => void;
  onMoveBlockTo?: (sourceId: string, targetParentId: string | null, targetIndex: number) => void;
  onMoveMultipleBlocksTo?: (sourceIds: string[], targetParentId: string | null, targetIndex: number) => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onToggleLock: (id: string, locked: boolean, applyToChildren?: boolean) => void;
  onGroupBlock?: (id: string) => void;
  onGroupMultipleBlocks?: (ids: string[]) => void;
  onUngroupBlock?: (id: string) => void;
  onCopyBlock?: (block: EditorBlock) => void;
  onCutBlock?: (block: EditorBlock) => void;
  onInsertBefore?: (id: string) => void;
  onInsertAfter?: (id: string) => void;
  onRenameBlock?: (id: string, name: string) => void;
  onSaveAsPattern?: (block: EditorBlock) => void;
  onEditPatternById?: (patternId: string) => void;
  onDetachPattern?: (blockId: string) => void;
  onOpenTemplateEditor?: (templateId: string) => void;
}

const getBlockSummaryLabel = (block: EditorBlock): string => {
  if (block.metadataName?.trim()) return block.metadataName.trim();
  if (block.label) return block.label;
  if (block.content?.text) {
    const clean = String(block.content.text).trim();
    return clean.length > 22 ? `${clean.slice(0, 22)}...` : clean;
  }
  if (block.type === 'ACCORDION_ITEM' && block.content?.title) {
    const clean = String(block.content.title).trim();
    return clean.length > 22 ? `${clean.slice(0, 22)}...` : clean;
  }
  return findCatalogEntry(block.type)?.label || block.type;
};

const collectAllExpandableIds = (blocks: EditorBlock[]): string[] => {
  const ids: string[] = [];
  for (const b of blocks) {
    if (b.children?.length) {
      ids.push(b.id, ...collectAllExpandableIds(b.children));
    }
  }
  return ids;
};

const flattenVisibleIds = (blocks: EditorBlock[], collapsed: Record<string, boolean>): string[] => {
  const ids: string[] = [];
  for (const b of blocks) {
    ids.push(b.id);
    if (b.children?.length && !collapsed[b.id]) {
      ids.push(...flattenVisibleIds(b.children, collapsed));
    }
  }
  return ids;
};

export const BlockLayersTree: React.FC<BlockLayersTreeProps> = ({
  blocks,
  selectedBlockId,
  onSelectBlock,
  onMoveBlock,
  onMoveBlockTo,
  onMoveMultipleBlocksTo,
  onDuplicateBlock,
  onDeleteBlock,
  onToggleLock,
  onGroupBlock,
  onGroupMultipleBlocks,
  onUngroupBlock,
  onCopyBlock,
  onCutBlock,
  onInsertBefore,
  onInsertAfter,
  onRenameBlock,
  onSaveAsPattern,
  onEditPatternById,
  onDetachPattern,
  onOpenTemplateEditor,
}) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [dropState, setDropState] = useState<{
    id: string;
    zone: 'before' | 'inside' | 'after';
  } | null>(null);
  const [multiSelectedIds, setMultiSelectedIds] = useState<string[]>([]);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  const visibleFlatIds = flattenVisibleIds(blocks, collapsed);
  const allExpandable = collectAllExpandableIds(blocks);
  const allCollapsed = allExpandable.length > 0 && allExpandable.every((id) => collapsed[id]);

  const toggleExpandAll = () => {
    if (allCollapsed) {
      setCollapsed({});
    } else {
      const next: Record<string, boolean> = {};
      allExpandable.forEach((id) => {
        next[id] = true;
      });
      setCollapsed(next);
    }
  };

  const handleRowClick = (e: React.MouseEvent, block: EditorBlock) => {
    if (e.shiftKey && selectedBlockId) {
      const a = visibleFlatIds.indexOf(selectedBlockId);
      const b = visibleFlatIds.indexOf(block.id);
      if (a !== -1 && b !== -1) {
        const [start, end] = a < b ? [a, b] : [b, a];
        setMultiSelectedIds(visibleFlatIds.slice(start, end + 1));
        return;
      }
    }
    if (e.ctrlKey || e.metaKey) {
      setMultiSelectedIds((prev) => {
        const base = prev.length > 0 ? prev : selectedBlockId ? [selectedBlockId] : [];
        return base.includes(block.id)
          ? base.filter((id) => id !== block.id)
          : [...base, block.id];
      });
      return;
    }
    setMultiSelectedIds([]);
    onSelectBlock(block.id);
  };

  const commitRename = (blockId: string) => {
    onRenameBlock?.(blockId, renameText.trim());
    setRenamingId(null);
  };

  const renderNode = (
    block: EditorBlock,
    depth: number,
    parentId: string | null,
    index: number
  ) => {
    const hasChildren = Boolean(block.children && block.children.length > 0);
    const isExpanded = !collapsed[block.id];
    const isSelected = selectedBlockId === block.id || multiSelectedIds.includes(block.id);
    const isPurpleSpecial = block.type === 'TEMPLATE_PART' || block.type === 'SYNCED_PATTERN';
    const catalogEntry = findCatalogEntry(block.type);
    const isContainer = Boolean(catalogEntry?.isContainer || (block.children && block.children.length > 0));
    const rawThumb =
      block.type === 'IMAGE'
        ? block.content?.url
        : block.type === 'GALLERY'
          ? block.content?.images?.[0]?.url
          : block.type === 'COVER'
            ? block.styles?.backgroundImage?.url
            : null;
    const thumbUrl = rawThumb ? sanitizeSafeUrl(rawThumb) : null;

    const dropHighlight =
      dropState?.id === block.id
        ? dropState.zone === 'before'
          ? 'border-t-2 border-blue-600'
          : dropState.zone === 'inside'
            ? 'ring-2 ring-blue-500 bg-blue-50'
            : 'border-b-2 border-blue-600'
        : '';

    return (
      <div key={block.id} className="relative">
        <div
          draggable={!block.isLocked && Boolean(onMoveBlockTo)}
          onDragStart={(e) => {
            if (block.isLocked) return;
            e.dataTransfer.setData('application/x-cpe-move-id', block.id);
            if (multiSelectedIds.length > 1 && multiSelectedIds.includes(block.id)) {
              e.dataTransfer.setData('application/x-cpe-move-ids', JSON.stringify(multiSelectedIds));
            }
            e.dataTransfer.effectAllowed = 'move';
          }}
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes('application/x-cpe-move-id')) return;
            e.preventDefault();
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientY - rect.top) / rect.height;
            const zone: 'before' | 'inside' | 'after' =
              isContainer && ratio > 0.28 && ratio < 0.72
                ? 'inside'
                : ratio < 0.5
                  ? 'before'
                  : 'after';
            setDropState({ id: block.id, zone });
          }}
          onDragLeave={() => setDropState((cur) => (cur?.id === block.id ? null : cur))}
          onDrop={(e) => {
            const sourceId = e.dataTransfer.getData('application/x-cpe-move-id');
            const rawMulti = e.dataTransfer.getData('application/x-cpe-move-ids');
            const zone = dropState?.id === block.id ? dropState.zone : 'before';
            setDropState(null);
            if (!sourceId || sourceId === block.id || !onMoveBlockTo) return;
            e.preventDefault();
            e.stopPropagation();
            const targetParent = zone === 'inside' && isContainer ? block.id : parentId;
            const targetIdx =
              zone === 'inside' && isContainer
                ? block.children?.length || 0
                : zone === 'after'
                  ? index + 1
                  : index;

            if (zone === 'inside' && isContainer) {
              setCollapsed((prev) => ({ ...prev, [block.id]: false }));
            }

            if (rawMulti && onMoveMultipleBlocksTo) {
              try {
                const parsedIds = JSON.parse(rawMulti);
                if (Array.isArray(parsedIds) && parsedIds.length > 1 && !parsedIds.includes(block.id)) {
                  onMoveMultipleBlocksTo(parsedIds, targetParent, targetIdx);
                  return;
                }
              } catch {
                // Fall back to single-block move
              }
            }
            onMoveBlockTo(sourceId, targetParent, targetIdx);
          }}
          onClick={(e) => handleRowClick(e, block)}
          onDoubleClick={() => {
            if (onRenameBlock) {
              setRenamingId(block.id);
              setRenameText(block.metadataName || getBlockSummaryLabel(block));
            }
          }}
          style={{ paddingLeft: `${6 + depth * 14}px` }}
          className={`group flex items-center justify-between gap-1 pr-1.5 py-1.5 rounded-[3px] text-xs cursor-pointer transition ${dropHighlight} ${
            isSelected
              ? 'bg-[#3858e9] text-white'
              : isPurpleSpecial
                ? 'border-l-2 border-[#7a00df] bg-[#f8f4ff] text-[#4b1280] hover:bg-[#efe6ff]'
                : 'text-[#1e1e1e] hover:bg-[#f0f0f0]'
          }`}
        >
          <div className="flex items-center gap-1 min-w-0 flex-1">
            {onMoveBlockTo && !block.isLocked && (
              <GripVertical className="w-3 h-3 opacity-40 group-hover:opacity-80 cursor-grab shrink-0" />
            )}
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCollapsed((prev) => ({ ...prev, [block.id]: !prev[block.id] }));
                }}
                className="p-0.5 rounded hover:bg-black/10 shrink-0"
              >
                {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </button>
            ) : (
              <span className="w-3 shrink-0" />
            )}

            {thumbUrl && thumbUrl !== '#' ? (
              <img src={thumbUrl} alt="" className="w-4 h-4 rounded object-cover shrink-0 border border-black/10" />
            ) : block.type === 'SYNCED_PATTERN' ? (
              <Diamond className={`w-3.5 h-3.5 shrink-0 ${!isSelected ? 'text-[#7a00df]' : ''}`} />
            ) : block.type === 'TEMPLATE_PART' ? (
              <LayoutTemplate className={`w-3.5 h-3.5 shrink-0 ${!isSelected ? 'text-[#7a00df]' : ''}`} />
            ) : (
              <BlockCatalogIcon
                name={catalogEntry?.iconName || 'Sparkles'}
                className="w-3.5 h-3.5 shrink-0 opacity-75"
              />
            )}

            {renamingId === block.id ? (
              <input
                type="text"
                autoFocus
                value={renameText}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setRenameText(e.target.value)}
                onBlur={() => commitRename(block.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename(block.id);
                  if (e.key === 'Escape') setRenamingId(null);
                }}
                className="px-1.5 py-0.5 rounded bg-white text-slate-900 text-[11px] font-medium w-full outline-none"
              />
            ) : (
              <span className="font-medium truncate">{getBlockSummaryLabel(block)}</span>
            )}

            {block.styles?.anchorId && (
              <span
                className={`text-[9px] font-mono px-1 rounded shrink-0 ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                #{block.styles.anchorId}
              </span>
            )}
            {block.isLocked && <Lock className="w-3 h-3 shrink-0 opacity-75" />}
          </div>

          <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMenuOpenId(menuOpenId === block.id ? null : block.id)}
              title="Block List Actions"
              className={`p-1 rounded hover:bg-black/10 ${
                isSelected || menuOpenId === block.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Full WordPress Row ⋮ Menu */}
        {menuOpenId === block.id && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setMenuOpenId(null)} />
            <div className="absolute right-2 top-8 w-48 rounded-xl bg-white border border-slate-200 shadow-2xl py-1 z-40 text-xs text-slate-700">
              {onRenameBlock && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpenId(null);
                    setRenamingId(block.id);
                    setRenameText(block.metadataName || getBlockSummaryLabel(block));
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 font-medium"
                >
                  Rename
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onMoveBlock(block.id, 'up');
                  setMenuOpenId(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
              >
                Move Up
              </button>
              <button
                type="button"
                onClick={() => {
                  onMoveBlock(block.id, 'down');
                  setMenuOpenId(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
              >
                Move Down
              </button>
              <div className="my-1 border-t border-slate-100" />
              {onCopyBlock && (
                <button
                  type="button"
                  onClick={() => {
                    onCopyBlock(block);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
                >
                  Copy
                </button>
              )}
              {onCutBlock && !block.isLocked && (
                <button
                  type="button"
                  onClick={() => {
                    onCutBlock(block);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
                >
                  Cut
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onDuplicateBlock(block.id);
                  setMenuOpenId(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
              >
                Duplicate
              </button>
              {onInsertBefore && (
                <button
                  type="button"
                  onClick={() => {
                    onInsertBefore(block.id);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
                >
                  Add before
                </button>
              )}
              {onInsertAfter && (
                <button
                  type="button"
                  onClick={() => {
                    onInsertAfter(block.id);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
                >
                  Add after
                </button>
              )}
              <div className="my-1 border-t border-slate-100" />
              {block.type === 'SYNCED_PATTERN' && (block.patternId || block.content?.patternId) && (
                <>
                  {onEditPatternById && (
                    <button
                      type="button"
                      onClick={() => {
                        onEditPatternById(block.patternId || block.content?.patternId);
                        setMenuOpenId(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-[#f5ebff] text-[#7a00df] font-medium"
                    >
                      Edit original
                    </button>
                  )}
                  {onDetachPattern && (
                    <button
                      type="button"
                      onClick={() => {
                        onDetachPattern(block.id);
                        setMenuOpenId(null);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-blue-50 font-medium"
                    >
                      Detach pattern
                    </button>
                  )}
                </>
              )}
              {block.type === 'TEMPLATE_PART' && block.content?.templatePartId && onOpenTemplateEditor && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenTemplateEditor(block.content.templatePartId);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-[#f5ebff] text-[#7a00df] font-medium"
                >
                  Edit template part
                </button>
              )}
              {onSaveAsPattern && block.type !== 'TEMPLATE_PART' && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveAsPattern(block);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
                >
                  Create pattern
                </button>
              )}
              {onGroupBlock && block.type !== 'GROUP' && (
                <button
                  type="button"
                  onClick={() => {
                    onGroupBlock(block.id);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50"
                >
                  Group
                </button>
              )}
              {onUngroupBlock && hasChildren && (
                <button
                  type="button"
                  onClick={() => {
                    onUngroupBlock(block.id);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-amber-50"
                >
                  Ungroup
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onToggleLock(block.id, !block.isLocked, false);
                  setMenuOpenId(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-blue-50 flex items-center gap-1.5"
              >
                {block.isLocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                {block.isLocked ? 'Unlock' : 'Lock'}
              </button>
              {hasChildren && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleLock(block.id, !block.isLocked, true);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-blue-50 text-[11px]"
                >
                  {block.isLocked ? 'Unlock Container & Children' : 'Lock Container & Children'}
                </button>
              )}
              {!block.isLocked && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteBlock(block.id);
                    setMenuOpenId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 font-semibold"
                >
                  Delete
                </button>
              )}
            </div>
          </>
        )}

        {hasChildren && isExpanded && (
          <div className="space-y-0.5 mt-0.5">
            {block.children!.map((child, childIdx) => renderNode(child, depth + 1, block.id, childIdx))}
          </div>
        )}
      </div>
    );
  };

  if (blocks.length === 0) {
    return (
      <div className="p-4 text-center text-xs text-slate-400">
        No blocks on this page yet. Insert blocks from the Blocks tab to view the layer hierarchy.
      </div>
    );
  }

  const handleTreeKeyDown = (e: React.KeyboardEvent) => {
    if (renamingId || !selectedBlockId || visibleFlatIds.length === 0) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const curIdx = visibleFlatIds.indexOf(selectedBlockId);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = curIdx === -1 ? 0 : Math.min(visibleFlatIds.length - 1, curIdx + 1);
      onSelectBlock(visibleFlatIds[nextIdx]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = curIdx === -1 ? 0 : Math.max(0, curIdx - 1);
      onSelectBlock(visibleFlatIds[prevIdx]);
    } else if (e.key === 'ArrowRight') {
      const current = findBlockById(blocks, selectedBlockId);
      if (current?.children?.length) {
        e.preventDefault();
        if (collapsed[current.id]) {
          setCollapsed((prev) => ({ ...prev, [current.id]: false }));
        } else {
          onSelectBlock(current.children[0].id);
        }
      }
    } else if (e.key === 'ArrowLeft') {
      const current = findBlockById(blocks, selectedBlockId);
      if (current?.children?.length && !collapsed[current.id]) {
        e.preventDefault();
        setCollapsed((prev) => ({ ...prev, [current.id]: true }));
        return;
      }
      const chain = findParentChain(blocks, selectedBlockId);
      if (chain.length > 1) {
        e.preventDefault();
        onSelectBlock(chain[chain.length - 2].id);
      }
    } else if (e.altKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      const keepOpenIds = new Set(findParentChain(blocks, selectedBlockId).map((n) => n.id));
      const nextCollapsed: Record<string, boolean> = {};
      const mark = (list: EditorBlock[]) => {
        for (const item of list) {
          if (item.children && item.children.length > 0) {
            nextCollapsed[item.id] = !keepOpenIds.has(item.id);
            mark(item.children);
          }
        }
      };
      mark(blocks);
      setCollapsed(nextCollapsed);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      const current = findBlockById(blocks, selectedBlockId);
      if (current && !current.isLocked) {
        e.preventDefault();
        onDeleteBlock(current.id);
      }
    }
  };

  return (
    <div tabIndex={0} onKeyDown={handleTreeKeyDown} className="space-y-2 p-2 outline-none">
      {/* Expand / Collapse All + Shift/Ctrl Multi-Select Hint */}
      <div className="flex items-center justify-between px-1 text-[10px] text-slate-400">
        <span>Shift/Ctrl+Click to multi-select</span>
        {allExpandable.length > 0 && (
          <button
            type="button"
            onClick={toggleExpandAll}
            className="text-slate-600 hover:text-blue-600 font-semibold inline-flex items-center gap-1"
          >
            {allCollapsed ? (
              <>
                <ChevronsUpDown className="w-3 h-3" /> Expand all
              </>
            ) : (
              <>
                <ChevronsDownUp className="w-3 h-3" /> Collapse all
              </>
            )}
          </button>
        )}
      </div>

      {/* Contextual Multi-Select Action Bar */}
      {multiSelectedIds.length > 1 && (
        <div className="p-2 rounded-xl bg-slate-900 text-white text-[11px] flex items-center justify-between gap-1.5">
          <span className="font-bold px-1">{multiSelectedIds.length} selected</span>
          <div className="flex items-center gap-1">
            {onGroupMultipleBlocks && (
              <button
                type="button"
                onClick={() => {
                  onGroupMultipleBlocks(multiSelectedIds);
                  setMultiSelectedIds([]);
                }}
                title="Group selected blocks"
                className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 font-bold inline-flex items-center gap-1"
              >
                <BoxSelect className="w-3 h-3" /> Group
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                multiSelectedIds.forEach((id) => onDuplicateBlock(id));
                setMultiSelectedIds([]);
              }}
              title="Duplicate selected"
              className="p-1 rounded hover:bg-slate-700"
            >
              <Copy className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                multiSelectedIds.forEach((id) => onDeleteBlock(id));
                setMultiSelectedIds([]);
              }}
              title="Delete selected"
              className="p-1 rounded hover:bg-red-600 text-red-300 hover:text-white"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      <div className="space-y-0.5">{blocks.map((block, idx) => renderNode(block, 0, null, idx))}</div>
    </div>
  );
};
