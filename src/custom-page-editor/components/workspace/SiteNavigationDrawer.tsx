import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Compass,
  FileText,
  Layers,
  LayoutTemplate,
  Contrast,
  Plus,
  X,
  ChevronRight,
  Check,
  Loader2,
  Trash2,
  Search,
  Home,
  Pencil,
  ExternalLink,
  Lock,
  Diamond,
  GraduationCap,
  Globe,
  CornerDownRight,
  Upload,
  Save,
  Download,
  Feather,
  MoreVertical,
  Copy,
  SlidersHorizontal,
  GripVertical,
  LayoutGrid,
  List,
  ChevronDown,
} from 'lucide-react';
import {
  CustomPagePattern,
  CustomPageSummary,
  CustomPageTemplate,
  CustomTemplateType,
  EditorBlock,
} from '../../types/customPageEditor.types';
import {
  customPageEditorApi,
  buildPublicCustomPageUrl,
} from '../../services/customPageEditorApi';
import { STARTER_THEME_PATTERNS } from '../../constants/starterPatterns';
import { sanitizeSafeUrl } from '../../utils/safeHtml';
import {
  cloneBlockWithFreshIds,
  insertBlockRelative,
  removeBlockById,
  updateBlockById,
} from '../../utils/blockTree';

interface NavMenuItemEntry {
  label: string;
  url: string;
  isSubmenu?: boolean;
  description?: string;
  rel?: string;
  target?: string;
}

interface NavMenuEntry {
  key: string;
  template: CustomPageTemplate | null;
  block: EditorBlock | null;
  label: string;
  templateName: string;
}

const collectNavMenus = (templates: CustomPageTemplate[]): NavMenuEntry[] => {
  const menus: NavMenuEntry[] = [];
  for (const tpl of templates) {
    const walk = (blocks: EditorBlock[]) => {
      for (const b of blocks) {
        if (b.type === 'NAVIGATION') {
          menus.push({
            key: `${tpl.id}:${b.id}`,
            template: tpl,
            block: b,
            label: b.label && b.label !== 'Navigation' ? b.label : tpl.name,
            templateName: tpl.name,
          });
        }
        if (b.children?.length) walk(b.children);
      }
    };
    walk(tpl.blocks || []);
  }
  return menus;
};

const applyTemplateBlocks = async (
  tpl: CustomPageTemplate,
  blocks: EditorBlock[]
): Promise<CustomPageTemplate> => {
  return customPageEditorApi.updateTemplate(tpl.id, {
    name: tpl.name,
    slug: tpl.slug,
    description: tpl.description || undefined,
    templateType: tpl.templateType,
    blocks,
    settings: tpl.settings,
    isDefault: tpl.isDefault,
  });
};

