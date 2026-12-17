import React from 'react';
import {
  Archive,
  Calendar as CalendarIcon,
  Globe,
  Plus,
  Search,
  Tags,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { CustomFieldEntry, CustomPageStyles, EditorBlock } from '../../types/customPageEditor.types';
import { resolveSafeEmbedUrl } from '../../utils/embedUrlHelper';
import { resolveShortcodeTokens } from '../../utils/customFieldsHelper';

interface WidgetAndEmbedBlocksEditorProps {
  block: EditorBlock;
  isSelected?: boolean;
  siteName?: string;
  globalStyles?: CustomPageStyles | null;
  customFields?: CustomFieldEntry[];
  onUpdateContent: (id: string, partial: Record<string, any>) => void;
  onUpdateBlock?: (id: string, partial: Partial<EditorBlock>) => void;
  renderChildBlocks?: (children: EditorBlock[]) => React.ReactNode;
}

export const WidgetAndEmbedBlocksEditor: React.FC<WidgetAndEmbedBlocksEditorProps> = ({
  block,
  isSelected = false,
  siteName = 'Our Institution',
  globalStyles,
  customFields = [],
  onUpdateContent,
  onUpdateBlock,
  renderChildBlocks,
}) => {
  const c = block.content || {};
  const [dragTableWidths, setDragTableWidths] = React.useState<number[] | null>(null);

  switch (block.type) {
    case 'TABLE': {
      const headers: string[] = Array.isArray(c.headers) ? c.headers : ['Column 1', 'Column 2'];
      const rows: string[][] = Array.isArray(c.rows) ? c.rows : [['Cell 1', 'Cell 2']];

      const updateHeader = (colIdx: number, val: string) => {
        const next = [...headers];
        next[colIdx] = val;
        onUpdateContent(block.id, { headers: next });
      };

      const updateCell = (rowIdx: number, colIdx: number, val: string) => {
        const next = rows.map((r, ri) => (ri === rowIdx ? r.map((cell, ci) => (ci === colIdx ? val : cell)) : r));
        onUpdateContent(block.id, { rows: next });
      };

      const addRow = () => {
        onUpdateContent(block.id, { rows: [...rows, headers.map(() => 'New value')] });
      };

      const addColumn = () => {
        const nextHeaders = [...headers, `Col ${headers.length + 1}`];
        const nextCols: Record<string, any> = {
          headers: nextHeaders,
          rows: rows.map((r) => [...r, '—']),
        };
        if (Array.isArray(c.columnWidths) && c.columnWidths.length > 0) {
          const equal = Number((100 / nextHeaders.length).toFixed(1));
          nextCols.columnWidths = nextHeaders.map(() => equal);
        }
        onUpdateContent(block.id, nextCols);
      };

      const hasFixedCols =
        Boolean(dragTableWidths && dragTableWidths.length === headers.length) ||
        (Array.isArray(c.columnWidths) && c.columnWidths.length === headers.length);
      const baseColWidths =
        Array.isArray(c.columnWidths) && c.columnWidths.length === headers.length
          ? c.columnWidths.map((w: any) => Math.max(10, Number(w) || 100 / headers.length))
          : headers.map(() => Number((100 / Math.max(1, headers.length)).toFixed(1)));
      const activeColWidths =
        dragTableWidths && dragTableWidths.length === headers.length ? dragTableWidths : baseColWidths;

      return (
        <div className="space-y-2">
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table
              className="w-full text-left text-xs"
              style={hasFixedCols ? { tableLayout: 'fixed' } : undefined}
            >
              {hasFixedCols && (
                <colgroup>
                  {activeColWidths.map((w: number, ci: number) => (
                    <col key={ci} style={{ width: `${w}%` }} />
                  ))}
                  {!block.isLocked && <col style={{ width: '32px' }} />}
                </colgroup>
              )}
              <thead className="bg-slate-100 border-b border-slate-200 font-bold text-slate-800">
                <tr>
                  {headers.map((h, ci) => (
                    <th
                      key={ci}
                      className="relative px-3 py-2.5 border-r last:border-r-0 border-slate-200 select-none"
                    >
                      <input
                        type="text"
                        value={h}
                        disabled={block.isLocked}
                        onChange={(e) => updateHeader(ci, e.target.value)}
                        className="w-full bg-transparent outline-none font-bold"
                      />
                      {!block.isLocked && ci < headers.length - 1 && (
                        <span
                          role="slider"
                          aria-label={`Resize column ${ci + 1} width`}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const tableEl = (e.currentTarget as HTMLElement).closest('table');
                            if (!tableEl) return;
                            const totalW = tableEl.getBoundingClientRect().width - 32;
                            if (totalW <= 0) return;
                            const startX = e.clientX;
                            const startWidths = [...activeColWidths];
                            const sum = startWidths.reduce((a: number, b: number) => a + b, 0) || 100;
                            const norm = startWidths.map((v: number) => (v / sum) * 100);
                            const pair = norm[ci] + norm[ci + 1];
                            let latest = [...norm];
                            const onMove = (mv: MouseEvent) => {
                              const deltaPct = ((mv.clientX - startX) / totalW) * 100;
                              const leftW = Math.max(10, Math.min(pair - 10, norm[ci] + deltaPct));
                              latest = [...norm];
                              latest[ci] = Number(leftW.toFixed(1));
                              latest[ci + 1] = Number((pair - leftW).toFixed(1));
                              setDragTableWidths(latest);
                            };
                            const onUp = () => {
                              window.removeEventListener('mousemove', onMove);
                              window.removeEventListener('mouseup', onUp);
                              setDragTableWidths(null);
                              onUpdateContent(block.id, { columnWidths: latest });
                            };
                            window.addEventListener('mousemove', onMove);
                            window.addEventListener('mouseup', onUp);
                          }}
                          title="Drag border to resize column width"
                          className="absolute top-0 right-0 w-2 h-full cursor-col-resize hover:bg-blue-500/40 z-10"
                        />
                      )}
                    </th>
                  ))}
                  {!block.isLocked && <th className="w-8 px-1" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, ri) => (
                  <tr key={ri} className={c.striped && ri % 2 === 1 ? 'bg-slate-50/70' : ''}>
                    {headers.map((_, ci) => (
                      <td key={ci} className="px-3 py-2 border-r last:border-r-0 border-slate-100">
                        <input
                          type="text"
                          value={row[ci] ?? ''}
                          disabled={block.isLocked}
                          onChange={(e) => updateCell(ri, ci, e.target.value)}
                          className="w-full bg-transparent outline-none"
                        />
                      </td>
                    ))}
                    {!block.isLocked && (
                      <td className="px-1 text-center">
                        <button
                          type="button"
                          onClick={() => onUpdateContent(block.id, { rows: rows.filter((_, i) => i !== ri) })}
                          title="Delete Row"
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!block.isLocked && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addRow();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Plus className="w-3 h-3" /> Add Row
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addColumn();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Plus className="w-3 h-3" /> Add Column
              </button>
            </div>
          )}
        </div>
      );
    }

    case 'EMBED': {
      const resolved = resolveSafeEmbedUrl(c.url);
      if (!resolved.isValid || !resolved.embedUrl) {
        return (
          <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-1.5">
            {c.url ? (
              <AlertTriangle className="w-7 h-7 text-amber-500 mx-auto" />
            ) : (
              <Globe className="w-7 h-7 text-slate-400 mx-auto" />
            )}
            <div className="text-xs font-bold text-slate-700">
              {c.url ? `Embed Origin Notice (${resolved.provider})` : 'Safe Embed Block'}
            </div>
            <p className="text-[11px] text-slate-500">{resolved.reason}</p>
            {c.url && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onUpdateContent(block.id, { url: (c.url || '').trim() })}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Try again
                </button>
                {onUpdateBlock && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBlock(block.id, {
                        type: 'PARAGRAPH',
                        content: { text: c.url, richText: '' },
                      })
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Convert to link
                  </button>
                )}
              </div>
            )}
          </div>
        );
      }

      const ratioPad = c.aspectRatio === '4:3' ? '75%' : c.aspectRatio === '1:1' ? '100%' : '56.25%';
      const hasCustomHeight = Boolean(c.customHeight);
      return (
        <figure className="space-y-1.5 relative">
          <div
            style={hasCustomHeight ? { height: c.customHeight } : { paddingBottom: ratioPad }}
            className="relative w-full overflow-hidden rounded-xl bg-slate-900"
          >
            <iframe
              src={resolved.embedUrl}
              title={c.caption || `${resolved.provider} Embed`}
              sandbox="allow-scripts allow-same-origin allow-presentation"
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 w-full h-full border-0"
              allowFullScreen
            />
            {isSelected && !block.isLocked && (
              <span
                role="slider"
                aria-label="Resize embed height"
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const frameBox = e.currentTarget.parentElement;
                  if (!frameBox) return;
                  const startY = e.clientY;
                  const startH = frameBox.getBoundingClientRect().height || 340;
                  let latest = Math.round(startH);
                  const onMove = (mv: MouseEvent) => {
                    latest = Math.max(180, Math.min(820, Math.round(startH + (mv.clientY - startY))));
                    frameBox.style.paddingBottom = '0px';
                    frameBox.style.height = `${latest}px`;
                  };
                  const onUp = () => {
                    window.removeEventListener('mousemove', onMove);
                    window.removeEventListener('mouseup', onUp);
                    onUpdateContent(block.id, { customHeight: `${latest}px` });
                  };
                  window.addEventListener('mousemove', onMove);
                  window.addEventListener('mouseup', onUp);
                }}
                title="Drag to resize embed height"
                className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-10 h-2.5 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ns-resize z-20"
              />
            )}
          </div>
          {c.caption && (
            <figcaption className="text-xs text-center text-slate-500 flex items-center justify-center gap-2">
              <span>{c.caption}</span>
              <button
                type="button"
                onClick={() => onUpdateContent(block.id, { caption: '' })}
                className="text-[10px] font-semibold text-slate-400 hover:text-red-600"
              >
                Remove caption
              </button>
            </figcaption>
          )}
        </figure>
      );
    }

    case 'SEARCH': {
      const pos = c.buttonPosition || 'outside';
      return (
        <div className="flex items-center gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              readOnly
              value=""
              placeholder={c.placeholder || 'Search...'}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs"
            />
          </div>
          {pos !== 'none' && (
            <span
              style={{
                backgroundColor: globalStyles?.palette?.primary || '#1d4ed8',
                color: '#ffffff',
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold shrink-0"
            >
              {c.buttonText || 'Search'}
            </span>
          )}
        </div>
      );
    }

    case 'CALENDAR': {
      const now = new Date();
      const monthName = now.toLocaleString('default', { month: 'long', year: 'numeric' });
      const highlight = Number(c.highlightDay || now.getDate());
      const days = Array.from({ length: 30 }, (_, i) => i + 1);

      return (
        <div className="max-w-xs rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="w-4 h-4 text-blue-600" /> {c.caption || monthName}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
            {days.map((d) => (
              <span
                key={d}
                className={`py-1 rounded ${
                  d === highlight ? 'bg-blue-600 text-white font-bold' : 'text-slate-700'
                }`}
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case 'CATEGORIES_LIST': {
      const items: { name: string; count?: number }[] = Array.isArray(c.items) ? c.items : [];
      return c.displayAsDropdown ? (
        <select className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs">
          <option>Select Category</option>
          {items.map((it, i) => (
            <option key={i}>
              {it.name} {c.showCounts && it.count !== undefined ? `(${it.count})` : ''}
            </option>
          ))}
        </select>
      ) : (
        <ul className="space-y-1.5 text-xs">
          {items.map((it, i) => (
            <li key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/70">
              <span className="flex items-center gap-2 font-semibold text-slate-700">
                <Tags className="w-3.5 h-3.5 text-blue-600" /> {it.name}
              </span>
              {c.showCounts && it.count !== undefined && (
                <span className="text-[11px] font-bold text-slate-500">{it.count}</span>
              )}
            </li>
          ))}
        </ul>
      );
    }

    case 'ARCHIVES': {
      const items: string[] = Array.isArray(c.items) ? c.items : ['December 2026', 'November 2026'];
      return (
        <ul className="space-y-1.5 text-xs">
          {items.map((label, i) => (
            <li key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-700 font-medium">
              <Archive className="w-3.5 h-3.5 text-slate-500" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      );
    }

    case 'TAG_CLOUD': {
      const items: { name: string; count?: number; url?: string }[] = Array.isArray(c.items) ? c.items : [];
      const smallest = Number(c.smallest || 12);
      const largest = Number(c.largest || 24);
      const maxCount = Math.max(1, ...items.map((it) => Number(it.count || 1)));
      return (
        <div className="flex flex-wrap items-center gap-2 p-2">
          {items.map((it, i) => {
            const weight = Number(it.count || 1) / maxCount;
            const size = smallest + (largest - smallest) * weight;
            return (
              <span
                key={i}
                className="font-semibold text-blue-700 hover:underline cursor-pointer"
                style={{ fontSize: `${size}px` }}
              >
                {it.name}
                {c.showCounts && it.count !== undefined ? ` (${it.count})` : ''}
              </span>
            );
          })}
          {items.length === 0 && (
            <span className="text-xs text-slate-400">No tags available.</span>
          )}
        </div>
      );
    }

    case 'LATEST_POSTS': {
      const items: { title: string; date?: string; excerpt?: string; imageUrl?: string; author?: string; url?: string }[] =
        Array.isArray(c.items) ? c.items : [];
      const layout = c.displayLayout === 'grid' ? 'grid' : 'list';
      const cols = Math.min(4, Math.max(1, Number(c.columns || 2)));
      return (
        <div className={layout === 'grid' ? `grid gap-3` : 'space-y-3'} style={layout === 'grid' ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}>
          {items.map((it, i) => (
            <article key={i} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              {c.showFeaturedImage !== false && (
                <div className="h-24 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                  {it.imageUrl ? <img src={it.imageUrl} alt={it.title} className="w-full h-full object-cover" /> : 'Featured image'}
                </div>
              )}
              <div className="p-3 space-y-1">
                <h4 className="text-xs font-bold text-slate-800">{it.title}</h4>
                {c.showDate !== false && it.date && <div className="text-[10px] text-slate-400">{it.date}</div>}
                {c.showAuthor !== false && it.author && <div className="text-[10px] text-slate-500">{it.author}</div>}
                {c.content !== 'none' && it.excerpt && (
                  <p className="text-[11px] text-slate-600 line-clamp-2">{it.excerpt}</p>
                )}
              </div>
            </article>
          ))}
          {items.length === 0 && (
            <div className="p-4 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">No posts found.</div>
          )}
        </div>
      );
    }

    case 'LATEST_COMMENTS': {
      const items: { author: string; date?: string; excerpt?: string; url?: string; avatarUrl?: string }[] =
        Array.isArray(c.items) ? c.items : [];
      return (
        <ul className="space-y-2">
          {items.map((it, i) => (
            <li key={i} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200/70">
              {c.showAvatar !== false && (
                <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                  {(it.author || '?').charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-800">{it.author}</div>
                {c.showDate !== false && it.date && <div className="text-[10px] text-slate-400">{it.date}</div>}
                {c.showExcerpt !== false && it.excerpt && (
                  <p className="text-[11px] text-slate-600 line-clamp-2">{it.excerpt}</p>
                )}
              </div>
            </li>
          ))}
          {items.length === 0 && (
            <li className="p-3 rounded-lg border border-dashed border-slate-200 text-xs text-slate-400">No comments yet.</li>
          )}
        </ul>
      );
    }

    case 'SHORTCODE': {
      const resolved = resolveShortcodeTokens(String(c.code || ''), siteName, customFields);
      return (
        <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
          {resolved}
        </div>
      );
    }

    case 'WIDGET_GROUP': {
      const children = block.children || [];
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
          {c.title && (
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {c.title}
            </h4>
          )}
          {children.length > 0 && renderChildBlocks ? (
            <div className="space-y-2">{renderChildBlocks(children)}</div>
          ) : (
            <div className="p-4 rounded-lg border border-dashed border-slate-300 bg-white text-center text-xs text-slate-400">
              Widget Group — insert Search, Latest Posts, or Archives blocks inside this widget area.
            </div>
          )}
        </div>
      );
    }

    case 'LEGACY_WIDGET':
      return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-slate-700">
              {c.widgetName || c.idBase || 'Legacy Widget'}
            </div>
            <p className="text-[11px] text-slate-500">
              Classic widget compatibility container. Configure or convert into modern blocks from the inspector.
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[10px] font-semibold shrink-0">
            Widget
          </span>
        </div>
      );

    default:
      return null;
  }
};
