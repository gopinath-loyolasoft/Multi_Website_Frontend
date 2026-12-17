import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Menu as MenuIcon,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  CornerDownRight,
  Check,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { apiClient } from '../../../services/apiClient';
import { MenuItem } from '../../../types';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { CustomPageSummary } from '../../types/customPageEditor.types';

interface MenuRecord {
  id: string;
  code?: string;
  title?: string;
  name?: string;
  location?: string;
}

interface LiveMenuManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onMenusUpdated: () => void;
  initialSlug?: string;
  initialTitle?: string;
}

export const LiveMenuManagerDrawer: React.FC<LiveMenuManagerDrawerProps> = ({
  isOpen,
  onClose,
  onMenusUpdated,
  initialSlug,
  initialTitle,
}) => {
  const [menus, setMenus] = useState<MenuRecord[]>([]);
  const [selectedMenuId, setSelectedMenuId] = useState<string>('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [customPages, setCustomPages] = useState<CustomPageSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add item form
  const [itemTitle, setItemTitle] = useState('');
  const [itemUrl, setItemUrl] = useState('');
  const [parentId, setParentId] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialTitle) setItemTitle(initialTitle);
    if (initialSlug) {
      const clean = initialSlug.replace(/^\/+/, '');
      setItemUrl(clean === 'home' ? '/' : `/${clean}`);
    }
  }, [isOpen, initialSlug, initialTitle]);

  const loadMenusAndPages = async () => {
    try {
      setLoading(true);
      const [menusRes, pagesRes] = await Promise.all([
        apiClient.get('/admin/menus'),
        customPageEditorApi.getPages({ page: 1, pageSize: 100 }),
      ]);
      const rawMenus = menusRes.data?.data;
      const list: MenuRecord[] = Array.isArray(rawMenus)
        ? rawMenus
        : Array.isArray(rawMenus?.items)
        ? rawMenus.items
        : [];
      setMenus(list);
      setCustomPages(pagesRes.items || []);

      if (list.length > 0) {
        const headerMenu =
          list.find((m) => (m.location || m.code || '').toUpperCase().includes('HEADER')) || list[0];
        const targetId = selectedMenuId || headerMenu.id;
        setSelectedMenuId(targetId);
        await fetchItems(targetId);
      }
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.response?.data?.message || 'Failed to load website menus.',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async (menuId: string) => {
    if (!menuId) return;
    const res = await apiClient.get(`/admin/menus/${menuId}/items`);
    const raw = res.data?.data;
    const items: MenuItem[] = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : [];
    setMenuItems(items);
  };

  useEffect(() => {
    if (isOpen) {
      setFeedback(null);
      loadMenusAndPages();
    }
  }, [isOpen]);

  const topLevelItems = useMemo(
    () => menuItems.filter((item) => !item.parentId),
    [menuItems]
  );

  const orderedTree = useMemo(() => {
    const roots = menuItems.filter((i) => !i.parentId);
    const result: Array<{ item: MenuItem; depth: number }> = [];
    for (const root of roots) {
      result.push({ item: root, depth: 0 });
      const children = menuItems.filter((c) => String(c.parentId) === String(root.id));
      for (const child of children) {
        result.push({ item: child, depth: 1 });
      }
    }
    return result;
  }, [menuItems]);

  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMenuId || !itemTitle.trim() || !itemUrl.trim()) {
      setFeedback({ type: 'err', text: 'Title and URL are required.' });
      return;
    }

    try {
      setSaving(true);
      setFeedback(null);
      const normalizedUrl =
        itemUrl.startsWith('/') || itemUrl.startsWith('http') ? itemUrl.trim() : `/${itemUrl.trim()}`;

      await apiClient.post(`/admin/menus/${selectedMenuId}/items`, {
        title: itemTitle.trim(),
        parentId: parentId || null,
        targetType: 'CUSTOM_PAGE',
        url: normalizedUrl,
        openInNewTab: false,
        icon: 'FileText',
      });

      setItemTitle('');
      setItemUrl('');
      setParentId('');
      await fetchItems(selectedMenuId);
      onMenusUpdated();
      setFeedback({ type: 'ok', text: 'Menu item added and live navigation refreshed.' });
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.response?.data?.message || 'Could not add menu item.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleMoveItem = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= menuItems.length) return;
    const copy = [...menuItems];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);

    try {
      setSaving(true);
      await apiClient.put(`/admin/menus/${selectedMenuId}/items/reorder`, {
        itemIds: copy.map((i) => i.id),
      });
      await fetchItems(selectedMenuId);
      onMenusUpdated();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.message || 'Reorder failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (item: MenuItem) => {
    try {
      setSaving(true);
      await apiClient.delete(`/admin/menus/${selectedMenuId}/items/${item.id}`);
      await fetchItems(selectedMenuId);
      onMenusUpdated();
      setFeedback({ type: 'ok', text: `Removed "${item.title}" from menu.` });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.message || 'Delete failed.' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <MenuIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Menus & Submenus
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Add pages to navigation without altering existing URLs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {feedback && (
            <div
              className={`px-3 py-2 rounded-xl text-xs font-medium border ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                  : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Menu Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Target Navigation Menu
            </label>
            <select
              value={selectedMenuId}
              onChange={(e) => {
                setSelectedMenuId(e.target.value);
                fetchItems(e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white"
            >
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title || m.name || m.code || 'Menu'} {m.location ? `(${m.location})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Add Custom Page / Submenu Form */}
          <form
            onSubmit={handleAddMenuItem}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              Add Page or Submenu Item
            </div>

            {customPages.length > 0 && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Pick from Custom Pages (optional)
                </label>
                <select
                  value=""
                  onChange={(e) => {
                    const found = customPages.find((p) => p.id === e.target.value);
                    if (found) {
                      setItemTitle(found.title);
                      setItemUrl(found.slug === 'home' ? '/' : `/${found.slug}`);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200"
                >
                  <option value="">-- Select a Custom Page --</option>
                  {customPages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (/{p.slug}) — {p.status}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5">
              <input
                type="text"
                value={itemTitle}
                onChange={(e) => setItemTitle(e.target.value)}
                placeholder="Menu Label (e.g., AI Research Lab)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={itemUrl}
                onChange={(e) => setItemUrl(e.target.value)}
                placeholder="URL Path (e.g., /ai-research-lab)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-white"
              />
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
              >
                <option value="">Top-Level Menu Item (No Parent)</option>
                {topLevelItems.map((root) => (
                  <option key={root.id} value={String(root.id)}>
                    Submenu under: {root.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>Add to Menu</span>
            </button>
          </form>

          {/* Existing Menu Hierarchy */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Current Menu Structure ({menuItems.length})
              </span>
              <button
                type="button"
                onClick={() => fetchItems(selectedMenuId)}
                className="text-[11px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Refresh
              </button>
            </div>

            {loading ? (
              <div className="py-8 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              </div>
            ) : (
              <div className="space-y-1.5">
                {orderedTree.map(({ item, depth }) => {
                  const flatIndex = menuItems.findIndex((m) => m.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 ${
                        depth > 0 ? 'ml-5 border-l-2 border-l-indigo-500' : ''
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-1.5">
                        {depth > 0 && <CornerDownRight className="w-3 h-3 text-indigo-500 shrink-0" />}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 truncate">
                            {item.url}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveItem(flatIndex, -1)}
                          disabled={saving || flatIndex <= 0}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveItem(flatIndex, 1)}
                          disabled={saving || flatIndex >= menuItems.length - 1}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item)}
                          disabled={saving}
                          className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
