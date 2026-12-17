import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  LayoutGrid,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { buildPublicCustomPageUrl, customPageEditorApi } from '../services/customPageEditorApi';
import { CustomPageSummary } from '../types/customPageEditor.types';
import { slugifyText } from '../utils/safeHtml';
import { copyToClipboard } from '../../utils/helpers';
import { isConnectionError } from '../../services/apiClient';
import { ConnectionErrorState } from '../../UI_Componentes/ui';

type StatusTab = '' | 'PUBLISHED' | 'DRAFT' | 'SCHEDULED' | 'TRASH';

export const CustomPagesListPage: React.FC = () => {
  const navigate = useNavigate();

  const [activePages, setActivePages] = useState<CustomPageSummary[]>([]);
  const [trashedPages, setTrashedPages] = useState<CustomPageSummary[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusTab>('');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnErr, setIsConnErr] = useState<boolean>(false);

  // WordPress Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'' | 'trash' | 'restore'>('');
  const [applyingBulk, setApplyingBulk] = useState(false);

  // WordPress Inline Quick Edit
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSlug, setQuickSlug] = useState('');
  const [quickStatus, setQuickStatus] = useState<'PUBLISHED' | 'DRAFT'>('DRAFT');
  const [savingQuickEdit, setSavingQuickEdit] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setIsConnErr(false);
      const [activeRes, trashRes] = await Promise.all([
        customPageEditorApi.getPages({ page: 1, pageSize: 100 }),
        customPageEditorApi.getPages({ page: 1, pageSize: 100, status: 'TRASH' }),
      ]);
      setActivePages(activeRes?.items || []);
      setTrashedPages(trashRes?.items || []);
      setSelectedIds([]);
    } catch (err: any) {
      setIsConnErr(isConnectionError(err));
      setError(err.message || 'Failed to load pages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(() => {
    const published = activePages.filter((p) => p.status === 'PUBLISHED').length;
    const draft = activePages.filter((p) => p.status === 'DRAFT').length;
    const scheduled = activePages.filter((p) => p.status === 'SCHEDULED').length;
    return {
      all: activePages.length,
      published,
      draft,
      scheduled,
      trash: trashedPages.length,
    };
  }, [activePages, trashedPages]);

  const filteredPages = useMemo(() => {
    const base =
      statusFilter === 'TRASH'
        ? trashedPages
        : statusFilter
          ? activePages.filter((p) => p.status === statusFilter)
          : activePages;

    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
    );
  }, [activePages, trashedPages, statusFilter, search]);

  const allVisibleSelected =
    filteredPages.length > 0 && filteredPages.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPages.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkApply = async () => {
    if (!bulkAction || selectedIds.length === 0) return;
    try {
      setApplyingBulk(true);
      setError(null);
      if (bulkAction === 'trash') {
        await Promise.all(selectedIds.map((id) => customPageEditorApi.moveToTrash(id)));
      } else if (bulkAction === 'restore') {
        await Promise.all(selectedIds.map((id) => customPageEditorApi.restoreFromTrash(id)));
      }
      setBulkAction('');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Bulk action failed.');
    } finally {
      setApplyingBulk(false);
    }
  };

  const openQuickEdit = (p: CustomPageSummary) => {
    setQuickEditId(p.id);
    setQuickTitle(p.title);
    setQuickSlug(p.slug);
    setQuickStatus(p.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT');
  };

  const handleSaveQuickEdit = async (p: CustomPageSummary) => {
    if (!quickTitle.trim()) return;
    try {
      setSavingQuickEdit(true);
      setError(null);
      const detail = await customPageEditorApi.getPageById(p.id);
      const nextSlug = slugifyText(quickSlug.trim() || quickTitle.trim()) || detail.slug;
      await customPageEditorApi.saveDraft(p.id, {
        title: quickTitle.trim(),
        slug: nextSlug,
        excerpt: detail.excerpt ?? undefined,
        featuredImageUrl: detail.featuredImageUrl ?? undefined,
        templateId: detail.templateId,
        showHeaderFooter: detail.showHeaderFooter,
        overrideLegacyPage: detail.overrideLegacyPage,
        blocks: detail.draftBlocks?.length ? detail.draftBlocks : detail.blocks || [],
        pageSettings: detail.pageSettings,
        seoMeta: detail.seoMeta,
        customFields: detail.customFields,
        customCss: detail.customCss ?? undefined,
      });

      if (quickStatus === 'PUBLISHED' && p.status !== 'PUBLISHED') {
        await customPageEditorApi.publishPage(p.id);
      } else if (quickStatus === 'DRAFT' && p.status === 'PUBLISHED') {
        await customPageEditorApi.unpublishPage(p.id);
      }

      setQuickEditId(null);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to update page.');
    } finally {
      setSavingQuickEdit(false);
    }
  };

  const handlePreview = async (p: CustomPageSummary) => {
    try {
      const tokenRes = await customPageEditorApi.createPreviewToken(p.id);
      if (tokenRes?.token) {
        window.open(buildPublicCustomPageUrl(p.slug, tokenRes.token), '_blank', 'noopener,noreferrer');
      }
    } catch (err: any) {
      setError(err.message || 'Could not generate preview link.');
    }
  };

  const statusLinks: { id: StatusTab; label: string; count: number; show?: boolean }[] = [
    { id: '', label: 'All', count: counts.all, show: true },
    { id: 'PUBLISHED', label: 'Published', count: counts.published, show: true },
    { id: 'DRAFT', label: 'Drafts', count: counts.draft, show: true },
    { id: 'SCHEDULED', label: 'Scheduled', count: counts.scheduled, show: counts.scheduled > 0 || statusFilter === 'SCHEDULED' },
    { id: 'TRASH', label: 'Trash', count: counts.trash, show: counts.trash > 0 || statusFilter === 'TRASH' },
  ];

  const visibleStatusLinks = statusLinks.filter((item) => item.show);

  return (
    <div className="space-y-6 font-sans text-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <LayoutGrid className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>Custom Page Editor</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create, design, and publish custom block-based pages with live preview and inline quick editing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold transition shadow-2xs cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/custom-page-editor/live-preview')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer shadow-2xs"
          >
            <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Preview Live Website</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/custom-page-editor/new')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Page</span>
          </button>
        </div>
      </div>

      {error && !isConnErr && (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold border bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main List Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xs overflow-hidden">
        {/* Toolbar: Status Tabs + Search + Bulk Actions */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <nav
              aria-label="Filter pages list"
              className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 w-fit"
            >
              {visibleStatusLinks.map((item) => {
                const active = statusFilter === item.id;
                return (
                  <button
                    key={item.id || 'all'}
                    type="button"
                    onClick={() => {
                      setStatusFilter(item.id);
                      setSelectedIds([]);
                      setBulkAction('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-200/70 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="relative sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pages by title or slug..."
                aria-label="Search pages"
                className="w-full py-2 pl-9 pr-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value as any)}
                aria-label="Bulk actions"
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="">Bulk actions</option>
                {statusFilter === 'TRASH' ? (
                  <option value="restore">Restore</option>
                ) : (
                  <option value="trash">Move to Trash</option>
                )}
              </select>
              <button
                type="button"
                disabled={!bulkAction || selectedIds.length === 0 || applyingBulk}
                onClick={handleBulkApply}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-45 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer disabled:cursor-not-allowed"
              >
                {applyingBulk ? 'Applying...' : 'Apply'}
              </button>
              {selectedIds.length > 0 && (
                <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                  {selectedIds.length} selected
                </span>
              )}
            </div>

            <span className="text-[11px] font-semibold text-slate-400">
              {filteredPages.length} {filteredPages.length === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        {/* Table / States */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-2.5">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Loading custom pages...
            </span>
          </div>
        ) : isConnErr && activePages.length === 0 && trashedPages.length === 0 ? (
          <ConnectionErrorState onRetry={loadData} retrying={loading} />
        ) : filteredPages.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <FileText className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {search ? 'No pages match your search' : 'No pages found'}
            </p>
            {!search && (
              <button
                type="button"
                onClick={() => navigate('/admin/custom-page-editor/new')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Create your first page</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all pages"
                      className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Page
                  </th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    URL Slug
                  </th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Author
                  </th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Date
                  </th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-slate-400 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPages.map((p) => {
                  const isQuickEditing = quickEditId === p.id;

                  if (isQuickEditing) {
                    return (
                      <tr key={p.id} className="bg-blue-50/50 dark:bg-slate-800/70 border-b border-slate-100 dark:border-slate-800">
                        <td colSpan={7} className="p-5 space-y-4">
                          <div className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                            Quick Edit
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                                Title
                              </label>
                              <input
                                type="text"
                                value={quickTitle}
                                onChange={(e) => setQuickTitle(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                                Slug
                              </label>
                              <input
                                type="text"
                                value={quickSlug}
                                onChange={(e) => setQuickSlug(slugifyText(e.target.value))}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                                Status
                              </label>
                              <select
                                value={quickStatus}
                                onChange={(e) => setQuickStatus(e.target.value as 'PUBLISHED' | 'DRAFT')}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="PUBLISHED">Published</option>
                                <option value="DRAFT">Draft</option>
                              </select>
                            </div>
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setQuickEditId(null)}
                              className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={savingQuickEdit || !quickTitle.trim()}
                              onClick={() => handleSaveQuickEdit(p)}
                              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                            >
                              {savingQuickEdit ? 'Updating...' : 'Update'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  const statusBadge =
                    p.status === 'PUBLISHED'
                      ? {
                          label: 'Published',
                          badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
                          dot: 'bg-emerald-500',
                        }
                      : p.status === 'SCHEDULED'
                        ? {
                            label: 'Scheduled',
                            badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
                            dot: 'bg-amber-500',
                          }
                        : p.status === 'TRASH'
                          ? {
                              label: 'Trash',
                              badge: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
                              dot: 'bg-red-500',
                            }
                          : {
                              label: 'Draft',
                              badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
                              dot: 'bg-slate-400',
                            };

                  return (
                    <tr
                      key={p.id}
                      className="border-b border-slate-50 dark:border-slate-800/60 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelectOne(p.id)}
                          aria-label={`Select ${p.title}`}
                          className="w-3.5 h-3.5 rounded accent-blue-600 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                            <Layers className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/custom-page-editor/${p.id}`)}
                              className="text-xs font-bold text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 text-left truncate block cursor-pointer"
                            >
                              {p.title || '(Untitled)'}
                            </button>
                            {p.hasUnpublishedChanges && p.status === 'PUBLISHED' && (
                              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                Draft edits pending
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/50">
                          <code className="text-[11px] font-mono text-blue-600 dark:text-blue-400 font-semibold">
                            /{p.slug || '—'}
                          </code>
                          {p.slug && (
                            <button
                              type="button"
                              onClick={() => copyToClipboard(`/${p.slug}`)}
                              className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-300 transition cursor-pointer p-0.5"
                              title="Copy URL slug"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${statusBadge.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusBadge.dot}`} />
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {p.createdBy || p.updatedBy || 'admin'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          {p.status === 'PUBLISHED' ? 'Published' : 'Modified'}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(
                            p.status === 'PUBLISHED' && p.publishedAt ? p.publishedAt : p.updatedAt
                          ).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          {p.status === 'TRASH' ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await customPageEditorApi.restoreFromTrash(p.id);
                                loadData();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition cursor-pointer"
                              title="Restore"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Restore</span>
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => navigate(`/admin/custom-page-editor/${p.id}`)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition cursor-pointer"
                                title="Edit in Page Builder"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openQuickEdit(p)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                                title="Quick Edit"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                              </button>
                              {p.status === 'PUBLISHED' ? (
                                <a
                                  href={buildPublicCustomPageUrl(p.slug)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition cursor-pointer"
                                  title="View Live Page"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handlePreview(p)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition cursor-pointer"
                                  title="Preview Draft"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={async () => {
                                  await customPageEditorApi.duplicatePage(p.id);
                                  loadData();
                                }}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                                title="Duplicate"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await customPageEditorApi.moveToTrash(p.id);
                                  loadData();
                                }}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition cursor-pointer"
                                title="Move to Trash"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