const downloadPatternJson = (pat: CustomPagePattern) => {
  const blob = new Blob([JSON.stringify(pat, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${pat.slug || 'pattern'}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const computeBlockWordStats = (blocks: EditorBlock[]): { words: number; readMinutes: number } => {
  let buf = '';
  const walk = (list: EditorBlock[]) => {
    for (const blk of list) {
      const c = blk.content || {};
      if (typeof c.text === 'string' && c.text.trim()) buf += ` ${c.text}`;
      else if (Array.isArray(c.items)) buf += ` ${c.items.join(' ')}`;
      else if (typeof c.html === 'string' && c.html.trim()) buf += ` ${c.html.replace(/<[^>]+>/g, ' ')}`;
      if (blk.children?.length) walk(blk.children);
    }
  };
  walk(blocks);
  const words = buf.trim() ? buf.trim().split(/\s+/).filter(Boolean).length : 0;
  return { words, readMinutes: words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0 };
};

interface SiteNavigationDrawerProps {
  open: boolean;
  siteName?: string;
  siteIconUrl?: string | null;
  currentId: string;
  isTemplateMode?: boolean;
  requestedSection?: 'root' | 'pages' | 'navigation' | 'templates' | 'patterns' | null;
  templates: CustomPageTemplate[];
  patterns?: CustomPagePattern[];
  onClose: () => void;
  onBackToList: () => void;
  onOpenPage?: (pageId: string) => void;
  onOpenTemplate?: (templateId: string) => void;
  onOpenCommandPalette?: () => void;
  onOpenGlobalStyles: (tab?: 'theme' | 'identity') => void;
  onOpenPatternsTab: () => void;
  onStartNewPage?: () => void;
  onPageCreated?: (newId: string) => void;
  onTemplateCreated?: (tpl: CustomPageTemplate) => void;
  onTemplateUpdated?: (tpl: CustomPageTemplate) => void;
  onPatternCreated?: (pat: CustomPagePattern) => void;
  onPatternDeleted?: (patternId: string) => void;
  onRenamePattern?: (pattern: CustomPagePattern, newTitle: string) => Promise<any> | void;
  onDuplicatePattern?: (pattern: CustomPagePattern) => void;
  onEditPattern?: (pattern: CustomPagePattern) => void;
  onDeletePattern?: (patternId: string) => void;
}

export const SiteNavigationDrawer: React.FC<SiteNavigationDrawerProps> = ({
  open,
  siteName = 'College Site',
  siteIconUrl,
  currentId,
  isTemplateMode = false,
  requestedSection = null,
  templates,
  patterns = [],
  onClose,
  onBackToList,
  onOpenPage,
  onOpenTemplate,
  onOpenCommandPalette,
  onOpenGlobalStyles,
  onOpenPatternsTab,
  onStartNewPage,
  onPageCreated,
  onTemplateCreated,
  onTemplateUpdated,
  onPatternCreated,
  onPatternDeleted,
  onRenamePattern,
  onDuplicatePattern,
  onEditPattern,
  onDeletePattern,
}) => {
  const [section, setSection] = useState<'root' | 'pages' | 'navigation' | 'templates' | 'patterns'>('root');
  const [prevRequestKey, setPrevRequestKey] = useState<string | null>(null);

  if (open && requestedSection && `${open}-${requestedSection}` !== prevRequestKey) {
    setPrevRequestKey(`${open}-${requestedSection}`);
    if (section !== requestedSection) {
      setSection(requestedSection);
    }
  } else if (!open && prevRequestKey !== null) {
    setPrevRequestKey(null);
  }
  const [pages, setPages] = useState<CustomPageSummary[]>([]);
  const [pageStatusFilter, setPageStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [loadingPages, setLoadingPages] = useState(false);
  const [selectedPageDetail, setSelectedPageDetail] = useState<CustomPageSummary | null>(null);

  // Create Draft Modal state (WP Site Editor -> Pages -> +)
  const [draftModalOpen, setDraftModalOpen] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [creatingPage, setCreatingPage] = useState(false);

  // Quick Add Template form
  const [newTplOpen, setNewTplOpen] = useState(false);
  const [newTplName, setNewTplName] = useState('');
  const [newTplType, setNewTplType] = useState<CustomTemplateType>('PAGE');
  const [newTplPreset, setNewTplPreset] = useState<'blank' | 'default' | 'pages-sidebar' | 'pages-no-title'>('blank');
  const [creatingTpl, setCreatingTpl] = useState(false);

  // Patterns quick filter, creator, bulk actions & JSON import inside dark Site Editor drawer
  const [patternFilter, setPatternFilter] = useState<'all' | 'synced' | 'standard'>('all');
  const [selectedPatternIds, setSelectedPatternIds] = useState<string[]>([]);
  const [newPatOpen, setNewPatOpen] = useState(false);
  const [newPatTitle, setNewPatTitle] = useState('');
  const [newPatCategory, setNewPatCategory] = useState('Featured');
  const [newPatSynced, setNewPatSynced] = useState(false);
  const [creatingPat, setCreatingPat] = useState(false);
  const patternImportRef = useRef<HTMLInputElement>(null);
  const [patternAuthorFilter, setPatternAuthorFilter] = useState<string>('ALL');
  const [patternSort, setPatternSort] = useState<'newest' | 'oldest' | 'title' | 'category'>('newest');
  const [patternView, setPatternView] = useState<'list' | 'grid'>('list');
  const [openPatternMenuId, setOpenPatternMenuId] = useState<string | null>(null);
  const [renamingPatternId, setRenamingPatternId] = useState<string | null>(null);
  const [renamePatternTitle, setRenamePatternTitle] = useState('');
  const [addPatternMenuOpen, setAddPatternMenuOpen] = useState(false);
  const [creatingTemplatePart, setCreatingTemplatePart] = useState(false);
  const [specialTemplateBusy, setSpecialTemplateBusy] = useState<string | null>(null);

  // Page Details live Word/Read-Time stats cache
  const [pageDetailStats, setPageDetailStats] = useState<Record<string, { words: number; readMinutes: number }>>({});

  // Navigation Menus editor state synced with selected NAVIGATION block
  const [navItems, setNavItems] = useState<NavMenuItemEntry[]>([]);
  const [newNavLabel, setNewNavLabel] = useState('');
  const [newNavUrl, setNewNavUrl] = useState('/');
  const [savingNav, setSavingNav] = useState(false);
  const [navSavedBanner, setNavSavedBanner] = useState<string | null>(null);
  const [selectedNavKey, setSelectedNavKey] = useState<string | null>(null);
  const [editingNavItemIdx, setEditingNavItemIdx] = useState<number | null>(null);
  const navItemOriginalRef = useRef<NavMenuItemEntry | null>(null);
  const [navDragIdx, setNavDragIdx] = useState<number | null>(null);
  const [showAddPageList, setShowAddPageList] = useState(false);

  const safeIconUrl = siteIconUrl ? sanitizeSafeUrl(siteIconUrl) : '';

  useEffect(() => {
    if (!open || (section !== 'pages' && section !== 'navigation')) return;
    let active = true;
    const load = async () => {
      try {
        setLoadingPages(true);
        const res = await customPageEditorApi.getPages({ page: 1, pageSize: 50 });
        const pageList = res?.items || [];
        if (active) {
          setPages(pageList);
          const activeItem = !isTemplateMode ? pageList.find((p) => p.id === currentId) : null;
          setSelectedPageDetail(activeItem || null);
        }

      } catch {
        // Ignore network errors inside navigation drawer
      } finally {
        if (active) setLoadingPages(false);
      }
    };
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, section, currentId, isTemplateMode]);

  useEffect(() => {
    if (!open || section !== 'pages' || !selectedPageDetail) return;
    if (pageDetailStats[selectedPageDetail.id]) return;
    let active = true;
    customPageEditorApi
      .getPageById(selectedPageDetail.id)
      .then((detail) => {
        if (!active) return;
        const blks = detail.draftBlocks?.length ? detail.draftBlocks : detail.blocks || [];
        const stats = computeBlockWordStats(blks);
        setPageDetailStats((prev) => ({ ...prev, [selectedPageDetail.id]: stats }));
      })
      .catch(() => {
        // Ignore word stat errors cleanly
      });
    return () => {
      active = false;
    };
  }, [open, section, selectedPageDetail, pageDetailStats]);

  useEffect(() => {
    if (!open || section !== 'navigation') return;
    let active = true;
    const menus = collectNavMenus(templates);
    if (menus.length === 0) {
      customPageEditorApi
        .getPublishedNavList()
        .then((list) => {
          if (active) {
            setNavItems(list.map((p) => ({ label: p.title, url: `/p/${p.slug}` })));
            setEditingNavItemIdx(null);
          }
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }
    const target = menus.find((m) => m.key === selectedNavKey) || menus[0];
    if (selectedNavKey !== target.key) {
      setSelectedNavKey(target.key);
      return () => {
        active = false;
      };
    }
    const loaded = Array.isArray(target.block?.content?.items)
      ? (target.block!.content.items as NavMenuItemEntry[])
      : [];
    setNavItems(loaded.map((it) => ({ ...it })));
    setEditingNavItemIdx(null);
    setNavDragIdx(null);
    return () => {
      active = false;
    };
  }, [open, section, selectedNavKey, templates]);

  if (!open) return null;

  const handleQuickCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageTitle.trim()) return;
    try {
      setCreatingPage(true);
      const created = await customPageEditorApi.createPage({
        title: newPageTitle.trim(),
        showHeaderFooter: true,
      });
      setNewPageTitle('');
      setDraftModalOpen(false);
      setPages((prev) => [created, ...prev]);
      onPageCreated?.(created.id);
      onClose();
    } finally {
      setCreatingPage(false);
    }
  };

  const handleMovePageToTrash = async (pageId: string) => {
    if (!window.confirm('Move this page to Trash?')) return;
    await customPageEditorApi.moveToTrash(pageId);
    setPages((prev) => prev.filter((p) => p.id !== pageId));
    setSelectedPageDetail(null);
  };

  const handleQuickCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTplName.trim()) return;
    try {
      setCreatingTpl(true);
      const presetSlugMap: Record<string, string> = {
        default: 'starter-template-default-page',
        'pages-sidebar': 'starter-template-pages-sidebar',
        'pages-no-title': 'starter-template-pages-no-title',
      };
      const presetPattern = newTplPreset !== 'blank'
        ? STARTER_THEME_PATTERNS.find((p) => p.id === presetSlugMap[newTplPreset])
        : undefined;
      const created = await customPageEditorApi.createTemplate({
        name: newTplName.trim(),
        templateType: newTplType,
        blocks: presetPattern ? presetPattern.blocks : [],
        settings: newTplPreset === 'pages-no-title' ? { showPageTitle: false } : {},
        isDefault: false,
      });
      setNewTplName('');
      setNewTplPreset('blank');
      setNewTplOpen(false);
      onTemplateCreated?.(created);
      onClose();
    } finally {
      setCreatingTpl(false);
    }
  };

  const navMenuItems: {
    id: 'identity' | 'styles' | 'pages' | 'navigation' | 'patterns' | 'templates';
    label: string;
    icon: React.FC<{ className?: string }>;
    action: () => void;
  }[] = [
    {
      id: 'identity',
      label: 'Identity',
      icon: Globe,
      action: () => {
        onOpenGlobalStyles('identity');
        onClose();
      },
    },
    {
      id: 'styles',
      label: 'Styles',
      icon: Contrast,
      action: () => {
        onOpenGlobalStyles('theme');
        onClose();
      },
    },
    { id: 'pages', label: 'Pages', icon: FileText, action: () => setSection('pages') },
    { id: 'navigation', label: 'Navigation', icon: Compass, action: () => setSection('navigation') },
    { id: 'patterns', label: 'Patterns', icon: Layers, action: () => setSection('patterns') },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate, action: () => setSection('templates') },
  ];

  const sectionTitleMap: Record<typeof section, string> = {
    root: siteName,
    pages: 'Pages',
    navigation: 'Navigation',
    templates: 'Templates',
    patterns: 'Patterns',
  };

  const templateParts = templates.filter((t) =>
    ['HEADER', 'FOOTER', 'PARTIAL'].includes(t.templateType)
  );
  const pageTemplates = templates.filter(
    (t) => !['HEADER', 'FOOTER', 'PARTIAL'].includes(t.templateType)
  );

  const patternAuthors = Array.from(new Set(patterns.map((p) => p.createdBy).filter(Boolean)));
  const filteredUserPatterns = patterns
    .filter((p) => {
      if (patternFilter === 'synced' && !p.isSynced) return false;
      if (patternFilter === 'standard' && p.isSynced) return false;
      if (patternAuthorFilter !== 'ALL' && p.createdBy !== patternAuthorFilter) return false;
      return true;
    })
    .sort((a, b) => {
      if (patternSort === 'title') return a.title.localeCompare(b.title);
      if (patternSort === 'category') return a.category.localeCompare(b.category);
      const aTime = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bTime = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return patternSort === 'oldest' ? aTime - bTime : bTime - aTime;
    });

  const collectedNavMenus = collectNavMenus(templates);
  const navMenus: NavMenuEntry[] =
    collectedNavMenus.length > 0
      ? collectedNavMenus
      : [
          {
            key: '__fallback__',
            template: null,
            block: null,
            label: 'Published Pages Menu',
            templateName: 'No Navigation block yet',
          },
        ];
  const selectedNavMenu = navMenus.find((m) => m.key === selectedNavKey) || navMenus[0];

  const handleOpenOrCreateSpecialTemplate = async (name: string) => {
    const normalized = name.trim().toLowerCase();
    const existing = templates.find(
      (t) =>
        t.name.trim().toLowerCase() === normalized ||
        t.slug.trim().toLowerCase() === normalized.replace(/\s+/g, '-')
    );
    if (existing) {
      onOpenTemplate?.(existing.id);
      onClose();
      return;
    }
    try {
      setSpecialTemplateBusy(name);
      const created = await customPageEditorApi.createTemplate({
        name,
        templateType: 'PAGE',
        blocks: [],
        isDefault: false,
      });
      onTemplateCreated?.(created);
      onClose();
    } catch {
      // Ignore template create errors here
    } finally {
      setSpecialTemplateBusy(null);
    }
  };

  const handleRenameNavMenu = async (menu: NavMenuEntry) => {
    if (!menu.template || !menu.block) return;
    const nextName = window.prompt('Menu name', menu.label);
    if (!nextName || !nextName.trim() || nextName.trim() === menu.label) return;
    const updatedBlocks = updateBlockById(menu.template.blocks || [], menu.block.id, (b) => ({
      ...b,
      label: nextName.trim(),
    }));
    const updatedTpl = await applyTemplateBlocks(menu.template, updatedBlocks);
    onTemplateUpdated?.(updatedTpl);
  };

  const handleDuplicateNavMenu = async (menu: NavMenuEntry) => {
    if (!menu.template || !menu.block) return;
    const cloned = cloneBlockWithFreshIds(menu.block);
    cloned.label = `${menu.label} (Copy)`;
    const updatedBlocks = insertBlockRelative(menu.template.blocks || [], menu.block.id, cloned, 'after');
    try {
      setSavingNav(true);
      const updatedTpl = await applyTemplateBlocks(menu.template, updatedBlocks);
      onTemplateUpdated?.(updatedTpl);
      setSelectedNavKey(`${menu.template.id}:${cloned.id}`);
      setNavSavedBanner('Duplicated menu');
      setTimeout(() => setNavSavedBanner(null), 2500);
    } finally {
      setSavingNav(false);
    }
  };

  const handleDeleteNavMenu = async (menu: NavMenuEntry) => {
    if (!menu.template || !menu.block) return;
    if (!window.confirm(`Delete menu "${menu.label}"?`)) return;
    const updatedBlocks = removeBlockById(menu.template.blocks || [], menu.block.id);
    try {
      setSavingNav(true);
      const updatedTpl = await applyTemplateBlocks(menu.template, updatedBlocks);
      onTemplateUpdated?.(updatedTpl);
      if (selectedNavKey === menu.key) setSelectedNavKey(null);
      setNavSavedBanner('Deleted menu');
      setTimeout(() => setNavSavedBanner(null), 2500);
    } finally {
      setSavingNav(false);
    }
  };

  const handleSaveNavMenu = async () => {
    if (!selectedNavMenu.template || !selectedNavMenu.block) return;
    try {
      setSavingNav(true);
      const updatedBlocks = updateBlockById(
        selectedNavMenu.template.blocks || [],
        selectedNavMenu.block.id,
        (b) => ({
          ...b,
          content: { ...b.content, items: navItems },
        })
      );
      const updatedTpl = await applyTemplateBlocks(selectedNavMenu.template, updatedBlocks);
      onTemplateUpdated?.(updatedTpl);
      setNavSavedBanner(`Saved menu to ${selectedNavMenu.templateName}`);
      setTimeout(() => setNavSavedBanner(null), 2500);
    } finally {
      setSavingNav(false);
    }
  };

  const updateNavItem = (idx: number, patch: Partial<NavMenuItemEntry>) => {
    setNavItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const reorderNavItems = (from: number, to: number) => {
    setNavItems((prev) => {
      if (from === to || from < 0 || to < 0 || from >= prev.length || to >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleAddPatternTemplatePart = async () => {
    setAddPatternMenuOpen(false);
    const name = window.prompt('Template part name (for example: Promo Bar)');
    if (!name || !name.trim()) return;
    try {
      setCreatingTemplatePart(true);
      const created = await customPageEditorApi.createTemplate({
        name: name.trim(),
        templateType: 'PARTIAL',
        blocks: [],
        isDefault: false,
      });
      onTemplateCreated?.(created);
    } catch {
      // Ignore template part errors here
    } finally {
      setCreatingTemplatePart(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px]" onClick={onClose} />
      <aside className="relative z-10 w-[300px] max-w-[88vw] bg-[#1e1e1e] text-[#f0f0f0] h-full flex flex-col shadow-2xl border-r border-[#2f2f2f]">
        {/* Obsidian WP Header */}
        <div className="h-14 px-3 border-b border-[#2f2f2f] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {section !== 'root' ? (
              <button
                type="button"
                onClick={() => setSection('root')}
                className="p-1.5 rounded hover:bg-[#2c2c2c] text-[#cccccc] hover:text-white shrink-0"
                title="Back to Design"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToList}
                title="Go back to Dashboard"
                className="w-8 h-8 rounded bg-[#2c2c2c] hover:bg-[#3858e9] flex items-center justify-center shrink-0 transition"
              >
                {safeIconUrl && safeIconUrl !== '#' ? (
                  <img src={safeIconUrl} alt={siteName} className="w-5 h-5 rounded-sm object-cover" />
                ) : (
                  <GraduationCap className="w-4 h-4 text-white" />
                )}
              </button>
            )}
            <span className="text-[13px] font-semibold tracking-tight text-white truncate">
              {sectionTitleMap[section]}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <a
              href={buildPublicCustomPageUrl('')}
              target="_blank"
              rel="noopener noreferrer"
              title="View site"
              className="p-1.5 rounded hover:bg-[#2c2c2c] text-[#cccccc] hover:text-white"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                title="Open Command Palette (Ctrl+K)"
                className="p-1.5 rounded hover:bg-[#2c2c2c] text-[#cccccc] hover:text-white"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              title="Close Navigation"
              className="p-1.5 rounded hover:bg-[#2c2c2c] text-[#cccccc] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
          {section === 'root' && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={() => { onBackToList(); onClose(); }} className="px-2.5 py-2 rounded-[4px] bg-[#262626] hover:bg-[#2c2c2c] text-[#e0e0e0] hover:text-white text-[11px] font-medium flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5" /> Dashboard
                </button>
                <a href={buildPublicCustomPageUrl('')} target="_blank" rel="noopener noreferrer" className="px-2.5 py-2 rounded-[4px] bg-[#262626] hover:bg-[#2c2c2c] text-[#e0e0e0] hover:text-white text-[11px] font-medium flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5" /> View live site
                </a>
                <button type="button" onClick={() => setSection('pages')} className="px-2.5 py-2 rounded-[4px] bg-[#262626] hover:bg-[#2c2c2c] text-[#e0e0e0] hover:text-white text-[11px] font-medium flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Pages
                </button>
                <button type="button" onClick={() => setSection('templates')} className="px-2.5 py-2 rounded-[4px] bg-[#262626] hover:bg-[#2c2c2c] text-[#e0e0e0] hover:text-white text-[11px] font-medium flex items-center gap-1.5">
                  <LayoutTemplate className="w-3.5 h-3.5" /> Templates
                </button>
                <button type="button" onClick={() => setSection('patterns')} className="px-2.5 py-2 rounded-[4px] bg-[#262626] hover:bg-[#2c2c2c] text-[#e0e0e0] hover:text-white text-[11px] font-medium flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" /> Patterns
                </button>
                <button type="button" onClick={() => { onOpenGlobalStyles('identity'); onClose(); }} className="px-2.5 py-2 rounded-[4px] bg-[#262626] hover:bg-[#2c2c2c] text-[#e0e0e0] hover:text-white text-[11px] font-medium flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" /> College Settings
                </button>
              </div>
              <button type="button" onClick={() => { onBackToList(); onClose(); }} className="w-full px-2.5 py-2 rounded-[4px] bg-red-900/40 hover:bg-red-900/60 text-red-200 text-[11px] font-medium flex items-center gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" /> Exit editor
              </button>
              <div className="px-2.5 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[#949494]">
                Design
              </div>
              {navMenuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="w-full px-3 py-2.5 rounded-[4px] hover:bg-[#2c2c2c] flex items-center justify-between text-[#e0e0e0] hover:text-white font-medium transition group"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-[#a7aaad] group-hover:text-white" />
                      {item.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#757575] group-hover:text-white" />
                  </button>
                );
              })}
            </div>
          )}

          {section === 'pages' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold text-[#949494]">All Pages ({pages.length})</span>
                <button
                  type="button"
                  onClick={() => {
                    if (onStartNewPage) {
                      onClose();
                      onStartNewPage();
                    } else {
                      setDraftModalOpen(true);
                    }
                  }}
                  title="Open new blank page canvas (post-new)"
                  className="px-2 py-1 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white text-[11px] font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> New Page
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-[4px] bg-[#262626] text-[10px] font-medium">
                {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((statusTab) => (
                  <button
                    key={statusTab}
                    type="button"
                    onClick={() => setPageStatusFilter(statusTab)}
                    className={`py-1 rounded-[3px] capitalize transition ${
                      pageStatusFilter === statusTab
                        ? 'bg-[#3858e9] text-white'
                        : 'text-[#949494] hover:text-white'
                    }`}
                  >
                    {statusTab === 'ALL' ? 'All' : statusTab.toLowerCase()}
                  </button>
                ))}
              </div>

              {loadingPages ? (
                <div className="py-8 flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-[#3858e9]" />
                </div>
              ) : (
                <div className="space-y-1">
                  {pages
                    .filter((p) => pageStatusFilter === 'ALL' || p.status === pageStatusFilter)
                    .map((p) => {
                    const isActive = !isTemplateMode && p.id === currentId;
                    const isDetailSelected = selectedPageDetail?.id === p.id;
                    const pageTpl = templates.find((t) => t.id === p.templateId);
                    const isBlogIndex =
                      p.slug === 'index' || p.slug === 'blog' || pageTpl?.templateType === 'HOME';
                    const isHome =
                      !isBlogIndex &&
                      (p.slug === 'home' || pageTpl?.templateType === 'FRONT_PAGE');
                    const PageIcon = isBlogIndex ? Feather : isHome ? Home : FileText;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPageDetail(p)}
                        className={`w-full px-2.5 py-2 rounded-[4px] text-left flex items-center justify-between gap-2 transition ${
                          isDetailSelected || isActive
                            ? 'bg-[#3858e9] text-white'
                            : 'hover:bg-[#2c2c2c] text-[#e0e0e0]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PageIcon className="w-3.5 h-3.5 shrink-0 opacity-85" />
                          <div className="min-w-0">
                            <div className="font-medium truncate">{p.title}</div>
                            <div className={`text-[10px] truncate ${isDetailSelected || isActive ? 'text-blue-100' : 'text-[#949494]'}`}>
                              /{p.slug} · {p.status}
                            </div>
                          </div>
                        </div>
                        {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* WordPress Page Details Panel */}
              {selectedPageDetail && (
                <div className="p-3 rounded-[4px] bg-[#262626] border border-[#3a3a3a] space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{selectedPageDetail.title}</div>
                      <div className="text-[10px] text-[#949494] font-mono truncate">
                        /{selectedPageDetail.slug}
                      </div>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1e1e1e] border border-[#3a3a3a] text-[#cccccc] shrink-0">
                      {selectedPageDetail.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] text-[#a7aaad]">
                    <div>
                      <span className="text-[#757575]">Template:</span>{' '}
                      {templates.find((t) => t.id === selectedPageDetail.templateId)?.name || 'Default'}
                    </div>
                    <div>
                      <span className="text-[#757575]">Updated:</span>{' '}
                      {new Date(selectedPageDetail.updatedAt).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="text-[#757575]">Words:</span>{' '}
                      {pageDetailStats[selectedPageDetail.id]?.words ?? '...'}
                    </div>
                    <div>
                      <span className="text-[#757575]">Read time:</span>{' '}
                      {pageDetailStats[selectedPageDetail.id]
                        ? `${pageDetailStats[selectedPageDetail.id].readMinutes} min`
                        : '...'}
                    </div>
                  </div>
                  {selectedPageDetail.featuredImageUrl && (
                    <div>
                      <div className="text-[10px] text-[#757575] mb-1">Featured image</div>
                      <img
                        src={sanitizeSafeUrl(selectedPageDetail.featuredImageUrl)}
                        alt={selectedPageDetail.title}
                        className="w-full h-24 object-cover rounded-[3px] border border-[#3a3a3a]"
                      />
                    </div>
                  )}
                  {(selectedPageDetail.excerpt || '').trim() && (
                    <div>
                      <div className="text-[10px] text-[#757575]">Description</div>
                      <p className="text-[11px] text-[#cccccc] leading-snug line-clamp-3">
                        {selectedPageDetail.excerpt}
                      </p>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenPage?.(selectedPageDetail.id);
                        onClose();
                      }}
                      className="flex-1 py-1.5 px-2 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white font-medium inline-flex items-center justify-center gap-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <a
                      href={buildPublicCustomPageUrl(selectedPageDetail.slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-[3px] bg-[#1e1e1e] hover:bg-[#333333] text-[#e0e0e0]"
                      title="View page"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {selectedPageDetail.id !== currentId && (
                      <button
                        type="button"
                        onClick={() => handleMovePageToTrash(selectedPageDetail.id)}
                        className="p-1.5 rounded-[3px] bg-[#1e1e1e] hover:bg-red-900/60 text-red-400"
                        title="Move to Trash"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Bottom WP Pages Shortcuts */}
              <div className="pt-2 border-t border-[#2f2f2f] space-y-1">
                <button
                  type="button"
                  onClick={onBackToList}
                  className="w-full px-2.5 py-2 rounded-[4px] hover:bg-[#2c2c2c] text-left text-[#cccccc] hover:text-white flex items-center justify-between"
                >
                  <span>Manage all pages</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#757575]" />
                </button>
                <button
                  type="button"
                  disabled={specialTemplateBusy !== null}
                  onClick={() => handleOpenOrCreateSpecialTemplate('404')}
                  className="w-full px-2.5 py-2 rounded-[4px] hover:bg-[#2c2c2c] text-left text-[#cccccc] hover:text-white flex items-center justify-between disabled:opacity-50"
                >
                  <span>404 template</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#757575]" />
                </button>
                <button
                  type="button"
                  disabled={specialTemplateBusy !== null}
                  onClick={() => handleOpenOrCreateSpecialTemplate('Search Results')}
                  className="w-full px-2.5 py-2 rounded-[4px] hover:bg-[#2c2c2c] text-left text-[#cccccc] hover:text-white flex items-center justify-between disabled:opacity-50"
                >
                  <span>Search Results template</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#757575]" />
                </button>
              </div>
            </div>
          )}

          {section === 'navigation' && (
            <div className="space-y-3">
              <p className="text-[11px] text-[#949494] leading-relaxed px-1">
                Manage menus across your site &amp; customize Header Template Parts in Focus Mode.
              </p>

              <div className="space-y-1.5">
                <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                  Menus ({navMenus.length})
                </div>
                {navMenus.map((menu) => {
                  const isSelected = selectedNavMenu?.key === menu.key;
                  return (
                    <div
                      key={menu.key}
                      className={`rounded-[4px] border ${
                        isSelected ? 'border-[#3858e9] bg-[#222a44]' : 'border-[#3a3a3a] bg-[#262626]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedNavKey(menu.key)}
                        className="w-full px-3 py-2 text-left flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{menu.label}</div>
                          <div className="text-[10px] text-[#949494] truncate">
                            Template: {menu.templateName}
                          </div>
                        </div>
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-[#7b96ff] shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[#757575] shrink-0 -rotate-90" />
                        )}
                      </button>
                      {isSelected && (
                        <div className="px-2 pb-2 flex flex-wrap gap-1 border-t border-[#3a3a3a] pt-1.5">
                          <button
                            type="button"
                            disabled={!menu.template || !menu.block || savingNav}
                            onClick={() => handleRenameNavMenu(menu)}
                            title="Rename menu"
                            className="px-2 py-1 rounded-[3px] bg-[#1e1e1e] hover:bg-[#333333] text-[10px] text-[#cccccc] hover:text-white inline-flex items-center gap-1 disabled:opacity-40"
                          >
                            <Pencil className="w-3 h-3" /> Rename
                          </button>
                          <button
                            type="button"
                            disabled={!menu.template}
                            onClick={() => {
                              if (!menu.template) return;
                              onOpenTemplate?.(menu.template.id);
                              onClose();
                            }}
                            title="Edit menu in Focus Mode"
                            className="px-2 py-1 rounded-[3px] bg-[#1e1e1e] hover:bg-[#333333] text-[10px] text-[#cccccc] hover:text-white inline-flex items-center gap-1 disabled:opacity-40"
                          >
                            <LayoutTemplate className="w-3 h-3" /> Edit in Focus Mode
                          </button>
                          <button
                            type="button"
                            disabled={!menu.template || !menu.block || savingNav}
                            onClick={() => handleDuplicateNavMenu(menu)}
                            title="Duplicate menu"
                            className="px-2 py-1 rounded-[3px] bg-[#1e1e1e] hover:bg-[#333333] text-[10px] text-[#cccccc] hover:text-white inline-flex items-center gap-1 disabled:opacity-40"
                          >
                            <Copy className="w-3 h-3" /> Duplicate
                          </button>
                          <button
                            type="button"
                            disabled={!menu.template || !menu.block || savingNav}
                            onClick={() => handleDeleteNavMenu(menu)}
                            title="Delete menu"
                            className="px-2 py-1 rounded-[3px] bg-[#1e1e1e] hover:bg-red-900/60 text-[10px] text-red-400 inline-flex items-center gap-1 disabled:opacity-40"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1 pt-2 border-t border-[#2f2f2f]">
                <div className="flex items-center justify-between px-1 gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                    Menu Items ({navItems.length})
                  </span>
                  {selectedNavMenu?.template && selectedNavMenu?.block && (
                    <button
                      type="button"
                      disabled={savingNav}
                      onClick={handleSaveNavMenu}
                      className="px-2 py-0.5 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white text-[10px] font-medium inline-flex items-center gap-1 disabled:opacity-60"
                    >
                      <Save className="w-3 h-3" />
                      {savingNav ? 'Saving...' : 'Save Menu'}
                    </button>
                  )}
                </div>
                {!selectedNavMenu?.template && (
                  <div className="px-2 py-1.5 rounded bg-[#262626] text-[10px] text-[#949494]">
                    Add a Navigation block to a template to save this menu.
                  </div>
                )}
                {navSavedBanner && (
                  <div className="px-2.5 py-1 rounded bg-emerald-900/60 text-emerald-200 text-[10px] font-medium">
                    {navSavedBanner}
                  </div>
                )}

                {navItems.length === 0 ? (
                  <div className="p-3 rounded-[4px] bg-[#262626] border border-dashed border-[#3a3a3a] text-center space-y-2">
                    <p className="text-[11px] text-[#949494]">This menu has no items yet.</p>
                    <button
                      type="button"
                      onClick={() => setShowAddPageList((v) => !v)}
                      className="px-2.5 py-1 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white text-[10px] font-medium inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add page
                    </button>
                  </div>
                ) : loadingPages ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#3858e9] my-4 mx-auto" />
                ) : null}

                {showAddPageList && (
                  <div className="p-2 rounded-[4px] bg-[#262626] border border-[#3a3a3a] space-y-1">
                    <div className="text-[10px] text-[#949494]">Choose a page to add:</div>
                    {pages.filter((p) => !navItems.some((it) => it.url === `/p/${p.slug}` || it.url === `/${p.slug}`)).length === 0 ? (
                      <div className="text-[10px] text-[#757575]">No pages left to add.</div>
                    ) : (
                      pages
                        .filter((p) => !navItems.some((it) => it.url === `/p/${p.slug}` || it.url === `/${p.slug}`))
                        .map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setNavItems((prev) => [...prev, { label: p.title, url: `/p/${p.slug}` }]);
                              setShowAddPageList(false);
                            }}
                            className="w-full px-2 py-1 rounded hover:bg-[#333333] text-left text-[11px] text-[#e0e0e0]"
                          >
                            {p.title}
                          </button>
                        ))
                    )}
                  </div>
                )}

                {navItems.length > 0 &&
                  !loadingPages &&
                  navItems.map((item, idx) => {
                    const matchedPage = pages.find(
                      (p) => item.url === `/p/${p.slug}` || item.url === `/${p.slug}`
                    );
                    const isEditingItem = editingNavItemIdx === idx;
                    return (
                      <div
                        key={`${item.url}-${idx}`}
                        draggable={!isEditingItem}
                        onDragStart={() => setNavDragIdx(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (navDragIdx !== null) reorderNavItems(navDragIdx, idx);
                          setNavDragIdx(null);
                        }}
                        onDragEnd={() => setNavDragIdx(null)}
                        style={{ marginLeft: item.isSubmenu ? '14px' : undefined }}
                        className={`px-2 py-2 rounded-[4px] bg-[#262626] border ${
                          navDragIdx === idx ? 'border-[#3858e9] opacity-60' : 'border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="min-w-0 flex-1 flex items-start gap-1">
                            <GripVertical className="w-3 h-3 text-[#757575] shrink-0 mt-0.5 cursor-grab" />
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-[#e0e0e0] truncate flex items-center gap-1">
                                {item.isSubmenu && <CornerDownRight className="w-3 h-3 text-[#7b96ff] shrink-0" />}
                                <span className="truncate">{item.label}</span>
                                {item.target === '_blank' && (
                                  <ExternalLink className="w-2.5 h-2.5 text-[#949494] shrink-0" />
                                )}
                              </div>
                              <div className="text-[10px] text-[#949494] font-mono truncate">{item.url}</div>
                              {item.description && (
                                <div className="text-[10px] text-[#757575] truncate">{item.description}</div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                setNavItems((prev) => {
                                  const next = [...prev];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  return next;
                                })
                              }
                              title="Move Up"
                              className="p-1 rounded hover:bg-[#3a3a3a] text-[#949494] hover:text-white disabled:opacity-30"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === navItems.length - 1}
                              onClick={() =>
                                setNavItems((prev) => {
                                  const next = [...prev];
                                  [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                  return next;
                                })
                              }
                              title="Move Down"
                              className="p-1 rounded hover:bg-[#3a3a3a] text-[#949494] hover:text-white disabled:opacity-30"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setNavItems((prev) =>
                                  prev.map((entry, i) =>
                                    i === idx ? { ...entry, isSubmenu: !entry.isSubmenu } : entry
                                  )
                                )
                              }
                              title={item.isSubmenu ? 'Promote to top level' : 'Make submenu item'}
                              className={`p-1 rounded hover:bg-[#3a3a3a] ${
                                item.isSubmenu ? 'text-[#7b96ff]' : 'text-[#949494] hover:text-white'
                              }`}
                            >
                              <CornerDownRight className="w-3 h-3" />
                            </button>
                            {matchedPage && (
                              <button
                                type="button"
                                onClick={() => {
                                  onOpenPage?.(matchedPage.id);
                                  onClose();
                                }}
                                title="Go to page"
                                className="p-1 rounded hover:bg-[#3a3a3a] text-[#7b96ff] hover:text-white"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingItem) {
                                  setEditingNavItemIdx(null);
                                } else {
                                  navItemOriginalRef.current = { ...item };
                                  setEditingNavItemIdx(idx);
                                }
                              }}
                              title="Link settings"
                              className={`p-1 rounded hover:bg-[#3a3a3a] ${
                                isEditingItem ? 'text-[#7b96ff]' : 'text-[#949494] hover:text-white'
                              }`}
                            >
                              <SlidersHorizontal className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setNavItems((prev) => prev.filter((_, i) => i !== idx))}
                              title="Remove link"
                              className="p-1 rounded hover:bg-[#3a3a3a] text-[#949494] hover:text-red-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {isEditingItem && (
                          <div className="mt-2 p-2 rounded-[4px] bg-[#1e1e1e] border border-[#3a3a3a] space-y-1.5">
                            <div>
                              <label className="block text-[10px] text-[#949494]">Text</label>
                              <input
                                type="text"
                                value={item.label}
                                onChange={(e) => updateNavItem(idx, { label: e.target.value })}
                                className="w-full px-2 py-1 rounded bg-[#262626] border border-[#3a3a3a] text-[11px] text-white outline-none focus:border-[#3858e9]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#949494]">
                                Link to page or custom URL
                              </label>
                              <select
                                value={matchedPage ? matchedPage.id : '__custom__'}
                                onChange={(e) => {
                                  if (e.target.value === '__custom__') return;
                                  const picked = pages.find((pg) => pg.id === e.target.value);
                                  if (picked) updateNavItem(idx, { url: `/p/${picked.slug}` });
                                }}
                                className="w-full px-2 py-1 rounded bg-[#262626] border border-[#3a3a3a] text-[11px] text-white outline-none"
                              >
                                <option value="__custom__">Custom URL</option>
                                {pages.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.title}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                value={item.url}
                                onChange={(e) => updateNavItem(idx, { url: e.target.value })}
                                placeholder="/p/research"
                                className="w-full mt-1 px-2 py-1 rounded bg-[#262626] border border-[#3a3a3a] text-[11px] text-white font-mono outline-none focus:border-[#3858e9]"
                              />
                            </div>
                            <label className="flex items-center gap-1.5 text-[10px] text-[#cccccc] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.target === '_blank'}
                                onChange={(e) =>
                                  updateNavItem(idx, {
                                    target: e.target.checked ? '_blank' : undefined,
                                  })
                                }
                                className="accent-[#3858e9]"
                              />
                              Open in new tab
                            </label>
                            <div>
                              <label className="block text-[10px] text-[#949494]">Description</label>
                              <textarea
                                rows={2}
                                value={item.description || ''}
                                onChange={(e) => updateNavItem(idx, { description: e.target.value })}
                                className="w-full px-2 py-1 rounded bg-[#262626] border border-[#3a3a3a] text-[11px] text-white outline-none focus:border-[#3858e9]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#949494]">Rel</label>
                              <input
                                type="text"
                                value={item.rel || ''}
                                onChange={(e) => updateNavItem(idx, { rel: e.target.value })}
                                placeholder="nofollow noopener"
                                className="w-full px-2 py-1 rounded bg-[#262626] border border-[#3a3a3a] text-[11px] text-white outline-none focus:border-[#3858e9]"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-1.5 pt-1">
                              <a
                                href={sanitizeSafeUrl(item.url) || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] text-[#7b96ff] hover:text-white inline-flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" /> View
                              </a>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const orig = navItemOriginalRef.current;
                                    if (orig) {
                                      updateNavItem(idx, {
                                        label: orig.label,
                                        url: orig.url,
                                        description: orig.description,
                                        rel: orig.rel,
                                        target: orig.target,
                                      });
                                    }
                                  }}
                                  className="px-2 py-1 rounded bg-[#262626] hover:bg-[#333333] text-[10px] text-[#cccccc]"
                                >
                                  Reset
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingNavItemIdx(null)}
                                  className="px-2 py-1 rounded bg-[#3858e9] hover:bg-[#2c47c6] text-[10px] text-white font-medium"
                                >
                                  Done
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>

              <div className="pt-2 space-y-1.5 border-t border-[#2f2f2f]">
                <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                  Add Link Item
                </div>
                <input
                  type="text"
                  value={newNavLabel}
                  onChange={(e) => setNewNavLabel(e.target.value)}
                  placeholder="Label (e.g. Research)"
                  className="w-full px-2.5 py-1.5 rounded-[4px] bg-[#262626] border border-[#3a3a3a] text-white outline-none focus:border-[#3858e9]"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newNavUrl}
                    onChange={(e) => setNewNavUrl(e.target.value)}
                    placeholder="/p/research"
                    className="flex-1 px-2.5 py-1.5 rounded-[4px] bg-[#262626] border border-[#3a3a3a] text-white font-mono text-[11px] outline-none focus:border-[#3858e9]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newNavLabel.trim()) return;
                      setNavItems((prev) => [...prev, { label: newNavLabel.trim(), url: newNavUrl || '/' }]);
                      setNewNavLabel('');
                    }}
                    className="px-3 py-1.5 rounded-[4px] bg-[#3858e9] hover:bg-[#2c47c6] text-white font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {section === 'templates' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold text-[#949494]">Page Templates ({pageTemplates.length})</span>
                <button
                  type="button"
                  onClick={() => setNewTplOpen((v) => !v)}
                  className="px-2 py-1 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white text-[11px] font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Template
                </button>
              </div>

              {newTplOpen && (
                <form onSubmit={handleQuickCreateTemplate} className="p-2.5 rounded-[4px] bg-[#262626] border border-[#3a3a3a] space-y-2">
                  <select
                    aria-label="Starter template preset"
                    value={newTplPreset}
                    onChange={(e) => {
                      const val = e.target.value as 'blank' | 'default' | 'pages-sidebar' | 'pages-no-title';
                      setNewTplPreset(val);
                      if (val === 'default' && !newTplName.trim()) setNewTplName('Default');
                      if (val === 'pages-sidebar' && !newTplName.trim()) setNewTplName('Pages Sidebar');
                      if (val === 'pages-no-title' && !newTplName.trim()) setNewTplName('Pages No Title');
                    }}
                    className="w-full px-2 py-1.5 rounded-[3px] bg-[#1e1e1e] border border-[#3a3a3a] text-white outline-none"
                  >
                    <option value="blank">Starter: Custom Blank</option>
                    <option value="default">Starter: Default</option>
                    <option value="pages-sidebar">Starter: Pages Sidebar</option>
                    <option value="pages-no-title">Starter: Pages No Title</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={newTplName}
                    onChange={(e) => setNewTplName(e.target.value)}
                    placeholder="Template name..."
                    className="w-full px-2.5 py-1.5 rounded-[3px] bg-[#1e1e1e] border border-[#3a3a3a] text-white outline-none focus:border-[#3858e9]"
                  />
                  <select
                    value={newTplType}
                    onChange={(e) => setNewTplType(e.target.value as CustomTemplateType)}
                    className="w-full px-2 py-1.5 rounded-[3px] bg-[#1e1e1e] border border-[#3a3a3a] text-white outline-none"
                  >
                    <option value="PAGE">Standard Page Template</option>
                    <option value="FRONT_PAGE">Front Page</option>
                    <option value="HOME">Home / Blog Index</option>
                    <option value="HEADER">Header Template Part</option>
                    <option value="FOOTER">Footer Template Part</option>
                    <option value="PARTIAL">Custom Partial</option>
                  </select>
                  <div className="flex justify-end gap-1.5">
                    <button type="button" onClick={() => setNewTplOpen(false)} className="px-2 py-1 text-[#949494]">
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={creatingTpl}
                      className="px-3 py-1 rounded-[3px] bg-[#3858e9] text-white font-medium"
                    >
                      {creatingTpl ? 'Creating...' : 'Create'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-1">
                {templates.map((tpl) => {
                  const isActive = isTemplateMode && tpl.id === currentId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        onOpenTemplate?.(tpl.id);
                        onClose();
                      }}
                      className={`w-full px-3 py-2 rounded-[4px] text-left flex items-center justify-between gap-2 transition ${
                        isActive ? 'bg-[#3858e9] text-white' : 'hover:bg-[#2c2c2c] text-[#e0e0e0]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">{tpl.name}</div>
                        <div className={`text-[10px] ${isActive ? 'text-blue-100' : 'text-[#949494]'}`}>
                          {tpl.templateType} {tpl.isDefault ? '· Default' : ''}
                        </div>
                      </div>
                      {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'patterns' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-[4px] bg-[#262626] text-[10px] font-medium">
                {(['all', 'synced', 'standard'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setPatternFilter(f)}
                    className={`py-1 rounded-[3px] capitalize transition ${
                      patternFilter === f ? 'bg-[#3858e9] text-white' : 'text-[#949494] hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 text-[10px]">
                <select
                  value={patternAuthorFilter}
                  onChange={(e) => setPatternAuthorFilter(e.target.value)}
                  title="Filter by author"
                  className="flex-1 min-w-0 px-1.5 py-1 rounded bg-[#262626] border border-[#3a3a3a] text-[#cccccc] outline-none"
                >
                  <option value="ALL">All authors</option>
                  {patternAuthors.map((author) => (
                    <option key={author} value={author}>
                      {author}
                    </option>
                  ))}
                </select>
                <select
                  value={patternSort}
                  onChange={(e) =>
                    setPatternSort(e.target.value as 'newest' | 'oldest' | 'title' | 'category')
                  }
                  title="Sort patterns"
                  className="px-1.5 py-1 rounded bg-[#262626] border border-[#3a3a3a] text-[#cccccc] outline-none"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="title">Title A-Z</option>
                  <option value="category">Category</option>
                </select>
                <button
                  type="button"
                  onClick={() => setPatternView((v) => (v === 'list' ? 'grid' : 'list'))}
                  title="Toggle grid / list view"
                  className="p-1 rounded bg-[#262626] border border-[#3a3a3a] hover:bg-[#333333] text-[#cccccc]"
                >
                  {patternView === 'grid' ? <List className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between px-1 gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                    My Patterns ({filteredUserPatterns.length})
                  </span>
                  <div className="relative flex items-center gap-1.5">
                    <input
                      ref={patternImportRef}
                      type="file"
                      accept=".json,application/json"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const parsed = JSON.parse(await file.text());
                          const blks = Array.isArray(parsed?.blocks)
                            ? parsed.blocks
                            : Array.isArray(parsed)
                              ? parsed
                              : null;
                          if (!blks) return;
                          const created = await customPageEditorApi.createPattern({
                            title: String(parsed?.title || file.name.replace(/\.json$/i, '')),
                            category: String(parsed?.category || 'Imported'),
                            isSynced: Boolean(parsed?.isSynced),
                            blocks: blks,
                          });
                          onPatternCreated?.(created);
                        } catch {
                          // Ignore invalid JSON
                        }
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setAddPatternMenuOpen((v) => !v)}
                      className="text-[10px] text-[#7b96ff] hover:text-white font-medium inline-flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" /> Add Pattern <ChevronDown className="w-3 h-3" />
                    </button>
                    {addPatternMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setAddPatternMenuOpen(false)}
                        />
                        <div className="absolute right-0 top-5 z-30 w-44 rounded bg-[#2c2c2c] border border-[#3a3a3a] shadow-xl py-1 text-[11px] text-[#e0e0e0]">
                          <button
                            type="button"
                            onClick={() => {
                              setNewPatOpen(true);
                              setAddPatternMenuOpen(false);
                            }}
                            className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a] inline-flex items-center gap-1.5"
                          >
                            <Plus className="w-3 h-3" /> Add Pattern
                          </button>
                          <button
                            type="button"
                            disabled={creatingTemplatePart}
                            onClick={handleAddPatternTemplatePart}
                            className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a] inline-flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <LayoutTemplate className="w-3 h-3" /> Add Template part
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              patternImportRef.current?.click();
                              setAddPatternMenuOpen(false);
                            }}
                            className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a] inline-flex items-center gap-1.5"
                          >
                            <Upload className="w-3 h-3" /> Import JSON
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {newPatOpen && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newPatTitle.trim()) return;
                      try {
                        setCreatingPat(true);
                        const created = await customPageEditorApi.createPattern({
                          title: newPatTitle.trim(),
                          category: newPatCategory,
                          isSynced: newPatSynced,
                          blocks: [],
                        });
                        setNewPatTitle('');
                        setNewPatOpen(false);
                        onPatternCreated?.(created);
                      } finally {
                        setCreatingPat(false);
                      }
                    }}
                    className="p-2.5 rounded-[4px] bg-[#262626] border border-[#3a3a3a] space-y-2"
                  >
                    <input
                      type="text"
                      required
                      value={newPatTitle}
                      onChange={(e) => setNewPatTitle(e.target.value)}
                      placeholder="Pattern title..."
                      className="w-full px-2 py-1 rounded-[3px] bg-[#1e1e1e] border border-[#3a3a3a] text-white outline-none focus:border-[#3858e9]"
                    />
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <select
                        value={newPatCategory}
                        onChange={(e) => setNewPatCategory(e.target.value)}
                        className="px-2 py-1 rounded-[3px] bg-[#1e1e1e] border border-[#3a3a3a] text-white"
                      >
                        <option value="Featured">Featured</option>
                        <option value="Banners">Banners</option>
                        <option value="Call to Action">Call to Action</option>
                        <option value="Text">Text</option>
                      </select>
                      <label className="inline-flex items-center gap-1 text-[#cccccc] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newPatSynced}
                          onChange={(e) => setNewPatSynced(e.target.checked)}
                          className="accent-[#3858e9]"
                        />
                        Synced
                      </label>
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => setNewPatOpen(false)} className="px-2 py-1 text-[#949494]">
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={creatingPat}
                        className="px-2.5 py-1 rounded-[3px] bg-[#3858e9] text-white font-medium"
                      >
                        {creatingPat ? 'Creating...' : 'Create'}
                      </button>
                    </div>
                  </form>
                )}

                {filteredUserPatterns.length > 0 && (
                  <div className="flex items-center justify-between px-1 py-1 text-[10px] text-[#949494]">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-white">
                      <input
                        type="checkbox"
                        checked={
                          filteredUserPatterns.length > 0 &&
                          filteredUserPatterns.every((p) => selectedPatternIds.includes(p.id))
                        }
                        onChange={(e) =>
                          setSelectedPatternIds(
                            e.target.checked ? filteredUserPatterns.map((p) => p.id) : []
                          )
                        }
                        className="accent-[#3858e9]"
                      />
                      <span>Select all</span>
                    </label>
                    {selectedPatternIds.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const bundle = patterns.filter((p) => selectedPatternIds.includes(p.id));
                            const blob = new Blob([JSON.stringify(bundle, null, 2)], {
                              type: 'application/json',
                            });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `patterns-export-${bundle.length}.json`;
                            document.body.appendChild(a);
                            a.click();
                            a.remove();
                            URL.revokeObjectURL(url);
                          }}
                          className="text-[#7b96ff] hover:text-white inline-flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> Export ({selectedPatternIds.length})
                        </button>
                        {onPatternDeleted && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!window.confirm(`Delete ${selectedPatternIds.length} selected patterns?`)) {
                                return;
                              }
                              for (const pid of selectedPatternIds) {
                                await onPatternDeleted(pid);
                              }
                              setSelectedPatternIds([]);
                            }}
                            className="text-red-400 hover:text-red-300"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {filteredUserPatterns.length === 0 ? (
                  <div className="px-2 py-2 text-[11px] text-[#757575]">No custom saved patterns yet.</div>
                ) : (
                  <div className={patternView === 'grid' ? 'grid grid-cols-2 gap-1.5' : 'space-y-1.5'}>
                    {filteredUserPatterns.map((p) => {
                      const isChecked = selectedPatternIds.includes(p.id);
                      const isRenaming = renamingPatternId === p.id;
                      const menuOpen = openPatternMenuId === p.id;
                      return (
                        <div
                          key={p.id}
                          className="relative px-2 py-2 rounded-[4px] bg-[#262626] flex items-start justify-between gap-1 min-w-0"
                        >
                          <label className="flex items-center gap-1.5 min-w-0 flex-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) =>
                                setSelectedPatternIds((prev) =>
                                  e.target.checked
                                    ? [...prev, p.id]
                                    : prev.filter((id) => id !== p.id)
                                )
                              }
                              className="accent-[#3858e9] shrink-0"
                            />
                            {isRenaming ? (
                              <input
                                type="text"
                                autoFocus
                                value={renamePatternTitle}
                                onChange={(e) => setRenamePatternTitle(e.target.value)}
                                onBlur={async () => {
                                  const clean = renamePatternTitle.trim();
                                  if (clean && clean !== p.title) {
                                    await onRenamePattern?.(p, clean);
                                  }
                                  setRenamingPatternId(null);
                                }}
                                onKeyDown={async (e) => {
                                  if (e.key === 'Enter') {
                                    const clean = renamePatternTitle.trim();
                                    if (clean && clean !== p.title) {
                                      await onRenamePattern?.(p, clean);
                                    }
                                    setRenamingPatternId(null);
                                  }
                                  if (e.key === 'Escape') setRenamingPatternId(null);
                                }}
                                className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-[#1e1e1e] border border-[#3858e9] text-[11px] text-white outline-none"
                              />
                            ) : (
                              <div className="min-w-0">
                                <div className="truncate text-[#e0e0e0]">{p.title}</div>
                                {patternView === 'grid' && (
                                  <div className="text-[9px] text-[#757575] truncate">
                                    {p.createdBy || 'admin'} · {p.category}
                                  </div>
                                )}
                              </div>
                            )}
                          </label>
                          <div className="flex items-center gap-0.5 shrink-0">
                            {p.isSynced && <Diamond className="w-3 h-3 text-purple-400" />}
                            <button
                              type="button"
                              onClick={() => setOpenPatternMenuId(menuOpen ? null : p.id)}
                              title="Actions"
                              className="p-0.5 rounded hover:bg-[#3a3a3a] text-[#949494] hover:text-white"
                            >
                              <MoreVertical className="w-3 h-3" />
                            </button>
                            {menuOpen && (
                              <div className="absolute right-1 top-7 z-50 w-40 rounded bg-[#2c2c2c] border border-[#3a3a3a] shadow-xl py-1 text-[10px] text-[#e0e0e0]">
                                {onEditPattern && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onEditPattern(p);
                                      setOpenPatternMenuId(null);
                                    }}
                                    className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a]"
                                  >
                                    Edit
                                  </button>
                                )}
                                {onDuplicatePattern && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDuplicatePattern(p);
                                      setOpenPatternMenuId(null);
                                    }}
                                    className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a]"
                                  >
                                    Duplicate
                                  </button>
                                )}
                                {onRenamePattern && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenamingPatternId(p.id);
                                      setRenamePatternTitle(p.title);
                                      setOpenPatternMenuId(null);
                                    }}
                                    className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a]"
                                  >
                                    Rename
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    downloadPatternJson(p);
                                    setOpenPatternMenuId(null);
                                  }}
                                  className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a] inline-flex items-center gap-1.5"
                                >
                                  <Download className="w-3 h-3" /> Export as JSON
                                </button>
                                {(onDeletePattern || onPatternDeleted) && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      setOpenPatternMenuId(null);
                                      if (onDeletePattern) {
                                        onDeletePattern(p.id);
                                      } else {
                                        await onPatternDeleted?.(p.id);
                                      }
                                    }}
                                    className="w-full px-2.5 py-1.5 text-left text-red-400 hover:bg-red-900/40 inline-flex items-center gap-1.5"
                                  >
                                    <Trash2 className="w-3 h-3" /> Delete
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-1 pt-2 border-t border-[#2f2f2f]">
                <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                  Theme Patterns ({STARTER_THEME_PATTERNS.length})
                </div>
                {STARTER_THEME_PATTERNS.map((p) => {
                  const menuKey = `theme:${p.id}`;
                  const menuOpen = openPatternMenuId === menuKey;
                  return (
                    <div
                      key={p.id}
                      className="relative px-2.5 py-1.5 rounded-[4px] text-[#cccccc] flex items-center justify-between gap-2"
                    >
                      <span className="truncate">{p.title}</span>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Lock className="w-3 h-3 text-[#757575]" />
                        <button
                          type="button"
                          onClick={() => setOpenPatternMenuId(menuOpen ? null : menuKey)}
                          title="Actions"
                          className="p-0.5 rounded hover:bg-[#3a3a3a] text-[#949494] hover:text-white"
                        >
                          <MoreVertical className="w-3 h-3" />
                        </button>
                      </div>
                      {menuOpen && (
                        <div className="absolute right-1 top-7 z-50 w-40 rounded bg-[#2c2c2c] border border-[#3a3a3a] shadow-xl py-1 text-[10px] text-[#e0e0e0]">
                          {onDuplicatePattern && (
                            <button
                              type="button"
                              onClick={() => {
                                onDuplicatePattern(p as unknown as CustomPagePattern);
                                setOpenPatternMenuId(null);
                              }}
                              className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a] inline-flex items-center gap-1.5"
                            >
                              <Copy className="w-3 h-3" /> Duplicate to My patterns
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              downloadPatternJson(p as unknown as CustomPagePattern);
                              setOpenPatternMenuId(null);
                            }}
                            className="w-full px-2.5 py-1.5 text-left hover:bg-[#3a3a3a] inline-flex items-center gap-1.5"
                          >
                            <Download className="w-3 h-3" /> Export as JSON
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1 pt-2 border-t border-[#2f2f2f]">
                <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                  Template Parts ({templateParts.length})
                </div>
                {templateParts.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      onOpenTemplate?.(tpl.id);
                      onClose();
                    }}
                    className="w-full px-2.5 py-2 rounded-[4px] hover:bg-[#2c2c2c] text-left flex items-center justify-between text-[#e0e0e0]"
                  >
                    <span className="truncate">{tpl.name}</span>
                    <span className="text-[10px] text-[#949494]">{tpl.templateType}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  onOpenPatternsTab();
                  onClose();
                }}
                className="w-full py-2 px-3 rounded-[4px] bg-[#3858e9] hover:bg-[#2c47c6] text-white font-medium text-center"
              >
                Open Patterns Inserter
              </button>
            </div>
          )}
        </div>

        {/* Bottom Exit Action */}
        <div className="p-3 border-t border-[#2f2f2f] bg-[#181818]">
          <button
            type="button"
            onClick={onBackToList}
            className="w-full px-3 py-2 rounded-[4px] bg-[#2c2c2c] hover:bg-[#3a3a3a] text-[#f0f0f0] font-medium text-xs inline-flex items-center justify-center gap-2 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Pages Dashboard
          </button>
        </div>
      </aside>

      {/* WordPress "Draft a new page" Modal */}
      {draftModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white text-[#1e1e1e] shadow-2xl border border-[#e0e0e0] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#e0e0e0] flex items-center justify-between">
              <h3 className="text-sm font-semibold">Draft a new page</h3>
              <button
                type="button"
                onClick={() => setDraftModalOpen(false)}
                className="p-1 rounded hover:bg-[#f0f0f0] text-[#757575]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleQuickCreatePage} className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-[#1e1e1e]">Page title</label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder="No title"
                  className="w-full px-3 py-2 rounded-[3px] border border-[#8c8f94] focus:border-[#3858e9] outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDraftModalOpen(false)}
                  className="px-3.5 py-2 rounded-[3px] border border-[#cccccc] hover:bg-[#f0f0f0] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingPage}
                  className="px-4 py-2 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white font-medium inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {creatingPage && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Create draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
