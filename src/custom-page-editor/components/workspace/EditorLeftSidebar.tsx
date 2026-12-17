import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Image as ImageIcon,
  X,
  Loader2,
  Maximize2,
  Sparkles,
  ChevronRight,
  Diamond,
  MoreVertical,
  LayoutTemplate,
  Globe,
  Upload,
  Link2,
  Film,
  Lock,
  Volume2,
  Copy,
  Heart,
  Download,
  CheckCircle2,
  Trash2,
  FileText,
} from 'lucide-react';
import {
  CustomPagePattern,
  CustomPageTemplate,
  EditorBlock,
  EditorBlockType,
  MediaAssetItem,
  CustomTemplateType,
} from '../../types/customPageEditor.types';
import { BLOCK_CATALOG, BLOCK_CATEGORIES, BlockCatalogEntry } from '../../constants/blockCatalog';
import {
  BLOCK_DIRECTORY_CATALOG,
  BlockDirectoryEntry,
  getInstalledDirectoryPluginIds,
  setInstalledDirectoryPluginIds,
} from '../../constants/blockDirectoryCatalog';
import { STARTER_THEME_PATTERNS, StarterPatternEntry, filterPatternsForContext } from '../../constants/starterPatterns';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { BlockLayersTree } from './BlockLayersTree';
import { BlockOutlinePanel } from './BlockOutlinePanel';
import { PatternsExplorerModal } from './PatternsExplorerModal';
import { MediaLibraryModal } from './MediaLibraryModal';
import {
  BlockCatalogIcon,
  BlockMiniPreview,
  PatternMiniPreview,
} from './BlockAndPatternPreview';

export type InserterTab = 'blocks' | 'patterns' | 'synced' | 'media';

interface OpenverseResult {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  creator?: string;
}

const OFFLINE_STOCK_MEDIA: OpenverseResult[] = [
  {
    id: 'stk-campus',
    title: 'University Campus Building',
    url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1000&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=400&q=60',
    creator: 'Curated Education Stock',
  },
  {
    id: 'stk-library',
    title: 'Academic Library Study Hall',
    url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=400&q=60',
    creator: 'Curated Education Stock',
  },
  {
    id: 'stk-lab',
    title: 'Modern Research Laboratory',
    url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1000&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=60',
    creator: 'Curated Education Stock',
  },
  {
    id: 'stk-grad',
    title: 'Graduation Celebration',
    url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1000&q=80',
    thumbnail: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=400&q=60',
    creator: 'Curated Education Stock',
  },
];

interface EditorLeftSidebarProps {
  drawerMode: 'inserter' | 'overview';
  activeTab: InserterTab;
  onChangeTab: (tab: InserterTab) => void;
  onClose: () => void;
  blocks: EditorBlock[];
  patterns: CustomPagePattern[];
  templates?: CustomPageTemplate[];
  recentBlockTypes?: EditorBlockType[];
  showMostUsedBlocks?: boolean;
  hiddenBlockTypes?: EditorBlockType[];
  showRichPreviews?: boolean;
  showDirectorySuggestions?: boolean;
  allowedChildTypes?: EditorBlockType[];
  selectedBlockType?: EditorBlockType;
  parentBlockType?: EditorBlockType;
  isTemplateMode?: boolean;
  templateType?: CustomTemplateType;
  selectedBlockId: string | null;
  onAddBlock: (type: EditorBlockType) => void;
  onInsertDirectoryBlock?: (entry: BlockDirectoryEntry) => void;
  onDirectoryPluginsChange?: (installedIds: string[]) => void;
  onInsertPattern: (pattern: CustomPagePattern) => void;
  onEditPattern?: (pattern: CustomPagePattern) => void;
  onEditPatternById?: (patternId: string) => void;
  onRenamePattern?: (pattern: CustomPagePattern, newTitle: string) => Promise<any> | void;
  onDuplicatePattern?: (pattern: CustomPagePattern) => void;
  onDeletePattern?: (patternId: string) => void;
  onDetachPattern?: (blockId: string) => void;
  onPatternCreated?: (pattern: CustomPagePattern) => void;
  onInsertTemplatePart?: (tpl: CustomPageTemplate) => void;
  onDuplicateTemplatePart?: (tpl: CustomPageTemplate) => void;
  onOpenTemplateEditor?: (templateId: string) => void;
  onInsertMediaUrl: (
    url: string,
    alt?: string,
    mediaKind?: 'image' | 'video' | 'audio' | 'file',
    captionOrMeta?: string | { fileName?: string; createdAt?: string }
  ) => void;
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
}

