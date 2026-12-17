import React, { useRef, useState } from 'react';
import { Search, Layers, Plus, Upload, X, Heart, Copy, Check } from 'lucide-react';
import { CustomPagePattern } from '../../types/customPageEditor.types';
import { PatternMiniPreview } from './BlockAndPatternPreview';
import { customPageEditorApi } from '../../services/customPageEditorApi';

interface PatternsExplorerModalProps {
  open: boolean;
  patterns: CustomPagePattern[];
  favoritePatternIds?: string[];
  onToggleFavorite?: (patternId: string) => void;
  onInsertPattern: (pattern: CustomPagePattern) => void;
  onPatternCreated?: (pattern: CustomPagePattern) => void;
  onClose: () => void;
}

export const PatternsExplorerModal: React.FC<PatternsExplorerModalProps> = ({
  open,
  patterns,
  favoritePatternIds = [],
  onToggleFavorite,
  onInsertPattern,
  onPatternCreated,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const favSet = new Set(favoritePatternIds);

  const handleCopyPattern = async (e: React.MouseEvent, pat: CustomPagePattern) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(JSON.stringify({ title: pat.title, blocks: pat.blocks }, null, 2));
      setCopiedId(pat.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === pat.id ? null : cur)), 1800);
    } catch {
      // Clipboard write unavailable
    }
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setImportError(null);
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const blocks = Array.isArray(parsed?.blocks)
        ? parsed.blocks
        : Array.isArray(parsed)
          ? parsed
          : null;
      if (!blocks) {
        setImportError('Pattern JSON must contain a valid blocks array.');
        return;
      }
      const title = String(parsed?.title || file.name.replace(/\.json$/i, '') || 'Imported Pattern');
      const created = await customPageEditorApi.createPattern({
        title,
        category: String(parsed?.category || 'Imported'),
        description: parsed?.description ? String(parsed.description) : undefined,
        isSynced: Boolean(parsed?.isSynced),
        blocks,
      });
      onPatternCreated?.(created);
    } catch {
      setImportError('Invalid JSON pattern file.');
    }
  };

  const categories = [
    'ALL',
    'FAVORITES',
    'SYNCED',
    ...Array.from(new Set(patterns.map((p) => p.category).filter(Boolean))),
  ];
  const q = search.trim().toLowerCase();

  const filtered = patterns.filter((pat) => {
    const matchesCat =
      activeCategory === 'ALL'
        ? true
        : activeCategory === 'FAVORITES'
          ? favSet.has(pat.id)
          : activeCategory === 'SYNCED'
            ? Boolean(pat.isSynced)
            : pat.category === activeCategory;
    const matchesQuery =
      !q ||
      pat.title.toLowerCase().includes(q) ||
      (pat.description || '').toLowerCase().includes(q) ||
      pat.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl h-[82vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
            <Layers className="w-4 h-4 text-blue-600" /> Explore All Patterns ({patterns.length})
          </div>
          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patterns..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJsonFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-[3px] border border-[#3858e9] text-[#3858e9] hover:bg-[#f0f4ff] text-xs font-medium inline-flex items-center gap-1.5 transition"
            >
              <Upload className="w-3.5 h-3.5" /> Import JSON
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        {importError && (
          <div className="px-5 py-2 bg-red-50 border-b border-red-200 text-xs text-red-700 font-medium">
            {importError}
          </div>
        )}

        <div className="flex-1 flex min-h-0 overflow-hidden">
          <aside className="w-48 border-r border-slate-200 bg-slate-50/70 p-3 space-y-1 overflow-y-auto shrink-0">
            <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Categories
            </div>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`w-full px-3 py-2 rounded-lg text-left text-xs font-semibold transition ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {cat === 'ALL'
                  ? 'All Patterns'
                  : cat === 'FAVORITES'
                    ? `Favorites (${favoritePatternIds.length})`
                    : cat === 'SYNCED'
                      ? 'Synced Patterns'
                      : cat}
              </button>
            ))}
          </aside>

          <div className="flex-1 overflow-y-auto p-5">
            {filtered.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400">
                No patterns match the current filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((pat) => (
                  <button
                    key={pat.id}
                    type="button"
                    onClick={() => {
                      onInsertPattern(pat);
                      onClose();
                    }}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-500 hover:ring-2 hover:ring-blue-100 text-left transition flex flex-col justify-between gap-3 group"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700 truncate">
                          {pat.title}
                        </span>
                        {pat.isSynced ? (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 shrink-0">
                            Synced
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                            Standard
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {pat.description || `${pat.category} reusable layout pattern`}
                      </p>
                      <PatternMiniPreview blocks={pat.blocks} heightClass="h-28" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100 gap-2">
                      <span>{(pat.blocks || []).length} blocks</span>
                      <div className="flex items-center gap-1.5">
                        {onToggleFavorite && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(pat.id);
                            }}
                            title={favSet.has(pat.id) ? 'Remove from favorites' : 'Save to favorites'}
                            className={`p-1 rounded hover:bg-rose-50 transition ${
                              favSet.has(pat.id) ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${favSet.has(pat.id) ? 'fill-current' : ''}`} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => handleCopyPattern(e, pat)}
                          title="Copy Pattern Markup (Directory)"
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 inline-flex items-center gap-0.5"
                        >
                          {copiedId === pat.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="font-bold text-blue-600 inline-flex items-center gap-0.5">
                          <Plus className="w-3 h-3" /> Insert
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
