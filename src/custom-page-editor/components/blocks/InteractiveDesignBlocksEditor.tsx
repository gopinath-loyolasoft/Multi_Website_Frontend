import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { EditorBlock } from '../../types/customPageEditor.types';

interface InteractiveDesignBlocksEditorProps {
  block: EditorBlock;
  onUpdateContent: (id: string, partial: Record<string, any>) => void;
  renderChildBlocks: (children: EditorBlock[]) => React.ReactNode;
}

export const InteractiveDesignBlocksEditor: React.FC<InteractiveDesignBlocksEditorProps> = ({
  block,
  onUpdateContent,
  renderChildBlocks,
}) => {
  const c = block.content || {};
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>({ 0: true });
  const [dragColWidths, setDragColWidths] = useState<number[] | null>(null);

  if (block.type === 'ACCORDION') {
    const items: { title: string; body: string }[] = Array.isArray(c.items) ? c.items : [];

    const updateItem = (idx: number, patch: Partial<{ title: string; body: string }>) => {
      const next = items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
      onUpdateContent(block.id, { items: next });
    };

    const addItem = () => {
      const next = [...items, { title: 'New Accordion Question', body: 'Write detailed answer here...' }];
      onUpdateContent(block.id, { items: next });
      setOpenIndices((prev) => ({ ...prev, [next.length - 1]: true }));
    };

    const removeItem = (idx: number) => {
      onUpdateContent(block.id, { items: items.filter((_, i) => i !== idx) });
    };

    return (
      <div className="space-y-2">
        {items.map((item, idx) => {
          const isOpen = Boolean(openIndices[idx]);
          return (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
                  }}
                  className="text-slate-500 hover:text-slate-900 shrink-0"
                >
                  {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                <input
                  type="text"
                  value={item.title}
                  disabled={block.isLocked}
                  onChange={(e) => updateItem(idx, { title: e.target.value })}
                  className="flex-1 bg-transparent font-semibold text-sm text-slate-800 outline-none"
                />
                {!block.isLocked && (
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    title="Remove Accordion Item"
                    className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {isOpen && (
                <div className="p-3.5 border-t border-slate-100">
                  <textarea
                    value={item.body}
                    disabled={block.isLocked}
                    onChange={(e) => updateItem(idx, { body: e.target.value })}
                    rows={2}
                    className="w-full bg-transparent text-xs text-slate-600 outline-none resize-none"
                  />
                </div>
              )}
            </div>
          );
        })}

        {!block.isLocked && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addItem();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Plus className="w-3 h-3" /> Add Accordion Item
          </button>
        )}
      </div>
    );
  }

  if (block.type === 'LIST') {
    const items: string[] = Array.isArray(c.items) ? c.items : [];
    const ListTag = c.ordered ? 'ol' : 'ul';
    return (
      <>
        <ListTag className={`${c.ordered ? 'list-decimal' : 'list-disc'} pl-6 space-y-1.5`}>
          {items.map((item, idx) => (
            <li key={idx} className="relative group/li">
              <input
                type="text"
                value={item}
                disabled={block.isLocked}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = e.target.value;
                  onUpdateContent(block.id, { items: next });
                }}
                className="w-full bg-transparent outline-none focus:bg-blue-50/40 rounded"
              />
              {!block.isLocked && items.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateContent(block.id, { items: items.filter((_, i) => i !== idx) });
                  }}
                  className="absolute right-0 top-0 opacity-0 group-hover/li:opacity-100 hover:text-red-600 text-slate-400 text-xs px-1"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ListTag>
        {!block.isLocked && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUpdateContent(block.id, { items: [...items, 'New list item'] });
            }}
            className="absolute -bottom-6 right-0 inline-flex items-center gap-1 rounded border border-dashed border-slate-300 bg-white/95 px-2 py-0.5 text-[11px] text-slate-500 shadow-sm hover:bg-slate-50"
          >
            <Plus className="w-3 h-3" /> Add Item
          </button>
        )}
      </>
    );
  }

  if (block.type === 'COLUMNS') {
    const columns = block.children || [];
    const baseWeights = columns.map((col, idx) => {
      const rawW = Array.isArray(c.columnWidths) ? Number(c.columnWidths[idx]) : NaN;
      if (!Number.isNaN(rawW) && rawW > 0) return rawW;
      const pct = Number(col.content?.widthPercent);
      if (!Number.isNaN(pct) && pct > 0) return pct;
      return 100 / Math.max(1, columns.length);
    });
    const activeWeights = dragColWidths && dragColWidths.length === columns.length ? dragColWidths : baseWeights;
    const totalWeight = activeWeights.reduce((acc, v) => acc + v, 0) || 100;
    const normalizedPcts = activeWeights.map((w) => (w / totalWeight) * 100);

    const columnTracks = columns.map((col, idx) => {
      if (!dragColWidths) {
        const customWidth = col.content?.width;
        if (typeof customWidth === 'string' && customWidth.trim()) return customWidth.trim();
        const rawArr: number[] = Array.isArray(c.columnWidths) ? c.columnWidths : [];
        if (rawArr.length !== columns.length && col.content?.widthPercent == null) {
          return 'minmax(0, 1fr)';
        }
      }
      return `${Number(activeWeights[idx].toFixed(2))}fr`;
    });
    const templateCols =
      columns.length > 0 ? columnTracks.join(' ') : 'repeat(1, minmax(0, 1fr))';
    const stackOnMobile = c.stackOnMobile !== false;
    const safeClass = `cpe-cols-ed-${String(block.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;

    return (
      <>
        {stackOnMobile && (
          <style>{`@media (max-width: 767px) { .${safeClass} { grid-template-columns: 1fr !important; } }`}</style>
        )}
        <div className="relative group/cols">
          <div
            className={safeClass}
            style={{
              display: 'grid',
              gridTemplateColumns: templateCols,
              gap: block.styles?.dimensions?.blockGap || '24px',
            }}
          >
            {renderChildBlocks(columns)}
          </div>
          {!block.isLocked && columns.length > 1 &&
            columns.slice(0, -1).map((_, divIdx) => {
              const cumPct = normalizedPcts
                .slice(0, divIdx + 1)
                .reduce((acc, v) => acc + v, 0);
              return (
                <span
                  key={divIdx}
                  role="slider"
                  aria-label={`Resize column ${divIdx + 1} width`}
                  style={{ left: `calc(${cumPct.toFixed(2)}% - 4px)` }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const gridWrapper = e.currentTarget.parentElement;
                    if (!gridWrapper) return;
                    const rect = gridWrapper.getBoundingClientRect();
                    if (!rect.width) return;
                    const startX = e.clientX;
                    const startPcts = [...normalizedPcts];
                    const pairTotal = startPcts[divIdx] + startPcts[divIdx + 1];
                    let latestPcts = [...startPcts];
                    const onMove = (mv: MouseEvent) => {
                      const deltaPct = ((mv.clientX - startX) / rect.width) * 100;
                      const nextLeft = Math.max(12, Math.min(pairTotal - 12, startPcts[divIdx] + deltaPct));
                      const nextRight = pairTotal - nextLeft;
                      latestPcts = [...startPcts];
                      latestPcts[divIdx] = Number(nextLeft.toFixed(1));
                      latestPcts[divIdx + 1] = Number(nextRight.toFixed(1));
                      setDragColWidths(latestPcts);
                    };
                    const onUp = () => {
                      window.removeEventListener('mousemove', onMove);
                      window.removeEventListener('mouseup', onUp);
                      setDragColWidths(null);
                      onUpdateContent(block.id, { columnWidths: latestPcts });
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                  }}
                  title="Drag to adjust column split"
                  className="hidden cpe-md:flex items-center justify-center absolute top-2 bottom-2 w-2 rounded-full bg-slate-300/70 hover:bg-[#3858e9] opacity-0 group-hover/cols:opacity-90 cursor-ew-resize z-20 transition-opacity"
                >
                  <span className="w-0.5 h-6 rounded-full bg-white" />
                </span>
              );
            })}
        </div>
      </>
    );
  }

  return null;
};