export const EditorLeftSidebar: React.FC<EditorLeftSidebarProps> = ({
  drawerMode,
  activeTab,
  onChangeTab,
  onClose,
  blocks,
  patterns,
  templates = [],
  recentBlockTypes = ['PARAGRAPH', 'HEADING', 'IMAGE', 'BUTTON', 'GROUP', 'LIST'],
  showMostUsedBlocks = true,
  hiddenBlockTypes = [],
  showRichPreviews = true,
  showDirectorySuggestions = true,
  allowedChildTypes,
  selectedBlockType,
  parentBlockType,
  isTemplateMode = false,
  templateType,
  selectedBlockId,
  onAddBlock,
  onInsertDirectoryBlock,
  onDirectoryPluginsChange,
  onInsertPattern,
  onEditPattern,
  onEditPatternById,
  onRenamePattern,
  onDuplicatePattern,
  onDeletePattern,
  onDetachPattern,
  onPatternCreated,
  onInsertTemplatePart,
  onDuplicateTemplatePart,
  onOpenTemplateEditor,
  onInsertMediaUrl,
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
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [overviewSubTab, setOverviewSubTab] = useState<'list' | 'outline'>('list');

  // Media state
  const [mediaItems, setMediaItems] = useState<MediaAssetItem[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaSubTab, setMediaSubTab] = useState<'images' | 'videos' | 'audio' | 'documents'>('images');
  const [mediaSource, setMediaSource] = useState<'library' | 'openverse'>('library');
  const [renamingPatternId, setRenamingPatternId] = useState<string | null>(null);
  const [renamePatternTitle, setRenamePatternTitle] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [mediaDragOver, setMediaDragOver] = useState(false);
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [openverseQuery, setOpenverseQuery] = useState('university');
  const [openverseResults, setOpenverseResults] = useState<OpenverseResult[]>(OFFLINE_STOCK_MEDIA);
  const [openverseLoading, setOpenverseLoading] = useState(false);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const fileUploadRef = useRef<HTMLInputElement>(null);

  // Blocks & Patterns flyouts
  const [hoveredBlock, setHoveredBlock] = useState<BlockCatalogEntry | null>(null);
  const [patternFlyoutCat, setPatternFlyoutCat] = useState<string | null>(null);
  const [patternMenuId, setPatternMenuId] = useState<string | null>(null);
  const [explorePatternsOpen, setExplorePatternsOpen] = useState(false);
  const [installedDirIds, setInstalledDirIds] = useState<string[]>(() => getInstalledDirectoryPluginIds());
  const [favoritePatternIds, setFavoritePatternIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('cpe_favorite_pattern_ids_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const toggleFavoritePattern = (patId: string) => {
    setFavoritePatternIds((prev) => {
      const next = prev.includes(patId) ? prev.filter((id) => id !== patId) : [...prev, patId];
      try {
        localStorage.setItem('cpe_favorite_pattern_ids_v1', JSON.stringify(next));
      } catch {
        // Ignore storage failure
      }
      return next;
    });
  };

  const handleInstallAndInsertDir = (entry: BlockDirectoryEntry) => {
    const next = setInstalledDirectoryPluginIds([...installedDirIds, entry.pluginId]);
    setInstalledDirIds(next);
    onDirectoryPluginsChange?.(next);
    onInsertDirectoryBlock?.(entry);
  };

  const handleUninstallDir = (pluginId: string) => {
    const next = setInstalledDirectoryPluginIds(installedDirIds.filter((id) => id !== pluginId));
    setInstalledDirIds(next);
    onDirectoryPluginsChange?.(next);
  };

  const loadMediaLibrary = async (q = searchQuery) => {
    try {
      setMediaLoading(true);
      const res = await customPageEditorApi.getMediaAssets(1, q);
      setMediaItems(res?.items || []);
    } catch {
      setMediaItems([]);
    } finally {
      setMediaLoading(false);
    }
  };

  useEffect(() => {
    if (drawerMode !== 'inserter' || activeTab !== 'media' || mediaSource === 'openverse') return;
    loadMediaLibrary(searchQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerMode, activeTab, mediaSubTab, mediaSource, searchQuery]);

  const handleOpenverseSearch = async () => {
    const term = (searchQuery.trim() || openverseQuery || 'campus').trim();
    try {
      setOpenverseLoading(true);
      const resp = await fetch(
        `https://api.openverse.org/v1/images/?q=${encodeURIComponent(term)}&page_size=12`
      );
      if (!resp.ok) throw new Error('Openverse unavailable');
      const data = await resp.json();
      const mapped: OpenverseResult[] = (data?.results || [])
        .filter((r: any) => typeof r.url === 'string' && r.url.startsWith('https://'))
        .map((r: any) => ({
          id: String(r.id),
          title: r.title || 'Openverse Image',
          url: r.url,
          thumbnail: r.thumbnail || r.url,
          creator: r.creator || 'Openverse CC',
        }));
      setOpenverseResults(mapped.length > 0 ? mapped : OFFLINE_STOCK_MEDIA);
    } catch {
      setOpenverseResults(OFFLINE_STOCK_MEDIA);
    } finally {
      setOpenverseLoading(false);
    }
  };

  const handleCompactFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setUploadingFile(true);
      const item = await customPageEditorApi.uploadMediaAsset(file, file.name);
      if (item?.filePath) {
        setMediaItems((prev) => [item, ...prev]);
        const mediaKind: 'image' | 'video' | 'audio' | 'file' =
          mediaSubTab === 'videos'
            ? 'video'
            : mediaSubTab === 'audio'
              ? 'audio'
              : mediaSubTab === 'documents'
                ? 'file'
                : 'image';
        onInsertMediaUrl(item.filePath, item.altText || item.fileName, mediaKind);
      }
    } finally {
      setUploadingFile(false);
    }
  };

  const handleInsertOpenverse = async (img: OpenverseResult) => {
    const attribution = img.creator ? `Openverse · ${img.creator}` : undefined;
    try {
      setOpenverseLoading(true);
      const resp = await fetch(img.url);
      if (resp.ok) {
        const blob = await resp.blob();
        if (blob.size > 0 && blob.type.startsWith('image/')) {
          const ext = blob.type.split('/')[1]?.split(';')[0] || 'jpg';
          const safeName = `${img.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'openverse'}.${ext}`;
          const file = new File([blob], safeName, { type: blob.type });
          const uploaded = await customPageEditorApi.uploadMediaAsset(file, img.title);
          if (uploaded?.filePath) {
            setMediaItems((prev) => [uploaded, ...prev]);
            onInsertMediaUrl(uploaded.filePath, img.title, 'image', attribution);
            return;
          }
        }
      }
    } catch {
      // Remote CDN CORS restriction or upload failure: fall back cleanly to attributed URL
    } finally {
      setOpenverseLoading(false);
    }
    onInsertMediaUrl(img.url, img.title, 'image', attribution);
  };

  // Dedicated WordPress Document Overview Drawer (`List View` | `Outline`)
  if (drawerMode === 'overview') {
    return (
      <aside
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
        }}
        className="absolute inset-y-0 left-0 z-40 shadow-2xl xl:static xl:inset-auto xl:z-30 xl:shadow-none w-[350px] max-w-[90vw] bg-white border-r border-[#e0e0e0] flex flex-col shrink-0 h-full overflow-hidden"
      >
        <div className="h-11 px-3 border-b border-[#e0e0e0] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-4 h-full">
            {(
              [
                { id: 'list', label: 'List View' },
                { id: 'outline', label: 'Outline' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setOverviewSubTab(t.id)}
                className={`h-full px-1 text-xs font-medium border-b-2 transition ${
                  overviewSubTab === t.id
                    ? 'border-[#3858e9] text-[#1e1e1e]'
                    : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Close Document Overview"
            className="p-1.5 rounded-[3px] text-[#757575] hover:text-[#1e1e1e] hover:bg-[#f0f0f0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {overviewSubTab === 'list' ? (
            <BlockLayersTree
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={onSelectBlock}
              onMoveBlock={onMoveBlock}
              onMoveBlockTo={onMoveBlockTo}
              onMoveMultipleBlocksTo={onMoveMultipleBlocksTo}
              onDuplicateBlock={onDuplicateBlock}
              onDeleteBlock={onDeleteBlock}
              onToggleLock={onToggleLock}
              onGroupBlock={onGroupBlock}
              onGroupMultipleBlocks={onGroupMultipleBlocks}
              onUngroupBlock={onUngroupBlock}
              onCopyBlock={onCopyBlock}
              onCutBlock={onCutBlock}
              onInsertBefore={onInsertBefore}
              onInsertAfter={onInsertAfter}
              onRenameBlock={onRenameBlock}
              onSaveAsPattern={onSaveAsPattern}
              onEditPatternById={onEditPatternById}
              onDetachPattern={onDetachPattern}
              onOpenTemplateEditor={onOpenTemplateEditor}
            />
          ) : (
            <BlockOutlinePanel
              blocks={blocks}
              selectedBlockId={selectedBlockId}
              onSelectBlock={onSelectBlock}
            />
          )}
        </div>
      </aside>
    );
  }

  // WordPress `+` Block Inserter Drawer (`350px` wide)
  const query = searchQuery.trim().toLowerCase();
  const hiddenSet = new Set(hiddenBlockTypes);
  const allowedSet = allowedChildTypes?.length ? new Set(allowedChildTypes) : null;

  const CONTEXT_CHILD_MAP: Partial<Record<EditorBlockType, { heading: string; types: EditorBlockType[] }>> = {
    LIST: { heading: 'Text', types: ['LIST_ITEM'] },
    LIST_ITEM: { heading: 'Text', types: ['LIST_ITEM'] },
    BUTTONS: { heading: 'Design', types: ['BUTTON'] },
    BUTTON: { heading: 'Design', types: ['BUTTON'] },
    COLUMNS: { heading: 'Design', types: ['COLUMN'] },
    COLUMN: { heading: 'Design', types: ['COLUMN'] },
    ACCORDION: { heading: 'Design', types: ['ACCORDION_ITEM'] },
    ACCORDION_ITEM: { heading: 'Design', types: ['ACCORDION_HEADING', 'ACCORDION_PANEL'] },
    TABS: { heading: 'Design', types: ['TAB_PANEL'] },
    TAB_PANELS: { heading: 'Design', types: ['TAB_PANEL'] },
    SOCIAL_ICONS: { heading: 'Widgets', types: ['SOCIAL_ICON'] },
    NAVIGATION: { heading: 'Theme & College', types: ['HOME_LINK', 'NAVIGATION_LINK', 'NAVIGATION_SUBMENU'] },
    PLAYLIST: { heading: 'Media', types: ['PLAYLIST_TRACK'] },
    PAGINATION: { heading: 'Theme & College', types: ['QUERY_PAGINATION_PREVIOUS', 'QUERY_PAGINATION_PAGE_NUMBERS', 'QUERY_PAGINATION_NEXT'] },
    COMMENTS: { heading: 'Theme & College', types: ['COMMENTS_TITLE', 'COMMENT_TEMPLATE', 'COMMENTS_PAGINATION', 'COMMENTS_FORM'] },
    QUERY_LOOP: { heading: 'Theme & College', types: ['POST_TEMPLATE', 'POST_TITLE', 'POST_EXCERPT', 'POST_DATE', 'POST_FEATURED_IMAGE', 'PAGINATION', 'NO_RESULTS'] },
    TERMS_QUERY: { heading: 'Theme & College', types: ['TERM_TEMPLATE', 'TERM_NAME', 'TERM_COUNT', 'TERM_DESCRIPTION'] },
  };
  const activeContextGroup =
    (selectedBlockType && CONTEXT_CHILD_MAP[selectedBlockType]) ||
    (parentBlockType && CONTEXT_CHILD_MAP[parentBlockType]) ||
    null;
  const contextualChildEntries = activeContextGroup
    ? activeContextGroup.types
        .map((t) => BLOCK_CATALOG.find((b) => b.type === t))
        .filter((b): b is BlockCatalogEntry => Boolean(b))
        .filter((b) => !allowedSet || allowedSet.has(b.type))
    : [];

  const filteredBlocks = BLOCK_CATALOG.filter(
    (b) =>
      !b.isChildOnly &&
      !hiddenSet.has(b.type) &&
      (!allowedSet || allowedSet.has(b.type)) &&
      (!query ||
        b.label.toLowerCase().includes(query) ||
        b.description.toLowerCase().includes(query) ||
        b.keywords.some((k) => k.toLowerCase().includes(query)))
  );

  const mostUsedBlocks = showMostUsedBlocks
    ? recentBlockTypes
        .filter((t) => !hiddenSet.has(t))
        .filter((t) => !allowedSet || allowedSet.has(t))
        .map((t) => BLOCK_CATALOG.find((b) => b.type === t))
        .filter((b): b is BlockCatalogEntry => Boolean(b))
    : [];

  const combinedPatterns: CustomPagePattern[] = filterPatternsForContext(
    [...patterns, ...STARTER_THEME_PATTERNS],
    { selectedBlockType, isTemplateMode, templateType }
  );
  const syncedPatterns = patterns.filter((p) => p.isSynced);
  const templateParts = templates.filter((t) =>
    ['HEADER', 'FOOTER', 'PARTIAL'].includes(t.templateType)
  );

  const showSyncedTab = syncedPatterns.length > 0 || activeTab === 'synced';
  const inserterTabs: { id: InserterTab; label: string; isSyncedIcon?: boolean }[] = [
    { id: 'blocks', label: 'Blocks' },
    { id: 'patterns', label: 'Patterns' },
    { id: 'media', label: 'Media' },
    ...(showSyncedTab ? [{ id: 'synced' as const, label: 'Synced', isSyncedIcon: true }] : []),
  ];

  const favPatternSet = new Set(favoritePatternIds);

  const matchingDirBlocks = BLOCK_DIRECTORY_CATALOG.filter(
    (d) =>
      !query ||
      d.name.toLowerCase().includes(query) ||
      d.description.toLowerCase().includes(query) ||
      d.category.toLowerCase().includes(query) ||
      d.keywords.some((k) => k.toLowerCase().includes(query))
  );

  const patternCategories: { id: string; label: string; count: number }[] = [
    { id: 'ALL', label: 'All patterns', count: combinedPatterns.length },
    ...(favoritePatternIds.length > 0
      ? [{ id: 'FAVORITES', label: 'Favorites', count: combinedPatterns.filter((p) => favPatternSet.has(p.id)).length }]
      : []),
    { id: 'MY_PATTERNS', label: 'My patterns', count: patterns.length },
    { id: 'STARTERS', label: 'Theme Starters', count: STARTER_THEME_PATTERNS.length },
    ...Array.from(new Set(combinedPatterns.map((p) => p.category).filter(Boolean))).map((cat) => ({
      id: cat,
      label: cat,
      count: combinedPatterns.filter((p) => p.category === cat).length,
    })),
    ...(templateParts.length > 0
      ? [{ id: 'TEMPLATE_PARTS', label: 'Template parts', count: templateParts.length }]
      : []),
  ];

  const getPatternsForCategory = (catId: string): CustomPagePattern[] => {
    if (catId === 'ALL') return combinedPatterns;
    if (catId === 'FAVORITES') return combinedPatterns.filter((p) => favPatternSet.has(p.id));
    if (catId === 'MY_PATTERNS') return patterns;
    if (catId === 'STARTERS') return STARTER_THEME_PATTERNS;
    return combinedPatterns.filter((p) => p.category === catId);
  };

  const flyoutPatterns =
    patternFlyoutCat && patternFlyoutCat !== 'TEMPLATE_PARTS'
      ? getPatternsForCategory(patternFlyoutCat)
      : [];

  const searchMatchedPatterns = query
    ? combinedPatterns.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          (p.description || '').toLowerCase().includes(query)
      )
    : [];

  const visibleMediaAssets = mediaItems.filter((m) => {
    const ct = (m.contentType || '').toLowerCase();
    const fp = (m.filePath || '').toLowerCase();
    const isVid = ct.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/.test(fp);
    const isAud = ct.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac)$/.test(fp);
    const isDoc =
      ct.includes('pdf') ||
      ct.includes('msword') ||
      ct.includes('officedocument') ||
      ct.includes('text/') ||
      ct.includes('zip') ||
      /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|zip)$/.test(fp);
    if (mediaSubTab === 'videos') return isVid;
    if (mediaSubTab === 'audio') return isAud;
    if (mediaSubTab === 'documents') return isDoc;
    if (mediaSubTab === 'images') return !isVid && !isAud && !isDoc;
    return !isVid && !isAud;
  });

  const setCustomDragPill = (e: React.DragEvent, label: string) => {
    const dragPill = document.createElement('div');
    dragPill.className =
      'px-3 py-1.5 rounded bg-[#1e1e1e] text-white text-xs font-medium shadow-xl fixed -top-96 left-0 pointer-events-none';
    dragPill.textContent = label;
    document.body.appendChild(dragPill);
    e.dataTransfer.setDragImage(dragPill, 20, 14);
    setTimeout(() => dragPill.remove(), 0);
  };

  const handleDragStartBlock = (e: React.DragEvent, entry: BlockCatalogEntry) => {
    e.dataTransfer.setData('application/x-cpe-block-type', entry.type);
    e.dataTransfer.setData('text/plain', entry.type);
    e.dataTransfer.effectAllowed = 'copy';
    setCustomDragPill(e, `+ ${entry.label}`);
  };

  const handleDragStartPattern = (e: React.DragEvent, pat: CustomPagePattern) => {
    e.dataTransfer.setData('application/x-cpe-pattern-id', pat.id);
    e.dataTransfer.effectAllowed = 'copy';
    setCustomDragPill(e, `+ Pattern: ${pat.title}`);
  };

  const handleExportPatternJson = (pat: CustomPagePattern) => {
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

  const renderPatternCard = (pat: CustomPagePattern) => {
    const isStarter = Boolean((pat as StarterPatternEntry).isThemeStarter);
    return (
      <div
        key={pat.id}
        draggable
        onDragStart={(e) => handleDragStartPattern(e, pat)}
        className="relative group rounded-[4px] border border-[#e0e0e0] hover:border-[#3858e9] p-2 bg-white transition space-y-1.5"
      >
        <button
          type="button"
          onClick={() => {
            onInsertPattern(pat);
            setPatternFlyoutCat(null);
          }}
          className="w-full text-left space-y-1.5"
        >
          <PatternMiniPreview blocks={pat.blocks} heightClass="h-24" />
        </button>
        <div className="flex items-center justify-between gap-1 px-0.5">
          {renamingPatternId === pat.id ? (
            <input
              type="text"
              autoFocus
              value={renamePatternTitle}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setRenamePatternTitle(e.target.value)}
              onBlur={async () => {
                await onRenamePattern?.(pat, renamePatternTitle);
                setRenamingPatternId(null);
              }}
              onKeyDown={async (e) => {
                if (e.key === 'Enter') {
                  await onRenamePattern?.(pat, renamePatternTitle);
                  setRenamingPatternId(null);
                }
                if (e.key === 'Escape') setRenamingPatternId(null);
              }}
              className="flex-1 px-1.5 py-0.5 text-[11px] font-medium border border-[#3858e9] rounded outline-none"
            />
          ) : (
            <span className="text-[11px] font-medium text-[#1e1e1e] truncate">{pat.title}</span>
          )}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavoritePattern(pat.id);
              }}
              title={favPatternSet.has(pat.id) ? 'Unfavorite pattern' : 'Favorite pattern'}
              className={`p-1 rounded hover:bg-rose-50 transition ${
                favPatternSet.has(pat.id) ? 'text-rose-500' : 'text-[#94a3b8] hover:text-rose-500'
              }`}
            >
              <Heart className={`w-3 h-3 ${favPatternSet.has(pat.id) ? 'fill-current' : ''}`} />
            </button>
            {pat.isSynced && (
              <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-[#f5ebff] text-[#7a00df]">
                Synced
              </span>
            )}
            {isStarter && (
              <span title="Locked theme pattern" className="text-[#757575]">
                <Lock className="w-3 h-3" />
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPatternMenuId(patternMenuId === pat.id ? null : pat.id);
              }}
              className="p-1 rounded hover:bg-[#f0f0f0] text-[#757575]"
              title="Actions"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {patternMenuId === pat.id && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-2 bottom-9 w-44 rounded-md bg-white border border-[#e0e0e0] shadow-xl py-1 text-xs text-[#1e1e1e] z-50"
          >
            <button
              type="button"
              onClick={() => {
                onInsertPattern(pat);
                setPatternMenuId(null);
                setPatternFlyoutCat(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0] font-medium"
            >
              Insert into canvas
            </button>
            {!isStarter && onEditPattern && (
              <button
                type="button"
                onClick={() => {
                  onEditPattern(pat);
                  setPatternMenuId(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0]"
              >
                Edit pattern
              </button>
            )}
            {!isStarter && onRenamePattern && (
              <button
                type="button"
                onClick={() => {
                  setRenamingPatternId(pat.id);
                  setRenamePatternTitle(pat.title);
                  setPatternMenuId(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0]"
              >
                Rename
              </button>
            )}
            {onDuplicatePattern && (
              <button
                type="button"
                onClick={() => {
                  onDuplicatePattern(pat);
                  setPatternMenuId(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0]"
              >
                {isStarter ? 'Duplicate to My patterns' : 'Duplicate'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                handleExportPatternJson(pat);
                setPatternMenuId(null);
              }}
              className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0]"
            >
              Export as JSON
            </button>
            {!isStarter && onDeletePattern && (
              <button
                type="button"
                onClick={() => {
                  onDeletePattern(pat.id);
                  setPatternMenuId(null);
                }}
                className="w-full px-3 py-1.5 text-left text-red-600 hover:bg-red-50 font-medium"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderBlockCard = (item: BlockCatalogEntry) => {
    const disallowed = Boolean(allowedSet && !allowedSet.has(item.type));
    return (
      <button
        key={item.type}
        type="button"
        disabled={disallowed}
        draggable={!disallowed}
        onDragStart={(e) => {
          if (!disallowed) handleDragStartBlock(e, item);
        }}
        onMouseEnter={() => setHoveredBlock(item)}
        onFocus={() => setHoveredBlock(item)}
        onClick={() => onAddBlock(item.type)}
        title={disallowed ? `Restricted by container's Allowed Blocks setting` : item.label}
        className={`px-1.5 py-2.5 rounded-[3px] border border-transparent flex flex-col items-center justify-center text-center gap-1.5 transition group min-h-[66px] ${
          disallowed
            ? 'opacity-35 cursor-not-allowed bg-slate-50'
            : 'bg-white hover:bg-[#f0f0f0] focus:border-[#3858e9] cursor-grab active:cursor-grabbing'
        }`}
      >
        <BlockCatalogIcon
          name={item.iconName}
          className="w-5 h-5 text-[#1e1e1e] group-hover:text-[#3858e9] transition shrink-0"
        />
        <span className="text-[11px] font-normal text-[#1e1e1e] group-hover:text-[#3858e9] leading-tight px-0.5 break-words">
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <div
      onMouseLeave={() => setHoveredBlock(null)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        if (mediaModalOpen || explorePatternsOpen || renamingPatternId) return;
        onClose();
      }}
      tabIndex={-1}
      className="absolute inset-y-0 left-0 z-40 shadow-2xl xl:static xl:inset-auto xl:z-30 xl:shadow-none flex shrink-0 h-full"
    >
      <aside className="w-[350px] max-w-[88vw] bg-white border-r border-[#e0e0e0] flex flex-col shrink-0 h-full overflow-hidden">
        {/* WordPress Clean Underline Tab Header */}
        <div className="h-11 px-3 border-b border-[#e0e0e0] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-5 h-full">
            {inserterTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onChangeTab(t.id);
                  if (t.id !== 'patterns') setPatternFlyoutCat(null);
                }}
                className={`h-full px-0.5 text-xs font-medium border-b-2 inline-flex items-center gap-1 transition ${
                  activeTab === t.id
                    ? 'border-[#3858e9] text-[#1e1e1e]'
                    : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
                }`}
              >
                {t.isSyncedIcon && <Diamond className="w-3 h-3 text-[#7a00df]" />}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            title="Close Block Inserter"
            className="p-1.5 rounded-[3px] text-[#757575] hover:text-[#1e1e1e] hover:bg-[#f0f0f0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-[#f0f0f0]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#757575] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (activeTab === 'media' && mediaSource === 'openverse' && e.key === 'Enter') {
                  handleOpenverseSearch();
                }
              }}
              placeholder="Search"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-[3px] border border-[#e0e0e0] bg-[#f0f0f0] focus:bg-white focus:border-[#3858e9] outline-none text-[#1e1e1e]"
            />
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'blocks' && (
            <div className="px-3 py-3 space-y-5">
              {allowedSet && (
                <div className="p-2 rounded border border-blue-200 bg-blue-50 text-[11px] text-blue-800 font-medium">
                  Container Allowed Blocks filter active ({allowedSet.size} allowed).
                </div>
              )}
              {!query && contextualChildEntries.length > 0 && activeContextGroup && (
                <div className="space-y-1.5 pb-2 border-b border-[#f0f0f0]">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#757575] px-1.5">
                    {activeContextGroup.heading}
                  </h4>
                  <div className="grid grid-cols-3 gap-0.5">
                    {contextualChildEntries.map(renderBlockCard)}
                  </div>
                </div>
              )}
              {!query && mostUsedBlocks.length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#757575] px-1.5">
                    Most used
                  </h4>
                  <div className="grid grid-cols-3 gap-0.5">
                    {mostUsedBlocks.map(renderBlockCard)}
                  </div>
                </div>
              )}

              {BLOCK_CATEGORIES.map((category) => {
                const items = filteredBlocks.filter((b) => b.category === category);
                if (items.length === 0) return null;

                return (
                  <div key={category} className="space-y-1.5">
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#757575] px-1.5">
                      {category}
                    </h4>
                    <div className="grid grid-cols-3 gap-0.5">
                      {items.map(renderBlockCard)}
                    </div>
                  </div>
                );
              })}

                  {filteredBlocks.length === 0 && (
                <div className="space-y-3">
                  {searchMatchedPatterns.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#757575] px-1">
                        Matching Patterns ({searchMatchedPatterns.length})
                      </h4>
                      <div className="space-y-2">{searchMatchedPatterns.slice(0, 3).map(renderPatternCard)}</div>
                    </div>
                  )}

                  {showDirectorySuggestions && matchingDirBlocks.length > 0 ? (
                    <div className="space-y-2.5">
                      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#3858e9] px-1">
                        Block Directory Results ({matchingDirBlocks.length})
                      </h4>
                      {matchingDirBlocks.map((dir) => {
                        const isInstalled = installedDirIds.includes(dir.pluginId);
                        return (
                          <div
                            key={dir.pluginId}
                            className="p-3 rounded-[4px] border border-[#dcdcde] bg-[#f9f9fb] space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-xs font-semibold text-[#1e1e1e]">{dir.name}</div>
                                <div className="text-[10px] text-[#757575]">
                                  by {dir.author} • ★ {dir.rating}
                                </div>
                              </div>
                              {isInstalled && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                  <CheckCircle2 className="w-3 h-3" /> Active
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#50575e] leading-snug">{dir.description}</p>
                            <div className="flex items-center gap-2 pt-0.5">
                              <button
                                type="button"
                                onClick={() => handleInstallAndInsertDir(dir)}
                                className="flex-1 py-1.5 px-2.5 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white text-[11px] font-medium inline-flex items-center justify-center gap-1.5"
                              >
                                <Download className="w-3 h-3" />
                                {isInstalled ? 'Insert Block' : 'Add & Install Block'}
                              </button>
                              {isInstalled && (
                                <button
                                  type="button"
                                  onClick={() => handleUninstallDir(dir.pluginId)}
                                  title="Deactivate & uninstall directory block"
                                  className="p-1.5 rounded-[3px] border border-red-200 text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 rounded border border-dashed border-[#dcdcde] bg-[#f9f9f9] text-center space-y-2">
                      <Sparkles className="w-5 h-5 text-[#757575] mx-auto" />
                      <div className="text-xs font-semibold text-[#1e1e1e]">
                        No built-in or directory block matches &ldquo;{searchQuery}&rdquo;
                      </div>
                      <p className="text-[11px] text-[#757575]">
                        Insert a <strong>Custom HTML</strong> or <strong>Shortcode</strong> block, or adjust hidden blocks in Preferences.
                      </p>
                      <a
                        href="https://developer.wordpress.org/block-editor/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-[11px] text-[#3858e9] underline hover:text-[#2c47c6]"
                      >
                        Learn how to build custom blocks
                      </a>
                      <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onAddBlock('CUSTOM_HTML')}
                          className="px-2.5 py-1 rounded bg-[#3858e9] text-white text-[11px] font-medium hover:bg-[#2c47c6]"
                        >
                          + Add Custom HTML
                        </button>
                        {['Heading', 'Image', 'Grid', 'Faculty'].map((hint) => (
                          <button
                            key={hint}
                            type="button"
                            onClick={() => setSearchQuery(hint)}
                            className="px-2 py-1 rounded bg-white border border-[#e0e0e0] text-[10px] font-medium text-[#3858e9] hover:border-[#3858e9]"
                          >
                            {hint}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}

          {activeTab === 'patterns' && (
            <div className="p-2 space-y-0.5">
              {query ? (
                searchMatchedPatterns.length === 0 ? (
                  <div className="text-center py-8 text-xs text-[#757575]">
                    No patterns match &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <div className="space-y-3 p-1">{searchMatchedPatterns.map(renderPatternCard)}</div>
                )
              ) : (
                patternCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPatternFlyoutCat((cur) => (cur === cat.id ? null : cat.id))}
                    className={`w-full px-3 py-2.5 rounded-[3px] flex items-center justify-between text-xs transition ${
                      patternFlyoutCat === cat.id
                        ? 'bg-[#edf2fe] text-[#3858e9] font-medium'
                        : 'text-[#1e1e1e] hover:bg-[#f0f0f0]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#757575]">
                      {cat.count}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {activeTab === 'synced' && (
            <div className="p-3 space-y-3">
              {syncedPatterns.filter((p) => !query || p.title.toLowerCase().includes(query)).length === 0 ? (
                <div className="p-4 rounded border border-dashed border-[#d8b4fe] bg-[#faf5ff] text-center space-y-1.5 text-xs text-[#1e1e1e]">
                  <Diamond className="w-5 h-5 text-[#7a00df] mx-auto" />
                  <div className="font-semibold">No synced patterns yet</div>
                  <p className="text-[11px] text-[#757575]">
                    Save any block as a Synced Pattern to reuse and update it across multiple pages.
                  </p>
                </div>
              ) : (
                syncedPatterns
                  .filter((p) => !query || p.title.toLowerCase().includes(query))
                  .map(renderPatternCard)
              )}
            </div>
          )}

          {activeTab === 'media' && (
            <div
              className="p-3 space-y-3 relative"
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('Files')) {
                  e.preventDefault();
                  setMediaDragOver(true);
                }
              }}
              onDragLeave={() => setMediaDragOver(false)}
              onDrop={async (e) => {
                if (!e.dataTransfer.files || e.dataTransfer.files.length === 0) return;
                e.preventDefault();
                setMediaDragOver(false);
                const file = e.dataTransfer.files[0];
                try {
                  setUploadingFile(true);
                  const item = await customPageEditorApi.uploadMediaAsset(file, file.name);
                  if (item?.filePath) {
                    setMediaItems((prev) => [item, ...prev]);
                    const ct = (item.contentType || '').toLowerCase();
                    const fp = (item.filePath || '').toLowerCase();
                    const kind: 'image' | 'video' | 'audio' | 'file' =
                      ct.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/.test(fp)
                        ? 'video'
                        : ct.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac)$/.test(fp)
                          ? 'audio'
                          : ct.includes('pdf') ||
                              ct.includes('msword') ||
                              ct.includes('officedocument') ||
                              ct.includes('text/') ||
                              ct.includes('zip') ||
                              /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|zip)$/.test(fp)
                            ? 'file'
                            : 'image';
                    onInsertMediaUrl(item.filePath, item.altText || item.fileName, kind);
                  }
                } finally {
                  setUploadingFile(false);
                }
              }}
            >
              {mediaDragOver && (
                <div className="absolute inset-0 z-20 bg-blue-50/80 border-2 border-dashed border-blue-400 flex items-center justify-center text-xs font-medium text-blue-700 pointer-events-none">
                  Drop file to upload
                </div>
              )}
              {(selectedBlockType === 'GALLERY' ||
                selectedBlockType === 'PLAYLIST' ||
                selectedBlockType === 'COVER') && (
                <div className="px-2.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[11px] text-blue-800 font-medium">
                  Selected: {selectedBlockType} — click an item to add directly
                </div>
              )}
              {/* Compact Source / Category Selector */}
              <div className="grid grid-cols-5 gap-0.5 p-1 rounded-[4px] bg-[#f0f0f0] text-[10px] font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setMediaSource('library');
                    setMediaSubTab('images');
                  }}
                  className={`py-1 rounded-[3px] inline-flex items-center justify-center gap-1 transition ${
                    mediaSource === 'library' && mediaSubTab === 'images' ? 'bg-white text-[#1e1e1e] shadow-xs' : 'text-[#757575]'
                  }`}
                >
                  <ImageIcon className="w-3 h-3" /> Images
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMediaSource('library');
                    setMediaSubTab('videos');
                  }}
                  className={`py-1 rounded-[3px] inline-flex items-center justify-center gap-1 transition ${
                    mediaSource === 'library' && mediaSubTab === 'videos' ? 'bg-white text-[#1e1e1e] shadow-xs' : 'text-[#757575]'
                  }`}
                >
                  <Film className="w-3 h-3" /> Video
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMediaSource('library');
                    setMediaSubTab('audio');
                  }}
                  className={`py-1 rounded-[3px] inline-flex items-center justify-center gap-1 transition ${
                    mediaSource === 'library' && mediaSubTab === 'audio' ? 'bg-white text-[#1e1e1e] shadow-xs' : 'text-[#757575]'
                  }`}
                >
                  <Volume2 className="w-3 h-3" /> Audio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMediaSource('library');
                    setMediaSubTab('documents');
                  }}
                  className={`py-1 rounded-[3px] inline-flex items-center justify-center gap-1 transition ${
                    mediaSource === 'library' && mediaSubTab === 'documents' ? 'bg-white text-[#1e1e1e] shadow-xs' : 'text-[#757575]'
                  }`}
                >
                  <FileText className="w-3 h-3" /> Docs
                </button>
                <button
                  type="button"
                  onClick={() => setMediaSource('openverse')}
                  className={`py-1 rounded-[3px] inline-flex items-center justify-center gap-1 transition ${
                    mediaSource === 'openverse' ? 'bg-white text-[#1e1e1e] shadow-xs' : 'text-[#757575]'
                  }`}
                >
                  <Globe className="w-3 h-3" /> Stock
                </button>
              </div>

              {mediaSource !== 'openverse' ? (
                <>
                  {/* Compact Single-Line Upload / URL Bar */}
                  <div className="flex items-center justify-between gap-2">
                    <input
                      ref={fileUploadRef}
                      type="file"
                      accept={
                        mediaSubTab === 'videos'
                          ? 'video/*'
                          : mediaSubTab === 'audio'
                            ? 'audio/*'
                            : mediaSubTab === 'documents'
                              ? '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip'
                              : 'image/*'
                      }
                      onChange={handleCompactFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingFile}
                      onClick={() => fileUploadRef.current?.click()}
                      className="flex-1 h-8 px-2.5 rounded-[3px] bg-[#f0f0f0] hover:bg-[#e5e5e5] text-[#1e1e1e] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
                    >
                      {uploadingFile ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#3858e9]" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{uploadingFile ? 'Uploading...' : 'Upload'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrlInputOpen((v) => !v)}
                      className={`h-8 px-2.5 rounded-[3px] border text-xs font-medium inline-flex items-center gap-1 transition ${
                        urlInputOpen
                          ? 'border-[#3858e9] text-[#3858e9] bg-[#f0f4ff]'
                          : 'border-[#e0e0e0] text-[#1e1e1e] hover:bg-[#f0f0f0]'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>URL</span>
                    </button>
                  </div>

                  {urlInputOpen && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!urlDraft.trim()) return;
                        const mediaKind =
                          mediaSubTab === 'videos'
                            ? 'video'
                            : mediaSubTab === 'audio'
                              ? 'audio'
                              : mediaSubTab === 'documents'
                                ? 'file'
                                : 'image';
                        onInsertMediaUrl(urlDraft.trim(), undefined, mediaKind);
                        setUrlDraft('');
                        setUrlInputOpen(false);
                      }}
                      className="flex gap-1.5"
                    >
                      <input
                        type="url"
                        required
                        value={urlDraft}
                        onChange={(e) => setUrlDraft(e.target.value)}
                        placeholder="https://..."
                        className="flex-1 px-2.5 py-1.5 text-xs rounded-[3px] border border-[#8c8f94] focus:border-[#3858e9] outline-none"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1.5 rounded-[3px] bg-[#3858e9] text-white text-xs font-medium"
                      >
                        Insert
                      </button>
                    </form>
                  )}

                  {/* Edge-to-Edge Media Grid Immediately Visible Above the Fold */}
                  {mediaLoading ? (
                    <div className="py-8 flex justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-[#3858e9]" />
                    </div>
                  ) : visibleMediaAssets.length === 0 ? (
                    <div className="text-xs text-[#757575] py-8 text-center">
                      No {mediaSubTab} found. Upload a file or open Media Library.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {visibleMediaAssets.map((m) => {
                        const mediaKind: 'image' | 'video' | 'audio' | 'file' =
                          mediaSubTab === 'videos'
                            ? 'video'
                            : mediaSubTab === 'audio'
                              ? 'audio'
                              : mediaSubTab === 'documents'
                                ? 'file'
                                : 'image';
                        return (
                          <button
                            key={m.id}
                            type="button"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('application/x-cpe-media-url', m.filePath);
                              e.dataTransfer.setData('application/x-cpe-media-alt', m.altText || m.fileName);
                              e.dataTransfer.setData('application/x-cpe-media-kind', mediaKind);
                              setCustomDragPill(e, `+ ${m.fileName}`);
                            }}
                            onClick={() =>
                              onInsertMediaUrl(m.filePath, m.altText || m.fileName, mediaKind)
                            }
                            title={`Click to insert ${m.fileName}`}
                            className="group relative rounded-[3px] border border-[#e0e0e0] overflow-hidden hover:ring-2 hover:ring-[#3858e9] bg-[#f9f9f9] text-left cursor-grab active:cursor-grabbing"
                          >
                            {mediaSubTab === 'videos' ? (
                              <div className="w-full h-24 bg-[#1e1e1e] text-white flex flex-col items-center justify-center gap-1 p-2">
                                <Film className="w-5 h-5 opacity-80" />
                                <span className="text-[10px] truncate w-full text-center">{m.fileName}</span>
                              </div>
                            ) : mediaSubTab === 'audio' ? (
                              <div className="w-full h-24 bg-[#f0f4ff] text-[#3858e9] flex flex-col items-center justify-center gap-1 p-2">
                                <Volume2 className="w-5 h-5" />
                                <span className="text-[10px] truncate w-full text-center text-[#1e1e1e]">
                                  {m.fileName}
                                </span>
                              </div>
                            ) : mediaSubTab === 'documents' ? (
                              <div className="w-full h-24 bg-slate-100 text-slate-700 flex flex-col items-center justify-center gap-1 p-2">
                                <FileText className="w-5 h-5" />
                                <span className="text-[10px] truncate w-full text-center">{m.fileName}</span>
                              </div>
                            ) : (
                              <img
                                src={m.filePath}
                                alt={m.altText || m.fileName}
                                className="w-full h-24 object-cover"
                              />
                            )}
                            <div className="px-1.5 py-1 text-[10px] text-[#50575e] truncate bg-white border-t border-[#f0f0f0]">
                              {m.fileName}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={openverseQuery}
                      onChange={(e) => setOpenverseQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleOpenverseSearch();
                      }}
                      placeholder="Topic (e.g. science, library)..."
                      className="flex-1 px-2.5 py-1.5 text-xs rounded-[3px] border border-[#8c8f94] bg-white focus:border-[#3858e9] outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleOpenverseSearch}
                      className="px-2.5 py-1.5 rounded-[3px] bg-[#3858e9] text-white text-xs font-medium hover:bg-[#2c47c6]"
                    >
                      Search
                    </button>
                  </div>
                  {openverseLoading ? (
                    <div className="py-8 flex justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-[#3858e9]" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {openverseResults.map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/x-cpe-media-url', img.url);
                            e.dataTransfer.setData('application/x-cpe-media-alt', img.title);
                            setCustomDragPill(e, '+ Openverse Image');
                          }}
                          onClick={() => handleInsertOpenverse(img)}
                          title={`${img.title} (${img.creator || 'Openverse CC'})`}
                          className="relative rounded-[3px] border border-[#e0e0e0] overflow-hidden hover:ring-2 hover:ring-[#3858e9] bg-white text-left"
                        >
                          <img src={img.thumbnail} alt={img.title} className="w-full h-24 object-cover" />
                          <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-white text-[9px] font-medium">
                            CC License
                          </div>
                          <div className="px-1.5 py-1 text-[10px] text-[#50575e] truncate border-t border-[#f0f0f0]">
                            {img.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* WordPress Clean Outline Sticky Footers */}
        {activeTab === 'patterns' && (
          <div className="p-3 border-t border-[#e0e0e0] bg-white shrink-0 space-y-1.5">
            <button
              type="button"
              onClick={() => setExplorePatternsOpen(true)}
              className="w-full py-2 px-3 rounded-[3px] border border-[#3858e9] text-[#3858e9] hover:bg-[#f0f4ff] bg-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
            >
              <Maximize2 className="w-3.5 h-3.5" /> Explore all patterns
            </button>
            <button
              type="button"
              onClick={() => setExplorePatternsOpen(true)}
              className="w-full py-2 px-3 rounded-[3px] border border-[#e0e0e0] text-[#1e1e1e] hover:bg-[#f0f0f0] bg-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
            >
              <LayoutTemplate className="w-3.5 h-3.5" /> Manage patterns
            </button>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="p-3 border-t border-[#e0e0e0] bg-white shrink-0">
            <button
              type="button"
              onClick={() => setMediaModalOpen(true)}
              className="w-full py-2 px-3 rounded-[3px] border border-[#3858e9] text-[#3858e9] hover:bg-[#f0f4ff] bg-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
            >
              <ImageIcon className="w-3.5 h-3.5" /> Open Media Library
            </button>
          </div>
        )}
      </aside>

      {/* WordPress Floating Block Preview Card */}
      {showRichPreviews && activeTab === 'blocks' && hoveredBlock && (
        <div className="hidden xl:block absolute left-full top-12 ml-2 w-[270px] rounded-[4px] bg-white border border-[#e0e0e0] shadow-2xl p-3 space-y-2.5 z-40 pointer-events-none">
          <BlockMiniPreview entry={hoveredBlock} />
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-xs text-[#1e1e1e]">
              <BlockCatalogIcon name={hoveredBlock.iconName} className="w-4 h-4 text-[#3858e9] shrink-0" />
              <span>{hoveredBlock.label}</span>
            </div>
            <p className="text-[11px] text-[#757575] leading-snug">{hoveredBlock.description}</p>
          </div>
        </div>
      )}

      {/* WordPress Slide-Out Pattern Browser Drawer */}
      {activeTab === 'patterns' && patternFlyoutCat && (
        <div className="w-[340px] max-w-[85vw] h-full bg-white border-r border-[#e0e0e0] shadow-2xl flex flex-col shrink-0 z-40">
          <div className="px-4 py-3 border-b border-[#e0e0e0] flex items-center justify-between bg-white">
            <div>
              <div className="text-xs font-semibold text-[#1e1e1e]">
                {patternFlyoutCat === 'ALL'
                  ? 'All patterns'
                  : patternFlyoutCat === 'MY_PATTERNS'
                    ? 'My patterns'
                    : patternFlyoutCat === 'STARTERS'
                      ? 'Theme Starter Patterns'
                      : patternFlyoutCat === 'TEMPLATE_PARTS'
                        ? 'Template parts'
                        : patternFlyoutCat}
              </div>
              <div className="text-[10px] text-[#757575]">Click to insert or drag onto canvas</div>
            </div>
            <button
              type="button"
              onClick={() => setPatternFlyoutCat(null)}
              className="p-1 rounded-[3px] hover:bg-[#f0f0f0] text-[#757575]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {patternFlyoutCat === 'TEMPLATE_PARTS' ? (
              templateParts.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-2.5 rounded-[4px] border border-[#e2d4f0] bg-[#faf7ff] flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onInsertTemplatePart?.(tpl);
                      setPatternFlyoutCat(null);
                    }}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="text-xs font-medium text-[#4b1280] truncate flex items-center gap-1.5">
                      <LayoutTemplate className="w-3.5 h-3.5 text-[#7a00df] shrink-0" />
                      {tpl.name}
                    </div>
                    <div className="text-[10px] text-[#7a00df]">{tpl.templateType}</div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    {onOpenTemplateEditor && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenTemplateEditor(tpl.id);
                          setPatternFlyoutCat(null);
                        }}
                        className="px-2.5 py-1 rounded-[3px] bg-white border border-[#d8b4fe] text-[11px] font-medium text-[#7a00df] hover:bg-[#f3e8ff] shrink-0"
                      >
                        Edit
                      </button>
                    )}
                    {onDuplicateTemplatePart && (
                      <button
                        type="button"
                        onClick={() => onDuplicateTemplatePart(tpl)}
                        title="Duplicate Template Part"
                        className="p-1.5 rounded-[3px] bg-white border border-[#d8b4fe] text-[#7a00df] hover:bg-[#f3e8ff] shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : flyoutPatterns.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#757575]">
                No patterns in this category yet.
              </div>
            ) : (
              flyoutPatterns.map(renderPatternCard)
            )}
          </div>
        </div>
      )}

      <PatternsExplorerModal
        open={explorePatternsOpen}
        patterns={combinedPatterns}
        favoritePatternIds={favoritePatternIds}
        onToggleFavorite={toggleFavoritePattern}
        onPatternCreated={onPatternCreated}
        onInsertPattern={(pat) => {
          onInsertPattern(pat);
          setPatternFlyoutCat(null);
        }}
        onClose={() => setExplorePatternsOpen(false)}
      />

      <MediaLibraryModal
        open={mediaModalOpen}
        onSelectMedia={onInsertMediaUrl}
        onClose={() => setMediaModalOpen(false)}
      />
    </div>
  );
};
