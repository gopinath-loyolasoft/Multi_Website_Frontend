import React, { useState } from 'react';
import { LayoutGrid, Eye, Layers } from 'lucide-react';
import { BLOCK_CATALOG } from '../../constants/blockCatalog';
import { CustomPagePattern, EditorBlockType } from '../../types/customPageEditor.types';

interface SlashCommandMenuProps {
  onSelect: (type: EditorBlockType) => void;
  onClose: () => void;
  externalQuery?: string;
  hideSearchInput?: boolean;
  recentBlockTypes?: EditorBlockType[];
  allowedBlockTypes?: EditorBlockType[];
  patterns?: CustomPagePattern[];
  onSelectPattern?: (pattern: CustomPagePattern) => void;
  onBrowseAll?: () => void;
}

const DEFAULT_RECENT_BLOCKS: EditorBlockType[] = [
  'PARAGRAPH',
  'HEADING',
  'IMAGE',
  'BUTTON',
  'GROUP',
  'LIST',
];

export const SlashCommandMenu: React.FC<SlashCommandMenuProps> = ({
  onSelect,
  onClose,
  externalQuery,
  hideSearchInput = false,
  recentBlockTypes,
  allowedBlockTypes,
  patterns = [],
  onSelectPattern,
  onBrowseAll,
}) => {
  const [query, setQuery] = useState(externalQuery ?? '');
  const [activeIndex, setActiveIndex] = useState(0);

  const effectiveQuery = externalQuery !== undefined ? externalQuery : query;
  const trimmed = effectiveQuery.trim().toLowerCase();

  const availableCatalog =
    allowedBlockTypes && allowedBlockTypes.length > 0
      ? BLOCK_CATALOG.filter((b) => allowedBlockTypes.includes(b.type))
      : BLOCK_CATALOG.filter((b) => !b.isChildOnly);

  const mostUsedList = (recentBlockTypes && recentBlockTypes.length > 0
    ? recentBlockTypes
    : DEFAULT_RECENT_BLOCKS
  )
    .map((type) => availableCatalog.find((b) => b.type === type))
    .filter((b): b is (typeof BLOCK_CATALOG)[number] => Boolean(b))
    .slice(0, 6);

  const basePopular = mostUsedList.length > 0 ? mostUsedList : availableCatalog.slice(0, 6);

  const filteredBlocks = trimmed
    ? availableCatalog.filter(
        (b) =>
          b.label.toLowerCase().includes(trimmed) ||
          b.description.toLowerCase().includes(trimmed) ||
          b.keywords.some((k) => k.toLowerCase().includes(trimmed))
      ).slice(0, 10)
    : basePopular;

  const filteredPatterns =
    trimmed && onSelectPattern
      ? patterns
          .filter(
            (p) =>
              p.title.toLowerCase().includes(trimmed) ||
              p.category.toLowerCase().includes(trimmed)
          )
          .slice(0, 4)
      : [];

  type CombinedOption =
    | { kind: 'block'; item: (typeof BLOCK_CATALOG)[number] }
    | { kind: 'pattern'; item: CustomPagePattern };

  const combinedOptions: CombinedOption[] = [
    ...filteredBlocks.map((item) => ({ kind: 'block' as const, item })),
    ...filteredPatterns.map((item) => ({ kind: 'pattern' as const, item })),
  ];

  const safeActiveIndex = activeIndex < combinedOptions.length ? activeIndex : 0;
  const highlightedOption = combinedOptions[safeActiveIndex] || combinedOptions[0] || null;

  const commitOption = (opt: CombinedOption) => {
    if (opt.kind === 'block') {
      onSelect(opt.item.type);
    } else if (onSelectPattern) {
      onSelectPattern(opt.item);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown' && combinedOptions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % combinedOptions.length);
      return;
    }
    if (e.key === 'ArrowUp' && combinedOptions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + combinedOptions.length) % combinedOptions.length);
      return;
    }
    if (e.key === 'Enter' && highlightedOption) {
      e.preventDefault();
      commitOption(highlightedOption);
    }
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onKeyDown={hideSearchInput ? handleKeyDown : undefined}
      className="w-76 rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-50 text-left"
    >
      {!hideSearchInput && (
        <div className="p-2 border-b border-slate-100">
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="/ Filter blocks or patterns..."
            className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-slate-50 border border-slate-200 outline-none focus:border-blue-500"
          />
        </div>
      )}

      {!trimmed && (
        <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/70">
          Most Used
        </div>
      )}

      <div className="max-h-56 overflow-y-auto divide-y divide-slate-50">
        {combinedOptions.map((opt, idx) => {
          const isActive = idx === safeActiveIndex;
          if (opt.kind === 'block') {
            return (
              <button
                key={`blk-${opt.item.type}`}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => onSelect(opt.item.type)}
                className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition ${
                  isActive ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{opt.item.label}</div>
                  <div className="text-[10px] text-slate-500 truncate max-w-[190px]">{opt.item.description}</div>
                </div>
                <span className="text-[10px] text-slate-400 font-medium shrink-0">{opt.item.category}</span>
              </button>
            );
          }

          return (
            <button
              key={`pat-${opt.item.id}`}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => commitOption(opt)}
              className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition ${
                isActive ? 'bg-purple-50 text-purple-800' : 'hover:bg-slate-50 text-slate-800'
              }`}
            >
              <div className="min-w-0 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{opt.item.title}</div>
                  <div className="text-[10px] text-purple-600 truncate">
                    {opt.item.isSynced ? 'Synced Pattern' : 'Pattern'} · {opt.item.category}
                  </div>
                </div>
              </div>
              <span className="text-[10px] text-purple-500 font-bold shrink-0">Pattern</span>
            </button>
          );
        })}

        {combinedOptions.length === 0 && (
          <div className="p-4 text-center text-xs text-slate-400">
            No matching blocks or patterns for &ldquo;{effectiveQuery}&rdquo;.
          </div>
        )}
      </div>

      {/* Hover/Focus Preview Footer */}
      {highlightedOption && (
        <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 flex items-start gap-2">
          <Eye className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
          <div className="min-w-0">
            {highlightedOption.kind === 'block' ? (
              <>
                <div className="text-[11px] font-bold text-slate-800 truncate">
                  {highlightedOption.item.label}{' '}
                  <span className="font-normal text-slate-400">({highlightedOption.item.category})</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">
                  {highlightedOption.item.description}
                </p>
              </>
            ) : (
              <>
                <div className="text-[11px] font-bold text-purple-800 truncate">
                  {highlightedOption.item.title}
                </div>
                <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">
                  {highlightedOption.item.description || `${highlightedOption.item.category} reusable pattern`}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Browse All Button */}
      {onBrowseAll && (
        <div className="p-2 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => {
              onClose();
              onBrowseAll();
            }}
            className="w-full py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition"
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Browse all
          </button>
        </div>
      )}
    </div>
  );
};
