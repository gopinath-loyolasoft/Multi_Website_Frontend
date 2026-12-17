import React, { useEffect, useState } from 'react';
import { ButtonPseudoState, CustomPagePattern, EditorBlock, ViewportDevice } from '../../types/customPageEditor.types';
import { customPageEditorApi, buildPublicCustomPageUrl } from '../../services/customPageEditorApi';
import { useCustomPageEditorState } from '../../hooks/useCustomPageEditorState';
import { useAutoSaveDraft } from '../../hooks/useAutoSaveDraft';
import { useEditorShortcuts } from '../../hooks/useEditorShortcuts';
import { EditorTopBar } from './EditorTopBar';
import { EditorLeftSidebar, InserterTab } from './EditorLeftSidebar';
import { EditorCanvas } from './EditorCanvas';
import { EditorRightSidebar } from './EditorRightSidebar';
import { EditorPreviewProvider } from './EditorPreviewContext';
import { GlobalStylesPanel, GlobalStylesTab } from './GlobalStylesPanel';
import { QuickCommandModal } from './QuickCommandModal';
import { SavePatternModal } from './SavePatternModal';
import { EditPatternModal } from './EditPatternModal';
import { EditorPreferencesModal, EditorUiPreferences } from './EditorPreferencesModal';
import { WelcomeGuideModal } from './WelcomeGuideModal';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { SiteNavigationDrawer } from './SiteNavigationDrawer';
import { PrePublishPanel } from './PrePublishPanel';
import { PostPublishPanel } from './PostPublishPanel';
import { SaveEntitiesModal } from './SaveEntitiesModal';
import { BlockLockModal } from './BlockLockModal';
import { MediaLibraryModal } from './MediaLibraryModal';
import { StarterPageLayoutModal } from './StarterPageLayoutModal';
import { ImportDesignModal } from './ImportDesignModal';
import { findParentChain, findBlockById, createBlockId } from '../../utils/blockTree';
import { buildTrackFromMedia } from '../../utils/mediaHelpers';
import { slugifyText } from '../../utils/safeHtml';
import {
  getInstalledDirectoryPluginIds,
  setInstalledDirectoryPluginIds,
} from '../../constants/blockDirectoryCatalog';

const CUSTOM_FIELDS_PREF_KEY = 'cpe_pref_custom_fields';
const TOP_TOOLBAR_PREF_KEY = 'cpe_pref_top_toolbar_inline_v2';
const DISTRACTION_FREE_PREF_KEY = 'cpe_pref_distraction_free';
const UI_PREFS_KEY = 'cpe_pref_ui_settings';

const DEFAULT_UI_PREFS: EditorUiPreferences = {
  alwaysOpenListView: false,
  showButtonLabels: false,
  showMostUsedBlocks: false,
  includePrePublishChecklist: true,
  showBlockBreadcrumbs: true,
  useThemeStyles: true,
  distinguishGroups: false,
  showRichPreviews: true,
  showDirectorySuggestions: true,
  appearanceTheme: 'light',
  reduceMotion: false,
  highContrastFocus: false,
  hiddenBlockTypes: [],
  hiddenRightPanels: [],
};

const loadStoredUiPrefs = (): EditorUiPreferences => {
  try {
    const raw = localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return DEFAULT_UI_PREFS;
    return { ...DEFAULT_UI_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_UI_PREFS;
  }
};

interface EditorWorkspaceProps {
  pageId: string;
  mode?: 'page' | 'template';
  siteName?: string;
  onBackToList: () => void;
  onDraftCreated?: (newId: string) => void;
  onOpenPageEditor?: (pageId: string) => void;
  onOpenTemplateEditor?: (templateId: string) => void;
  onOpenLiveWebsitePreview?: (slug?: string) => void;
}

export const EditorWorkspace: React.FC<EditorWorkspaceProps> = ({
  pageId,
  mode = 'page',
  siteName,
  onBackToList,
  onDraftCreated,
  onOpenPageEditor,
  onOpenTemplateEditor,
  onOpenLiveWebsitePreview,
}) => {
  const editor = useCustomPageEditorState(pageId, mode, { onDraftCreated });

  const [uiPrefs, setUiPrefs] = useState<EditorUiPreferences>(() => loadStoredUiPrefs());
  const [buttonPreview, setButtonPreviewState] = useState<Record<string, ButtonPseudoState | undefined>>({});
  const [leftDrawerMode, setLeftDrawerMode] = useState<'closed' | 'inserter' | 'overview'>(() => {
    const prefs = loadStoredUiPrefs();
    if (prefs.alwaysOpenListView) return 'overview';
    return mode === 'page' && pageId === 'new' ? 'closed' : 'inserter';
  });
  const [inserterTab, setInserterTab] = useState<InserterTab>('blocks');
  const [canvasToolMode, setCanvasToolMode] = useState<'edit' | 'select'>('edit');
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [navDrawerRequestedSection, setNavDrawerRequestedSection] = useState<
    'root' | 'pages' | 'navigation' | 'templates' | 'patterns' | null
  >(null);
  const [showRightSidebar, setShowRightSidebar] = useState<boolean>(
    () => !(mode === 'page' && pageId === 'new')
  );
  const [showTemplatePreview, setShowTemplatePreview] = useState<boolean>(false);
  const [rightTab, setRightTab] = useState<'page' | 'block'>('page');
  const [showGlobalStyles, setShowGlobalStyles] = useState(false);
  const [globalStylesInitialTab, setGlobalStylesInitialTab] = useState<GlobalStylesTab>('theme');
  const [globalStylesInitialRevisions, setGlobalStylesInitialRevisions] = useState(false);

  const [device, setDevice] = useState<ViewportDevice>('desktop');
  const [zoomOut, setZoomOut] = useState(false);
  const [topToolbarMode, setTopToolbarMode] = useState<boolean>(
    () => localStorage.getItem(TOP_TOOLBAR_PREF_KEY) === 'true'
  );
  const [spotlightMode, setSpotlightMode] = useState(false);
  const [distractionFree, setDistractionFree] = useState<boolean>(
    () => localStorage.getItem(DISTRACTION_FREE_PREF_KEY) === 'true'
  );
  const [fullscreenMode, setFullscreenMode] = useState(true);
  const [adminMenuFolded, setAdminMenuFolded] = useState(false);
  const [codeViewMode, setCodeViewMode] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [welcomeSlide, setWelcomeSlide] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [prePublishOpen, setPrePublishOpen] = useState(false);
  const [postPublishOpen, setPostPublishOpen] = useState(false);
  const [postPublishScheduledAt, setPostPublishScheduledAt] = useState<string | null>(null);
  const [saveEntitiesOpen, setSaveEntitiesOpen] = useState(false);
  const [prevWorkspacePageId, setPrevWorkspacePageId] = useState<string>(pageId);
  const [lastOpenedPageId, setLastOpenedPageId] = useState<string | null>(() =>
    mode === 'page' && pageId !== 'new' ? pageId : null
  );
  const [customFieldsEnabled, setCustomFieldsEnabled] = useState<boolean>(
    () => localStorage.getItem(CUSTOM_FIELDS_PREF_KEY) === 'true'
  );
  const [patternTargetBlock, setPatternTargetBlock] = useState<EditorBlock | null>(null);
  const [installedDirectoryIds, setInstalledDirectoryIds] = useState<string[]>(() =>
    getInstalledDirectoryPluginIds()
  );
  const [editingPattern, setEditingPattern] = useState<CustomPagePattern | null>(null);
  const [canvasMultiSelectedIds, setCanvasMultiSelectedIds] = useState<string[]>([]);
  const [lockModalBlock, setLockModalBlock] = useState<EditorBlock | null>(null);
  const [mediaTargetBlockId, setMediaTargetBlockId] = useState<string | null>(null);
  const [importDesignOpen, setImportDesignOpen] = useState(false);
  const [starterModalOpen, setStarterModalOpen] = useState<boolean>(
    () => mode === 'page' && pageId === 'new'
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  if (pageId !== prevWorkspacePageId) {
    setPrevWorkspacePageId(pageId);
    if (mode === 'page' && pageId === 'new') {
      setLeftDrawerMode(uiPrefs.alwaysOpenListView ? 'overview' : 'closed');
      setShowRightSidebar(false);
      setShowGlobalStyles(false);
      setShowTemplatePreview(false);
      setStarterModalOpen(true);
    } else {
      setStarterModalOpen(false);
    }
  }

  if (mode === 'page' && pageId && pageId !== 'new' && pageId !== lastOpenedPageId) {
    setLastOpenedPageId(pageId);
  }

  useEffect(() => {
    if (!editor.statusMessage) return;
    const timer = window.setTimeout(() => editor.setStatusMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [editor.statusMessage, editor.setStatusMessage]);

  const handleToggleTopToolbar = () => {
    setTopToolbarMode((prev) => {
      const next = !prev;
      localStorage.setItem(TOP_TOOLBAR_PREF_KEY, next ? 'true' : 'false');
      return next;
    });
  };

  const handleToggleDistractionFree = () => {
    setDistractionFree((prev) => {
      const next = !prev;
      localStorage.setItem(DISTRACTION_FREE_PREF_KEY, next ? 'true' : 'false');
      if (next) {
        setLeftDrawerMode('closed');
        setShowRightSidebar(false);
        setShowGlobalStyles(false);
        editor.setStatusMessage('Distraction free mode on.');
      } else {
        editor.setStatusMessage('Distraction free mode off.');
      }
      return next;
    });
  };

  const handleToggleFullscreen = async () => {
    const next = !fullscreenMode;
    setFullscreenMode(next);
    try {
      if (next && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen?.();
      }
    } catch {
      // Fall back to maximized overlay class if Fullscreen API blocked
    }
    editor.setStatusMessage(next ? 'Fullscreen mode on.' : 'Fullscreen mode off.');
  };

  const handleCreateNewPage = () => {
    if (editor.isDirty && !window.confirm('Open a new blank page? Any unsaved changes will be preserved if you stay.')) {
      return;
    }
    onOpenPageEditor?.('new');
  };

  const handleInlineTitleChange = (nextTitle: string) => {
    const isAutoUntitledSlug = /^untitled-page(-\d+)?$/.test(editor.doc.slug || '');
    const canAutoSyncSlug =
      !editor.isTemplateMode &&
      editor.page?.status !== 'PUBLISHED' &&
      (!editor.doc.slug || editor.doc.slug === slugifyText(editor.doc.title) || isAutoUntitledSlug);
    editor.updateDocumentFields(
      canAutoSyncSlug
        ? { title: nextTitle, slug: slugifyText(nextTitle) }
        : { title: nextTitle }
    );
  };

  const handlePublishAction = async () => {
    if (editor.isTemplateMode) {
      setSaveEntitiesOpen(true);
      return;
    }
    const wasUnpublished = editor.page?.status !== 'PUBLISHED';
    if (uiPrefs.includePrePublishChecklist && wasUnpublished) {
      setPrePublishOpen(true);
      return;
    }
    await editor.publish();
    if (wasUnpublished) {
      setPostPublishScheduledAt(null);
      setPostPublishOpen(true);
    }
  };

  const canReturnToPage = Boolean(
    editor.isTemplateMode && lastOpenedPageId && lastOpenedPageId !== pageId && onOpenPageEditor
  );

  const handleExportSitePackage = async () => {
    try {
      const bundle = await customPageEditorApi.exportSitePackage();
      const jsonText = JSON.stringify(bundle, null, 2);
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `college-site-export-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      editor.setStatusMessage('Exported Global Styles, Templates, Patterns & Pages (.json)');
    } catch {
      editor.setError('Failed to export site package');
    }
  };

  const selectedChain = editor.selectedBlockId ? findParentChain(editor.doc.blocks, editor.selectedBlockId) : [];
  const selectedParentBlock = selectedChain.length > 1 ? selectedChain[selectedChain.length - 2] : null;
  const isSharedTemplatePart =
    editor.isTemplateMode && ['HEADER', 'FOOTER', 'PARTIAL'].includes(editor.templateType);

  const handleEditPatternById = (patternId: string) => {
    const found = editor.patterns.find((p) => p.id === patternId);
    if (found) {
      setEditingPattern(found);
    } else {
      editor.setStatusMessage('Pattern metadata could not be loaded locally; edit it in Patterns tab.');
    }
  };

  const handleInsertPattern = (
    pattern: CustomPagePattern,
    parentId?: string | null,
    index?: number
  ) => {
    editor.insertPattern(pattern, parentId, index);
    if (editor.isTemplateMode) setZoomOut(true);
  };

  const handleDeleteCurrentTemplate = async () => {
    if (!editor.isTemplateMode || !editor.templateData) return;
    if (!window.confirm(`Delete template "${editor.templateData.name}"?`)) return;
    const targetId = editor.templateData.id;
    try {
      await customPageEditorApi.deleteTemplate(targetId);
      editor.setTemplates((prev) => prev.filter((t) => t.id !== targetId));
      editor.setStatusMessage('Template deleted');
      onBackToList();
    } catch (err: any) {
      editor.setError(err?.message || 'Failed to delete template.');
    }
  };

  const handleResetCurrentTemplate = () => {
    if (!editor.isTemplateMode || !editor.templateData) return;
    if (!window.confirm('Reset this template to the last saved version?')) return;
    editor.resetTemplate();
  };

  const handleResetStyles = async () => {
    if (!window.confirm('Reset all site styles to defaults?')) return;
    try {
      const reset = await customPageEditorApi.resetGlobalStyles();
      editor.setGlobalStyles(reset);
      editor.setStatusMessage('Styles reset to defaults');
    } catch (err: any) {
      editor.setError(err?.message || 'Failed to reset styles.');
    }
  };

  const handleOpenStyleRevisions = () => {
    setDistractionFree(false);
    setGlobalStylesInitialTab('theme');
    setGlobalStylesInitialRevisions(true);
    setShowGlobalStyles(true);
  };

  const handleViewPost = () => {
    if (editor.isTemplateMode) return;
    const slug = editor.doc.slug || editor.page?.slug;
    if (!slug) return;
    window.open(buildPublicCustomPageUrl(slug), '_blank', 'noopener,noreferrer');
  };

  useAutoSaveDraft({
    enabled: !editor.loading && (!editor.isTemplateMode || Boolean(editor.templateData)),
    isDirty: editor.isDirty,
    isSaving: editor.isSaving,
    delayMs: 2500,
    onAutoSave: async () => {
      await editor.saveDraft();
    },
  });

  useEditorShortcuts({
    onSaveDraft: () => editor.saveDraft(),
    onUndo: editor.undo,
    onRedo: editor.redo,
    onToggleCommandPalette: () => setCommandOpen((v) => !v),
    onToggleZoomOut: () => setZoomOut((v) => !v),
    onToggleListView: () => {
      setDistractionFree(false);
      setLeftDrawerMode((prev) => (prev === 'overview' ? 'closed' : 'overview'));
    },
    onToggleCodeView: () => setCodeViewMode((v) => !v),
    onToggleSettingsSidebar: () => {
      setDistractionFree(false);
      setShowGlobalStyles(false);
      setShowRightSidebar((v) => !v);
    },
    onToggleDistractionFree: handleToggleDistractionFree,
    onToggleFullscreen: handleToggleFullscreen,
    onOpenShortcuts: () => setShortcutsOpen((v) => !v),
    onDuplicateSelectedBlock: editor.selectedBlockId
      ? () => editor.duplicateBlock(editor.selectedBlockId!)
      : undefined,
    onGroupSelectedBlock: editor.selectedBlockId
      ? () => editor.wrapBlockInGroup(editor.selectedBlockId!)
      : undefined,
    onMoveSelectedUp: editor.selectedBlockId
      ? () => editor.moveBlock(editor.selectedBlockId!, 'up')
      : undefined,
    onMoveSelectedDown: editor.selectedBlockId
      ? () => editor.moveBlock(editor.selectedBlockId!, 'down')
      : undefined,
    onInsertBeforeSelected: editor.selectedBlockId
      ? () => editor.insertRelativeBlock(editor.selectedBlockId!, 'PARAGRAPH', 'before')
      : undefined,
    onInsertAfterSelected: editor.selectedBlockId
      ? () => editor.insertRelativeBlock(editor.selectedBlockId!, 'PARAGRAPH', 'after')
      : undefined,
    onClearSelection: () => {
      editor.setSelectedBlockId(null);
      setCanvasMultiSelectedIds([]);
      setRightTab('page');
    },
    onDeleteSelectedBlock: editor.selectedBlockId
      ? () => editor.deleteBlock(editor.selectedBlockId!)
      : undefined,
  });

  const handleSelectBlock = (id: string | null, opts?: { shiftKey?: boolean; metaOrCtrlKey?: boolean }) => {
    if (!id) {
      editor.setSelectedBlockId(null);
      setCanvasMultiSelectedIds([]);
      return;
    }

    if (opts?.metaOrCtrlKey) {
      setCanvasMultiSelectedIds((prev) => {
        const base = prev.length > 0 ? prev : editor.selectedBlockId ? [editor.selectedBlockId] : [];
        return base.includes(id) ? base.filter((x) => x !== id) : [...base, id];
      });
      editor.setSelectedBlockId(id);
      return;
    }

    if (opts?.shiftKey && editor.selectedBlockId && editor.selectedBlockId !== id) {
      const rootIds = editor.doc.blocks.map((b) => b.id);
      const startIdx = rootIds.indexOf(editor.selectedBlockId);
      const endIdx = rootIds.indexOf(id);
      if (startIdx !== -1 && endIdx !== -1) {
        const [lo, hi] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
        setCanvasMultiSelectedIds(rootIds.slice(lo, hi + 1));
        editor.setSelectedBlockId(id);
        return;
      }
    }

    setCanvasMultiSelectedIds([]);
    editor.setSelectedBlockId(id);
    setRightTab('block');
    if (!distractionFree) {
      setShowGlobalStyles(false);
      setShowRightSidebar(true);
    }
  };

  const handlePreview = async () => {
    if (editor.isTemplateMode) {
      if (editor.isDirty) await editor.saveDraft();
      window.open(buildPublicCustomPageUrl(''), '_blank', 'noopener,noreferrer');
      return;
    }
    const tokenRes = await editor.createPreviewLink();
    if (tokenRes?.token && editor.doc.slug) {
      const url = buildPublicCustomPageUrl(editor.doc.slug, tokenRes.token);
      window.open(url, '_blank', 'noopener,noreferrer');
    } else if (tokenRes?.previewPath) {
      window.open(tokenRes.previewPath, '_blank', 'noopener,noreferrer');
    }
  };

  if (editor.loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-100 gap-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-600">Opening Custom Page Editor Workspace...</p>
      </div>
    );
  }

  const isDarkEditorChrome =
    uiPrefs.appearanceTheme === 'dark' ||
    (uiPrefs.appearanceTheme === 'system' && systemPrefersDark);

  return (
    <EditorPreviewProvider
      value={{
        buttonPreview,
        setButtonPreview: (id, state) =>
          setButtonPreviewState((prev) => ({ ...prev, [id]: state })),
        documentBlocks: editor.doc.blocks,
        featuredImageUrl: editor.doc.featuredImageUrl || '',
      }}
    >
    <div
      className={`h-screen w-screen flex flex-col bg-slate-100 overflow-hidden ${
        fullscreenMode ? 'fixed inset-0 z-50' : ''
      } ${isDarkEditorChrome ? 'cpe-editor-dark' : ''} ${uiPrefs.reduceMotion ? 'cpe-reduce-motion' : ''} ${uiPrefs.highContrastFocus ? 'cpe-focus-rings' : ''} ${uiPrefs.distinguishGroups ? 'cpe-distinguish-groups' : ''}`}
    >
      {!fullscreenMode && (
        <div className="h-11 md:h-8 bg-[#1d2327] text-slate-200 text-xs flex items-center justify-between px-3 shrink-0 z-50 border-b border-black/30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToList}
              className="font-semibold text-white hover:text-blue-300 truncate"
            >
              {siteName || 'College CMS'}
            </button>
            <button
              type="button"
              onClick={handleCreateNewPage}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 text-slate-200"
            >
              + New
            </button>
            <button
              type="button"
              onClick={handleViewPost}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 text-slate-200"
            >
              View Site
            </button>
          </div>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="px-2 py-0.5 rounded hover:bg-white/10 text-[11px] text-slate-300"
          >
            Enter Fullscreen
          </button>
        </div>
      )}

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {!fullscreenMode && (
          <nav
            aria-label="Admin Menu"
            className={`hidden md:flex flex-col justify-between bg-[#1d2327] text-slate-200 shrink-0 py-2 border-r border-black/30 transition-all duration-150 ${
              adminMenuFolded ? 'w-[36px]' : 'w-[160px]'
            }`}
          >
            <div className="flex flex-col gap-0.5 px-1.5 text-xs">
              <button
                type="button"
                onClick={onBackToList}
                title="All Pages"
                className="flex items-center gap-2 px-2 py-1.5 rounded bg-[#2271b1] text-white font-semibold truncate"
              >
                <span className="shrink-0">📄</span>
                {!adminMenuFolded && <span className="truncate">Pages</span>}
              </button>
              <button
                type="button"
                onClick={() => {
                  setNavDrawerRequestedSection('templates');
                  setNavDrawerOpen(true);
                }}
                title="Templates"
                className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/10 text-slate-200 truncate"
              >
                <span className="shrink-0">🧩</span>
                {!adminMenuFolded && <span className="truncate">Templates</span>}
              </button>
              <button
                type="button"
                onClick={() => {
                  setNavDrawerRequestedSection('patterns');
                  setNavDrawerOpen(true);
                }}
                title="Patterns"
                className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/10 text-slate-200 truncate"
              >
                <span className="shrink-0">❖</span>
                {!adminMenuFolded && <span className="truncate">Patterns</span>}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGlobalStyles(true);
                  setShowRightSidebar(true);
                }}
                title="Styles"
                className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-white/10 text-slate-200 truncate"
              >
                <span className="shrink-0">◐</span>
                {!adminMenuFolded && <span className="truncate">Styles</span>}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setAdminMenuFolded((v) => !v)}
              title={adminMenuFolded ? 'Expand Menu' : 'Collapse Menu'}
              className="mx-1.5 px-2 py-1.5 rounded hover:bg-white/10 text-[11px] text-slate-400 flex items-center gap-2"
            >
              <span>{adminMenuFolded ? '»' : '«'}</span>
              {!adminMenuFolded && <span>Collapse</span>}
            </button>
          </nav>
        )}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
      {/* Top Bar */}
      <EditorTopBar
        title={editor.doc.title}
        slug={editor.doc.slug}
        siteName={siteName}
        siteIconUrl={editor.globalStyles?.siteIdentity?.siteIconUrl}
        isTemplateMode={editor.isTemplateMode}
        templateType={editor.templateType}
        showHeaderFooter={editor.isTemplateMode ? true : showTemplatePreview && editor.doc.showHeaderFooter}
        onToggleShowHeaderFooter={() => {
          if (!editor.doc.showHeaderFooter) {
            editor.updateDocumentFields({ showHeaderFooter: true });
            setShowTemplatePreview(true);
          } else {
            setShowTemplatePreview((v) => !v);
          }
        }}
        canReturnToPage={canReturnToPage}
        onReturnToPage={() => {
          if (lastOpenedPageId && onOpenPageEditor) {
            onOpenPageEditor(lastOpenedPageId);
          }
        }}
        status={editor.isTemplateMode ? 'PUBLISHED' : editor.page?.status || 'DRAFT'}
        hasUnpublishedChanges={Boolean(editor.page?.hasUnpublishedChanges)}
        isDirty={editor.isDirty}
        isSaving={editor.isSaving}
        isPublishing={editor.isPublishing}
        lastSavedAt={editor.lastSavedAt}
        canUndo={editor.canUndo}
        canRedo={editor.canRedo}
        showLeftInserter={leftDrawerMode === 'inserter' && !distractionFree}
        showOverview={leftDrawerMode === 'overview' && !distractionFree}
        showRightSidebar={showRightSidebar && !distractionFree && !showGlobalStyles}
        showGlobalStyles={showGlobalStyles && !distractionFree}
        zoomOut={zoomOut}
        device={device}
        canvasToolMode={canvasToolMode}
        showButtonLabels={uiPrefs.showButtonLabels}
        onChangeCanvasToolMode={setCanvasToolMode}
        topToolbarMode={topToolbarMode}
        spotlightMode={spotlightMode}
        distractionFree={distractionFree}
        fullscreenMode={fullscreenMode}
        codeViewMode={codeViewMode}
        selectedBlock={editor.selectedBlock}
        parentBlock={selectedParentBlock}
        blocks={editor.doc.blocks}
        recentBlockTypes={editor.recentBlockTypes}
        hasCopiedStyle={Boolean(editor.copiedStyle)}
        hasCopiedBlock={Boolean(editor.clipboardBlock)}
        onToggleNavigationDrawer={() => setNavDrawerOpen((v) => !v)}
        onBackToList={onBackToList}
        onOpenHelpGuide={() => {
          setWelcomeSlide(2);
          setWelcomeOpen(true);
        }}
        onToggleLeftBlocks={() => {
          setDistractionFree(false);
          setLeftDrawerMode((prev) => (prev === 'inserter' ? 'closed' : 'inserter'));
        }}
        onToggleLayers={() => {
          setDistractionFree(false);
          setLeftDrawerMode((prev) => (prev === 'overview' ? 'closed' : 'overview'));
        }}
        onUndo={editor.undo}
        onRedo={editor.redo}
        onToggleZoomOut={() => setZoomOut((v) => !v)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onChangeDevice={setDevice}
        onPreview={handlePreview}
        onPreviewLiveWebsite={
          onOpenLiveWebsitePreview
            ? () => onOpenLiveWebsitePreview(editor.doc.slug || 'home')
            : undefined
        }
        onToggleGlobalStyles={() => {
          setDistractionFree(false);
          if (!showGlobalStyles) {
            setGlobalStylesInitialTab('theme');
            setGlobalStylesInitialRevisions(false);
          }
          setShowGlobalStyles((v) => !v);
        }}
        onToggleRightSidebar={() => {
          setDistractionFree(false);
          setShowGlobalStyles(false);
          setShowRightSidebar((v) => !v);
        }}
        onSaveDraft={async () => {
          await editor.saveDraft({ createRevisionSnapshot: true });
          if (isSharedTemplatePart) {
            editor.setStatusMessage(
              `Saved ${editor.templateType} Template Part — changes automatically apply across all pages using it.`
            );
          }
        }}
        onPublish={handlePublishAction}
        onSwitchToDraft={!editor.isTemplateMode ? editor.switchToDraft : undefined}
        onToggleTopToolbar={handleToggleTopToolbar}
        onToggleSpotlight={() => setSpotlightMode((v) => !v)}
        onToggleDistractionFree={handleToggleDistractionFree}
        onToggleFullscreen={handleToggleFullscreen}
        onToggleCodeView={() => setCodeViewMode((v) => !v)}
        onCopyAllBlocks={() => {
          navigator.clipboard?.writeText(JSON.stringify(editor.doc.blocks, null, 2));
          editor.setStatusMessage('Copied all page blocks JSON to clipboard');
        }}
        onExportSitePackage={handleExportSitePackage}
        onManagePatterns={() => {
          setDistractionFree(false);
          setLeftDrawerMode('inserter');
          setInserterTab('patterns');
        }}
        onOpenKeyboardShortcuts={() => setShortcutsOpen(true)}
        onOpenWelcomeGuide={() => {
          setWelcomeSlide(0);
          setWelcomeOpen(true);
        }}
        onOpenPreferences={() => setPreferencesOpen(true)}
        onOpenImportDesign={() => setImportDesignOpen(true)}
        onMoveSelectedUp={editor.selectedBlock ? () => editor.moveBlock(editor.selectedBlock!.id, 'up') : undefined}
        onMoveSelectedDown={editor.selectedBlock ? () => editor.moveBlock(editor.selectedBlock!.id, 'down') : undefined}
        onDuplicateSelected={editor.selectedBlock ? () => editor.duplicateBlock(editor.selectedBlock!.id) : undefined}
        onGroupSelected={editor.selectedBlock ? () => editor.wrapBlockInGroup(editor.selectedBlock!.id) : undefined}
        onDeleteSelected={editor.selectedBlock ? () => editor.deleteBlock(editor.selectedBlock!.id) : undefined}
        onSelectParentBlock={(pid) => handleSelectBlock(pid)}
        onTransformSelected={
          editor.selectedBlock
            ? (targetType) => editor.transformBlock(editor.selectedBlock!.id, targetType)
            : undefined
        }
        onCopyStyleSelected={
          editor.selectedBlock ? () => editor.copyStylesFromBlock(editor.selectedBlock!) : undefined
        }
        onPasteStyleSelected={
          editor.selectedBlock ? () => editor.pasteStylesToBlock(editor.selectedBlock!.id) : undefined
        }
        onToggleLockSelected={
          editor.selectedBlock
            ? () => editor.updateBlock(editor.selectedBlock!.id, { isLocked: !editor.selectedBlock!.isLocked })
            : undefined
        }
        onSaveAsPatternSelected={
          editor.selectedBlock
            ? () => {
                if (editor.selectedBlock!.type === 'TEMPLATE_PART') {
                  editor.setError(
                    'Template Parts represent site structure and cannot be saved inside a Pattern or Synced Pattern.'
                  );
                  return;
                }
                setPatternTargetBlock(editor.selectedBlock!);
              }
            : undefined
        }
        onUpdateSelectedAlign={
          editor.selectedBlock
            ? (align) => editor.updateBlockStyles(editor.selectedBlock!.id, { align })
            : undefined
        }
        onCopySelectedBlock={
          editor.selectedBlock ? () => editor.copyBlockToClipboard(editor.selectedBlock!) : undefined
        }
        onCutSelectedBlock={
          editor.selectedBlock ? () => editor.cutBlockToClipboard(editor.selectedBlock!) : undefined
        }
        onPasteAfterSelectedBlock={
          editor.selectedBlock ? () => editor.pasteBlockAfter(editor.selectedBlock!.id) : undefined
        }
        onInsertBeforeSelected={
          editor.selectedBlock
            ? () => editor.insertRelativeBlock(editor.selectedBlock!.id, 'PARAGRAPH', 'before')
            : undefined
        }
        onInsertAfterSelected={
          editor.selectedBlock
            ? () => editor.insertRelativeBlock(editor.selectedBlock!.id, 'PARAGRAPH', 'after')
            : undefined
        }
        onUngroupSelectedBlock={
          editor.selectedBlock ? () => editor.ungroupBlock(editor.selectedBlock!.id) : undefined
        }
        onSelectBlockById={(id) => handleSelectBlock(id)}
        onUpdateSelectedBlockContent={editor.updateBlockContent}
        onUpdateSelectedBlock={editor.updateBlock}
        onUpdateSelectedBlockStyles={editor.updateBlockStyles}
        onAddBlock={editor.addBlockByType}
        onInsertRelativeBlock={editor.insertRelativeBlock}
        onOpenLockModal={(blk) => setLockModalBlock(blk)}
        onOpenMediaPickerForBlock={(blkId) => setMediaTargetBlockId(blkId)}
        onBrowseAllBlocks={() => {
          setDistractionFree(false);
          setLeftDrawerMode('inserter');
          setInserterTab('blocks');
        }}
        onCreateNewPage={handleCreateNewPage}
        onOpenTemplatesHub={() => {
          setNavDrawerRequestedSection('templates');
          setNavDrawerOpen(true);
        }}
        onOpenMediaInserter={() => {
          setDistractionFree(false);
          setLeftDrawerMode('inserter');
          setInserterTab('media');
        }}
      />

      {/* Shared Template Part Site-Wide Impact Notice */}
      {isSharedTemplatePart && !distractionFree && (
        <div className="px-4 py-1.5 bg-indigo-50 text-indigo-800 border-b border-indigo-200 text-[11px] font-semibold flex items-center justify-between">
          <span>
            Editing Shared {editor.templateType} Template Part — updates apply site-wide to all custom pages using this part.
          </span>
        </div>
      )}

      {/* Error Banner */}
      {editor.error && (
        <div className="px-4 py-2 text-xs font-semibold flex items-center justify-between border-b bg-red-50 text-red-700 border-red-200">
          <span>{editor.error}</span>
          <button
            type="button"
            onClick={() => editor.setError(null)}
            className="underline text-[11px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* WordPress-Style Bottom-Left Dark Snackbar Notice */}
      {editor.statusMessage && (
        <div className="fixed bottom-16 sm:bottom-12 left-4 right-4 sm:right-auto z-50 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-2xl flex items-center justify-between sm:justify-start gap-3 max-w-[calc(100vw-2rem)]">
          <span>{editor.statusMessage}</span>
          <button
            type="button"
            onClick={() => editor.setStatusMessage(null)}
            className="text-slate-400 hover:text-white text-[11px] underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 3-Pane Studio Area */}
      <div className="relative flex-1 flex min-h-0 overflow-hidden">
        {(leftDrawerMode !== 'closed' || showRightSidebar || showGlobalStyles) && !distractionFree && (
          <div
            aria-hidden="true"
            onClick={() => {
              setLeftDrawerMode('closed');
              setShowRightSidebar(false);
              setShowGlobalStyles(false);
            }}
            className="xl:hidden absolute inset-0 z-30 bg-slate-900/40"
          />
        )}
        {leftDrawerMode !== 'closed' && !distractionFree && (
          <EditorLeftSidebar
            drawerMode={leftDrawerMode}
            activeTab={inserterTab}
            onChangeTab={setInserterTab}
            onClose={() => setLeftDrawerMode('closed')}
            onPatternCreated={(created) => {
              editor.syncPatternUpdated(created);
              editor.setStatusMessage(`Imported pattern "${created.title}"`);
            }}
            blocks={editor.doc.blocks}
            patterns={editor.patterns}
            templates={editor.templates}
            recentBlockTypes={editor.recentBlockTypes}
            showMostUsedBlocks={uiPrefs.showMostUsedBlocks}
            hiddenBlockTypes={uiPrefs.hiddenBlockTypes}
            showRichPreviews={uiPrefs.showRichPreviews}
            showDirectorySuggestions={uiPrefs.showDirectorySuggestions}
            isTemplateMode={editor.isTemplateMode}
            templateType={editor.templateType}
            allowedChildTypes={editor.selectedBlock?.allowedBlocks}
            selectedBlockType={editor.selectedBlock?.type}
            parentBlockType={
              editor.selectedBlock
                ? (() => {
                    const chain = findParentChain(editor.doc.blocks, editor.selectedBlock.id);
                    return chain.length > 1 ? chain[chain.length - 2].type : undefined;
                  })()
                : undefined
            }
            selectedBlockId={editor.selectedBlockId}
            onAddBlock={(type) => editor.addBlockByType(type)}
            onInsertDirectoryBlock={(dirEntry) => editor.insertDirectoryBlock(dirEntry)}
            onDirectoryPluginsChange={(ids) => setInstalledDirectoryIds(ids)}
            onInsertPattern={handleInsertPattern}
            onEditPattern={(pat) => setEditingPattern(pat)}
            onEditPatternById={handleEditPatternById}
            onRenamePattern={(pat, title) => editor.renamePatternItem(pat, title)}
            onDuplicatePattern={(pat) => editor.duplicateOrSavePattern(pat)}
            onDeletePattern={(pid) => editor.deletePatternItem(pid)}
            onDetachPattern={editor.detachSyncedPattern}
            onInsertTemplatePart={(tpl) => {
              editor.addBlockByType('TEMPLATE_PART', {
                initialContent: {
                  templatePartId: tpl.id,
                  title: tpl.name,
                  area: tpl.templateType.toLowerCase(),
                },
              });
              editor.setStatusMessage(`Inserted Template Part '${tpl.name}'`);
            }}
            onDuplicateTemplatePart={async (tpl) => {
              const created = await customPageEditorApi.createTemplate({
                name: `${tpl.name} (Copy)`,
                description: tpl.description || undefined,
                templateType: tpl.templateType,
                blocks: tpl.blocks,
                settings: tpl.settings,
                isDefault: false,
              });
              editor.setTemplates((prev) => [created, ...prev]);
              editor.setStatusMessage(`Duplicated template part '${created.name}'`);
            }}
            onOpenTemplateEditor={onOpenTemplateEditor}
            onInsertMediaUrl={(url, alt, mediaKind = 'image', captionOrMeta) => {
              const caption =
                typeof captionOrMeta === 'string'
                  ? captionOrMeta
                  : captionOrMeta?.fileName || '';
              const selected = editor.selectedBlock;
              // Contextual destination handling (Gallery / Playlist / Cover)
              if (selected && mediaKind === 'image' && selected.type === 'GALLERY') {
                editor.updateBlock(selected.id, {
                  children: [
                    ...(selected.children || []),
                    {
                      id: createBlockId(),
                      type: 'IMAGE',
                      content: { url, alt: alt || 'Image', caption: caption || '', captionHtml: '' },
                      styles: {},
                    },
                  ],
                });
                editor.setStatusMessage('Added image to gallery');
                return;
              }
              if (selected && (mediaKind === 'image' || mediaKind === 'video') && selected.type === 'COVER') {
                editor.updateBlockContent(selected.id, {
                  ...(mediaKind === 'image'
                    ? { backgroundImage: url, alt: alt || selected.content?.alt || '' }
                    : { backgroundVideo: url }),
                });
                editor.setStatusMessage(
                  mediaKind === 'image' ? 'Updated cover background image' : 'Updated cover background video'
                );
                return;
              }
              if (selected && mediaKind === 'audio' && selected.type === 'PLAYLIST') {
                const currentTracks = Array.isArray(selected.content?.tracks) ? selected.content.tracks : [];
                editor.updateBlockContent(selected.id, {
                  tracks: [...currentTracks, buildTrackFromMedia({ url, alt, kind: mediaKind, fileName: captionOrMeta && typeof captionOrMeta !== 'string' ? captionOrMeta.fileName : undefined, createdAt: captionOrMeta && typeof captionOrMeta !== 'string' ? captionOrMeta.createdAt : undefined })],
                });
                editor.setStatusMessage('Added track to playlist');
                return;
              }
              if (mediaKind === 'file') {
                editor.addBlockByType('FILE', {
                  initialContent: {
                    url,
                    title: alt || 'Downloadable Document',
                    fileName: (captionOrMeta && typeof captionOrMeta !== 'string' ? captionOrMeta.fileName : undefined) || alt || 'document.pdf',
                    showDownloadButton: true,
                    buttonText: 'Download',
                  },
                });
                editor.setStatusMessage('Inserted document onto canvas');
                return;
              }
              if (mediaKind === 'video') {
                editor.addBlockByType('VIDEO', {
                  initialContent: { url, caption: caption || alt || '', controls: true },
                });
                editor.setStatusMessage('Inserted video onto canvas');
              } else if (mediaKind === 'audio') {
                editor.addBlockByType('AUDIO', {
                  initialContent: { url, caption: caption || alt || '' },
                });
                editor.setStatusMessage('Inserted audio player onto canvas');
              } else {
                editor.addBlockByType('IMAGE', {
                  initialContent: { url, alt: alt || 'Uploaded media', caption: caption || '' },
                });
                editor.setStatusMessage('Inserted image onto canvas');
              }
            }}
            onSelectBlock={handleSelectBlock}
            onMoveBlock={editor.moveBlock}
            onMoveBlockTo={editor.moveBlockTo}
            onMoveMultipleBlocksTo={editor.moveMultipleBlocksTo}
            onDuplicateBlock={editor.duplicateBlock}
            onDeleteBlock={editor.deleteBlock}
            onToggleLock={(id, locked, applyToChildren) =>
              editor.toggleRecursiveLock(id, locked, Boolean(applyToChildren))
            }
            onGroupBlock={editor.wrapBlockInGroup}
            onGroupMultipleBlocks={editor.groupMultipleBlocks}
            onUngroupBlock={editor.ungroupBlock}
            onCopyBlock={editor.copyBlockToClipboard}
            onCutBlock={editor.cutBlockToClipboard}
            onInsertBefore={(id) => editor.insertRelativeBlock(id, 'PARAGRAPH', 'before')}
            onInsertAfter={(id) => editor.insertRelativeBlock(id, 'PARAGRAPH', 'after')}
            onRenameBlock={(id, metadataName) => editor.updateBlock(id, { metadataName })}
            onSaveAsPattern={(block) => setPatternTargetBlock(block)}
          />
        )}

        <EditorCanvas
          title={editor.doc.title}
          excerpt={editor.doc.excerpt}
          pageSettings={editor.doc.pageSettings}
          showPageTitle={editor.doc.pageSettings?.showPageTitle !== false}
          showCustomFieldsMeta={Boolean(editor.doc.pageSettings?.showCustomFieldsMeta)}
          showHeaderFooter={editor.isTemplateMode ? true : showTemplatePreview && editor.doc.showHeaderFooter}
          siteName={siteName}
          isTemplateMode={editor.isTemplateMode}
          topToolbarMode={topToolbarMode}
          pageCustomCss={editor.doc.customCss}
          blocks={editor.doc.blocks}
          recentBlockTypes={editor.recentBlockTypes}
          globalStyles={editor.globalStyles}
          templates={editor.templates}
          patterns={editor.patterns}
          customFields={editor.doc.customFields}
          availableCustomFieldKeys={editor.customFieldKeys}
          showCustomFieldsPanel={!editor.isTemplateMode && customFieldsEnabled}
          onChangeCustomFields={(next) => editor.updateDocumentFields({ customFields: next })}
          onOpenTemplateEditor={onOpenTemplateEditor}
          onDetachPattern={editor.detachSyncedPattern}
          onEditPattern={handleEditPatternById}
          containerWidth={editor.doc.pageSettings?.containerWidth}
          backgroundColor={editor.doc.pageSettings?.backgroundColor}
          selectedBlockId={editor.selectedBlockId}
          multiSelectedIds={canvasMultiSelectedIds}
          device={device}
          canvasToolMode={canvasToolMode}
          distractionFree={distractionFree}
          showBlockBreadcrumbs={uiPrefs.showBlockBreadcrumbs}
          useThemeStyles={uiPrefs.useThemeStyles}
          onChangeCanvasToolMode={setCanvasToolMode}
          onUpdateTitle={handleInlineTitleChange}
          onExitCodeView={() => setCodeViewMode(false)}
          zoomOut={zoomOut}
          spotlightMode={spotlightMode}
          codeViewMode={codeViewMode}
          hasCopiedStyle={Boolean(editor.copiedStyle)}
          hasCopiedBlock={Boolean(editor.clipboardBlock)}
          onSelectBlock={handleSelectBlock}
          onSetMultiSelectedIds={setCanvasMultiSelectedIds}
          onSelectAllBlocks={() => {
            const allIds = editor.doc.blocks.map((b) => b.id);
            setCanvasMultiSelectedIds(allIds);
            if (allIds.length > 0) editor.setSelectedBlockId(allIds[0]);
          }}
          onGroupMultipleBlocks={() => {
            if (canvasMultiSelectedIds.length > 1) {
              editor.groupMultipleBlocks(canvasMultiSelectedIds);
              setCanvasMultiSelectedIds([]);
            }
          }}
          onDeleteMultipleBlocks={() => {
            if (canvasMultiSelectedIds.length > 1) {
              editor.deleteMultipleBlocks(canvasMultiSelectedIds);
              setCanvasMultiSelectedIds([]);
            }
          }}
          onDuplicateMultipleBlocks={() => {
            if (canvasMultiSelectedIds.length > 1) {
              editor.duplicateMultipleBlocks(canvasMultiSelectedIds);
              setCanvasMultiSelectedIds([]);
            }
          }}
          onMoveMultipleBlocks={(dir) => {
            if (canvasMultiSelectedIds.length > 1) {
              const rootIdx = editor.doc.blocks.findIndex((b) => b.id === canvasMultiSelectedIds[0]);
              if (rootIdx !== -1) {
                const target = dir === 'up' ? Math.max(0, rootIdx - 1) : Math.min(editor.doc.blocks.length, rootIdx + 2);
                editor.moveMultipleBlocksTo(canvasMultiSelectedIds, null, target);
              }
            }
          }}
          onUpdateBlockContent={editor.updateBlockContent}
          onUpdateBlock={editor.updateBlock}
          onUpdateBlockStyles={editor.updateBlockStyles}
          installedDirectoryIds={installedDirectoryIds}
          onInstallDirectoryBlock={(pluginId) => {
            const next = setInstalledDirectoryPluginIds([...installedDirectoryIds, pluginId]);
            setInstalledDirectoryIds(next);
            editor.setStatusMessage('Reinstalled Block Directory add-on cleanly.');
          }}
          onAddBlock={editor.addBlockByType}
          onInsertPattern={handleInsertPattern}
          onInsertRelativeBlock={editor.insertRelativeBlock}
          onBackspaceEmptyBlock={editor.backspaceDeleteEmptyBlock}
          onMoveBlock={editor.moveBlock}
          onMoveBlockTo={editor.moveBlockTo}
          onTransformBlock={editor.transformBlock}
          onUngroupBlock={editor.ungroupBlock}
          onRecoverBlock={editor.recoverBlock}
          onCopyBlock={editor.copyBlockToClipboard}
          onCutBlock={editor.cutBlockToClipboard}
          onPasteBlockAfter={(targetId) => editor.pasteBlockAfter(targetId)}
          onDuplicateBlock={editor.duplicateBlock}
          onDeleteBlock={editor.deleteBlock}
          onOpenLockModal={(blk) => setLockModalBlock(blk)}
          onToggleLock={(id, locked) => editor.toggleRecursiveLock(id, locked, false)}
          onOpenMediaPickerForBlock={(blkId) => setMediaTargetBlockId(blkId)}
          onCopyStyle={editor.copyStylesFromBlock}
          onPasteStyle={editor.pasteStylesToBlock}
          onSaveAsPattern={(block) => {
            if (block.type === 'TEMPLATE_PART') {
              editor.setError('Template Parts represent site structure and cannot be saved inside a Pattern or Synced Pattern.');
              return;
            }
            setPatternTargetBlock(block);
          }}
          onUpdateBlockAlign={(blockId, align) => editor.updateBlockStyles(blockId, { align })}
          onGroupBlock={editor.wrapBlockInGroup}
          onReplaceBlockWithType={editor.replaceBlockWithType}
                      onConvertClassicToBlocks={editor.convertClassicToBlocks}
            onOpenBlockSettings={() => {
              setShowRightSidebar(true);
              setRightTab('block');
            }}

          onBrowseAllBlocks={() => {
            setDistractionFree(false);
            setLeftDrawerMode('inserter');
            setInserterTab('blocks');
          }}
          onApplyCodeJson={editor.replaceAllBlocks}
        />

        {(showRightSidebar || showGlobalStyles) && !distractionFree && (
          <EditorRightSidebar
            activeTab={showGlobalStyles ? 'styles' : rightTab}
            onChangeTab={(tab) => {
              if (tab === 'styles') {
                setShowGlobalStyles(true);
              } else {
                setShowGlobalStyles(false);
                setRightTab(tab);
              }
              setShowRightSidebar(true);
            }}
            stylesPanel={
              <GlobalStylesPanel
                globalStyles={editor.globalStyles}
                initialTab={globalStylesInitialTab}
                initialRevisionsMode={globalStylesInitialRevisions}
                onUpdated={(updated) => {
                  editor.setGlobalStyles(updated);
                  editor.setStatusMessage('Global site styles saved');
                }}
                onClose={() => setShowGlobalStyles(false)}
              />
            }
            onClose={() => {
              setShowRightSidebar(false);
              setShowGlobalStyles(false);
            }}
            hiddenPanels={uiPrefs.hiddenRightPanels}
            isTemplateMode={editor.isTemplateMode}
            templateType={editor.templateType}
            isDefaultTemplate={editor.isDefaultTemplate}
            onChangeTemplateType={editor.setTemplateType}
            onChangeDefaultTemplate={editor.setIsDefaultTemplate}
            page={editor.page}
            doc={editor.doc}
            templates={editor.templates}
            patterns={editor.patterns}
            revisions={editor.revisions}
            selectedBlock={editor.selectedBlock}
            multiSelectedIds={canvasMultiSelectedIds}
            onGroupMultiSelected={() => {
              if (canvasMultiSelectedIds.length > 1) {
                editor.groupMultipleBlocks(canvasMultiSelectedIds);
                setCanvasMultiSelectedIds([]);
              }
            }}
            onDuplicateMultiSelected={() => {
              if (canvasMultiSelectedIds.length > 1) {
                editor.duplicateMultipleBlocks(canvasMultiSelectedIds);
                setCanvasMultiSelectedIds([]);
              }
            }}
            onDeleteMultiSelected={() => {
              if (canvasMultiSelectedIds.length > 1) {
                editor.deleteMultipleBlocks(canvasMultiSelectedIds);
                setCanvasMultiSelectedIds([]);
              }
            }}
            device={device}
            globalStyles={editor.globalStyles}
            customFieldKeys={editor.customFieldKeys}
            onSelectBlock={handleSelectBlock}
            onUpdateDocument={editor.updateDocumentFields}
            onUpdateBlock={editor.updateBlock}
            onUpdateBlockContent={editor.updateBlockContent}
            onUpdateBlockStyles={editor.updateBlockStyles}
            onTransformBlock={editor.transformBlock}
            onRestoreRevision={editor.restoreRevision}
            onUpdateSiteIdentity={editor.updateSiteIdentity}
            onApplyBlockStylesGlobally={editor.applyBlockStylesGlobally}
            onOpenTemplateEditor={onOpenTemplateEditor}
            onCreateAndOpenTemplate={async ({ name, templateType }) => {
              const created = await customPageEditorApi.createTemplate({
                name,
                templateType,
                blocks: [],
                isDefault: templateType === 'FRONT_PAGE',
              });
              editor.setTemplates((prev) => [created, ...prev]);
              editor.updateDocumentFields({ templateId: created.id });
              onOpenTemplateEditor?.(created.id);
            }}
            onCreateAndSelectTemplatePart={async (blockId, { name, templateType }) => {
              const created = await customPageEditorApi.createTemplate({
                name,
                templateType,
                blocks: [],
                isDefault: false,
              });
              editor.setTemplates((prev) => [created, ...prev]);
              editor.updateBlockContent(blockId, {
                templatePartId: created.id,
                title: created.name,
                area: created.templateType.toLowerCase(),
              });
              editor.setStatusMessage(`Created Template Part '${created.name}'`);
            }}
            onDetachPattern={editor.detachSyncedPattern}
            onEditPattern={handleEditPatternById}
            onPublishWithSchedule={(scheduledAt) => editor.publish(scheduledAt)}
            onSwitchToDraft={editor.switchToDraft}
            onMoveToTrash={async () => {
              if (!editor.page?.id) return;
              await customPageEditorApi.moveToTrash(editor.page.id);
              onBackToList();
            }}
          />
        )}
      </div>

      {/* Command Palette & Save Pattern Modals */}
      <QuickCommandModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        templates={editor.templates}
        selectedBlock={editor.selectedBlock}
        isTemplateMode={editor.isTemplateMode}
        assignedTemplateId={editor.doc.templateId}
        canReturnToPage={canReturnToPage}
        isPublished={!editor.isTemplateMode && editor.page?.status === 'PUBLISHED'}
        onInsertBlock={(type) => editor.addBlockByType(type)}
        onToggleListView={() => {
          setDistractionFree(false);
          setLeftDrawerMode((prev) => (prev === 'overview' ? 'closed' : 'overview'));
        }}
        onToggleSettingsSidebar={() => {
          setDistractionFree(false);
          setShowGlobalStyles(false);
          setShowRightSidebar((v) => !v);
        }}
        onToggleZoomOut={() => setZoomOut((v) => !v)}
        onToggleGlobalStyles={() => {
          setDistractionFree(false);
          if (!showGlobalStyles) {
            setGlobalStylesInitialTab('theme');
            setGlobalStylesInitialRevisions(false);
          }
          setShowGlobalStyles((v) => !v);
        }}
        onToggleTopToolbar={handleToggleTopToolbar}
        onToggleSpotlight={() => setSpotlightMode((v) => !v)}
        onToggleDistractionFree={handleToggleDistractionFree}
        onToggleFullscreen={handleToggleFullscreen}
        onToggleBreadcrumbs={() => {
          const nextPrefs = { ...uiPrefs, showBlockBreadcrumbs: !uiPrefs.showBlockBreadcrumbs };
          setUiPrefs(nextPrefs);
          localStorage.setItem(UI_PREFS_KEY, JSON.stringify(nextPrefs));
        }}
        onToggleThemeStyles={() => {
          const nextPrefs = { ...uiPrefs, useThemeStyles: !uiPrefs.useThemeStyles };
          setUiPrefs(nextPrefs);
          localStorage.setItem(UI_PREFS_KEY, JSON.stringify(nextPrefs));
        }}
        onCustomizeCss={() => {
          setDistractionFree(false);
          setShowGlobalStyles(false);
          setRightTab('page');
          setShowRightSidebar(true);
        }}
        onLearnAboutStyles={() => {
          setWelcomeSlide(2);
          setWelcomeOpen(true);
        }}
        onViewTemplates={() => {
          setNavDrawerRequestedSection('templates');
          setNavDrawerOpen(true);
        }}
        onViewTemplateParts={() => {
          setNavDrawerRequestedSection('patterns');
          setNavDrawerOpen(true);
        }}
        onToggleCodeView={() => setCodeViewMode((v) => !v)}
        onPreview={handlePreview}
        onSaveDraft={() => editor.saveDraft()}
        onPublish={handlePublishAction}
        onSwitchToDraft={!editor.isTemplateMode ? editor.switchToDraft : undefined}
        onReturnToPage={() => {
          if (lastOpenedPageId && onOpenPageEditor) {
            onOpenPageEditor(lastOpenedPageId);
          }
        }}
        onCreateNewPage={handleCreateNewPage}
        onManagePatterns={() => {
          setDistractionFree(false);
          setLeftDrawerMode('inserter');
          setInserterTab('patterns');
        }}
        onOpenNavigation={() => {
          setNavDrawerRequestedSection('root');
          setNavDrawerOpen(true);
        }}
        onOpenPreferences={() => setPreferencesOpen(true)}
        onExportSitePackage={handleExportSitePackage}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenWelcomeGuide={() => {
          setWelcomeSlide(0);
          setWelcomeOpen(true);
        }}
        onOpenPage={onOpenPageEditor}
        onOpenTemplate={onOpenTemplateEditor}
        onDuplicateSelected={editor.selectedBlock ? () => editor.duplicateBlock(editor.selectedBlock!.id) : undefined}
        onGroupSelected={editor.selectedBlock ? () => editor.wrapBlockInGroup(editor.selectedBlock!.id) : undefined}
        onMoveSelectedUp={editor.selectedBlock ? () => editor.moveBlock(editor.selectedBlock!.id, 'up') : undefined}
        onMoveSelectedDown={editor.selectedBlock ? () => editor.moveBlock(editor.selectedBlock!.id, 'down') : undefined}
        onToggleLockSelected={
          editor.selectedBlock
            ? () => editor.updateBlock(editor.selectedBlock!.id, { isLocked: !editor.selectedBlock!.isLocked })
            : undefined
        }
        onDeleteSelected={editor.selectedBlock ? () => editor.deleteBlock(editor.selectedBlock!.id) : undefined}
        patterns={editor.patterns}
        onDeleteTemplate={editor.isTemplateMode ? handleDeleteCurrentTemplate : undefined}
        onResetTemplate={editor.isTemplateMode ? handleResetCurrentTemplate : undefined}
        onOpenStyleRevisions={handleOpenStyleRevisions}
        onResetStyles={handleResetStyles}
        onRenamePattern={(pat) => {
          const next = window.prompt('Pattern name', pat.title);
          if (next && next.trim() && next.trim() !== pat.title) {
            editor.renamePatternItem(pat, next.trim());
          }
        }}
        onDuplicatePattern={(pat) => {
          editor.duplicateOrSavePattern(pat);
        }}
        onViewPost={!editor.isTemplateMode ? handleViewPost : undefined}
        onGoToPagesDashboard={() => {
          if (editor.isDirty && !window.confirm('You have unsaved changes. Leave editor?')) return;
          onBackToList();
        }}
        onGoToTemplates={() => {
          setNavDrawerRequestedSection('templates');
          setNavDrawerOpen(true);
        }}
        onGoToPatterns={() => {
          setNavDrawerRequestedSection('patterns');
          setNavDrawerOpen(true);
        }}
        onGoToNavigation={() => {
          setNavDrawerRequestedSection('navigation');
          setNavDrawerOpen(true);
        }}
        onGoToStyles={() => {
          setDistractionFree(false);
          setGlobalStylesInitialTab('theme');
          setGlobalStylesInitialRevisions(false);
          setShowGlobalStyles(true);
        }}
      />

      <PrePublishPanel
        open={prePublishOpen}
        title={editor.doc.title}
        slug={editor.doc.slug}
        excerpt={editor.doc.excerpt || ''}
        status={editor.page?.status || 'DRAFT'}
        visibility={editor.doc.pageSettings?.visibility || 'PUBLIC'}
        onUpdateVisibility={(v) => editor.updateDocumentFields({ pageSettings: { ...(editor.doc.pageSettings || {}), visibility: v as any } })}
        isPublishing={editor.isPublishing}
        alwaysShowPrePublish={uiPrefs.includePrePublishChecklist}
        onToggleAlwaysShow={(enabled) => {
          const nextPrefs = { ...uiPrefs, includePrePublishChecklist: enabled };
          setUiPrefs(nextPrefs);
          localStorage.setItem(UI_PREFS_KEY, JSON.stringify(nextPrefs));
        }}
        onUpdateExcerpt={(excerpt) => editor.updateDocumentFields({ excerpt })}
        onConfirmPublish={async (scheduledAt, revisionNote) => {
          await editor.publish(scheduledAt, revisionNote);
          setPostPublishScheduledAt(scheduledAt);
          setPostPublishOpen(true);
        }}
        onClose={() => setPrePublishOpen(false)}
      />

      <PostPublishPanel
        open={postPublishOpen}
        title={editor.doc.title}
        slug={editor.doc.slug}
        scheduledAt={postPublishScheduledAt}
        includePrePublishChecklist={uiPrefs.includePrePublishChecklist}
        onToggleIncludePrePublish={(enabled) => {
          const nextPrefs = { ...uiPrefs, includePrePublishChecklist: enabled };
          setUiPrefs(nextPrefs);
          localStorage.setItem(UI_PREFS_KEY, JSON.stringify(nextPrefs));
        }}
        onCreateNewPage={handleCreateNewPage}
        onClose={() => setPostPublishOpen(false)}
      />

      <SaveEntitiesModal
        open={saveEntitiesOpen}
        entityName={editor.doc.title}
        templateType={editor.templateType}
        isSaving={editor.isSaving}
        onConfirmSave={async () => {
          await editor.publish();
          if (isSharedTemplatePart) {
            editor.setStatusMessage(
              `Saved ${editor.templateType} Template Part — changes automatically apply across all pages using it.`
            );
          }
        }}
        onClose={() => setSaveEntitiesOpen(false)}
      />

      <WelcomeGuideModal
        open={welcomeOpen}
        initialSlide={welcomeSlide}
        onClose={() => setWelcomeOpen(false)}
      />
      <StarterPageLayoutModal
        open={starterModalOpen}
        onCreated={(createdPageId) => {
          setStarterModalOpen(false);
          onDraftCreated?.(createdPageId);
        }}
        onCancel={() => {
          setStarterModalOpen(false);
          onBackToList();
        }}
      />
      <KeyboardShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <SiteNavigationDrawer
        open={navDrawerOpen}
        siteName={siteName}
        siteIconUrl={editor.globalStyles?.siteIdentity?.siteIconUrl}
        currentId={pageId}
        isTemplateMode={editor.isTemplateMode}
        requestedSection={navDrawerRequestedSection}
        templates={editor.templates}
        patterns={editor.patterns}
        onClose={() => {
          setNavDrawerOpen(false);
          setNavDrawerRequestedSection(null);
        }}
        onBackToList={() => {
          if (editor.isDirty && !window.confirm('You have unsaved changes. Leave editor?')) return;
          onBackToList();
        }}
        onOpenPage={onOpenPageEditor}
        onOpenTemplate={onOpenTemplateEditor}
        onOpenCommandPalette={() => {
          setNavDrawerOpen(false);
          setCommandOpen(true);
        }}
        onOpenGlobalStyles={(tab = 'theme') => {
          setDistractionFree(false);
          setGlobalStylesInitialTab(tab);
          setGlobalStylesInitialRevisions(false);
          setShowGlobalStyles(true);
        }}
        onOpenPatternsTab={() => {
          setDistractionFree(false);
          setLeftDrawerMode('inserter');
          setInserterTab('patterns');
        }}
        onPageCreated={onOpenPageEditor}
        onStartNewPage={handleCreateNewPage}
        onTemplateCreated={(tpl) => {
          editor.setTemplates((prev) => [tpl, ...prev]);
          onOpenTemplateEditor?.(tpl.id);
        }}
        onTemplateUpdated={(tpl) => {
          editor.setTemplates((prev) => prev.map((t) => (t.id === tpl.id ? tpl : t)));
          editor.setStatusMessage(`Saved changes to '${tpl.name}'`);
        }}
        onPatternCreated={(created) => {
          editor.syncPatternUpdated(created);
          editor.setStatusMessage(`Imported pattern "${created.title}"`);
        }}
        onPatternDeleted={(pid) => {
          editor.deletePatternItem(pid);
        }}
        onRenamePattern={(pat, title) => editor.renamePatternItem(pat, title)}
        onDuplicatePattern={(pat) => editor.duplicateOrSavePattern(pat)}
        onEditPattern={(pat) => setEditingPattern(pat)}
        onDeletePattern={(pid) => editor.deletePatternItem(pid)}
      />

      <SavePatternModal
        open={Boolean(patternTargetBlock)}
        defaultTitle={patternTargetBlock?.label || patternTargetBlock?.type || 'Reusable Pattern'}
        onClose={() => setPatternTargetBlock(null)}
        onConfirm={async (payload) => {
          if (patternTargetBlock) {
            await editor.createPatternFromBlock(patternTargetBlock, payload);
          }
        }}
      />

      {editingPattern && (
        <EditPatternModal
          pattern={editingPattern}
          onClose={() => setEditingPattern(null)}
          onSaved={async () => {
            const refreshed = await customPageEditorApi.getPatterns();
            const updatedPat = refreshed.find((p) => p.id === editingPattern.id);
            if (updatedPat) {
              editor.syncPatternUpdated(updatedPat);
            }
          }}
        />
      )}

      <EditorPreferencesModal
        open={preferencesOpen}
        customFieldsEnabled={customFieldsEnabled}
        distractionFree={distractionFree}
        spotlightMode={spotlightMode}
        topToolbarMode={topToolbarMode}
        preferences={uiPrefs}
        isDirty={editor.isDirty}
        onClose={() => setPreferencesOpen(false)}
        onToggleDistractionFree={handleToggleDistractionFree}
        onToggleSpotlightMode={() => setSpotlightMode((v) => !v)}
        onToggleTopToolbar={handleToggleTopToolbar}
        onUpdatePreferences={(next) => {
          setUiPrefs(next);
          localStorage.setItem(UI_PREFS_KEY, JSON.stringify(next));
          if (next.alwaysOpenListView && leftDrawerMode === 'closed') {
            setLeftDrawerMode('overview');
          }
        }}
        onApplyCustomFieldsPreference={async (enabled, saveBeforeReload) => {
          if (saveBeforeReload && editor.isDirty) {
            await editor.saveDraft();
          }
          localStorage.setItem(CUSTOM_FIELDS_PREF_KEY, enabled ? 'true' : 'false');
          setCustomFieldsEnabled(enabled);
          editor.setStatusMessage(
            enabled
              ? 'Custom Fields panel enabled at bottom of canvas'
              : 'Custom Fields panel hidden'
          );
        }}
      />
      <BlockLockModal
        key={lockModalBlock?.id || 'lock-none'}
        open={Boolean(lockModalBlock)}
        block={lockModalBlock}
        onClose={() => setLockModalBlock(null)}
        onApply={(blockId, lockSettings, applyToChildren) => {
          editor.toggleRecursiveLock(
            blockId,
            Boolean(lockSettings.move || lockSettings.remove),
            applyToChildren,
            lockSettings
          );
        }}
      />

      <MediaLibraryModal
        open={Boolean(mediaTargetBlockId)}
        kindFilter={
          (() => {
            const t = findBlockById(editor.doc.blocks, mediaTargetBlockId)?.type;
            if (t === 'VIDEO') return 'video';
            if (t === 'AUDIO' || t === 'PLAYLIST') return 'audio';
            if (t === 'FILE') return 'all';
            if (t === 'MEDIA_TEXT') return 'all';
            return 'image';
          })()
        }
        multiple={(() => {
          const t = findBlockById(editor.doc.blocks, mediaTargetBlockId)?.type;
          return t === 'GALLERY' || t === 'PLAYLIST';
        })()}
        onClose={() => setMediaTargetBlockId(null)}
        onSelectMedia={(url, alt, mediaKind, meta) => {
          if (!mediaTargetBlockId) return;
          const target = findBlockById(editor.doc.blocks, mediaTargetBlockId);
          const type = target?.type;
          if (type === 'IMAGE') {
            editor.updateBlockContent(mediaTargetBlockId, { url, alt: alt || 'Image' });
          } else if (type === 'POST_FEATURED_IMAGE') {
            editor.updateBlockContent(mediaTargetBlockId, { url, alt: alt || 'Featured Image' });
          } else if (type === 'COVER') {
            editor.updateBlockContent(mediaTargetBlockId, {
              backgroundImage: url,
              alt: alt || target?.content?.alt || '',
            });
          } else if (type === 'VIDEO') {
            editor.updateBlockContent(mediaTargetBlockId, {
              url,
              caption: target?.content?.caption || meta?.fileName || '',
              controls: target?.content?.controls ?? true,
            });
          } else if (type === 'AUDIO') {
            editor.updateBlockContent(mediaTargetBlockId, {
              url,
              caption: target?.content?.caption || meta?.fileName || '',
            });
          } else if (type === 'FILE') {
            editor.updateBlockContent(mediaTargetBlockId, {
              url,
              fileName: meta?.fileName || target?.content?.fileName || '',
              title: target?.content?.title || meta?.fileName || 'Download File',
              label: target?.content?.label || meta?.fileName || 'Download File',
              showDownloadButton: target?.content?.showDownloadButton ?? true,
              buttonText: target?.content?.buttonText || 'Download',
            });
          } else if (type === 'MEDIA_TEXT') {
            editor.updateBlockContent(mediaTargetBlockId, {
              mediaUrl: url,
              mediaType: mediaKind === 'video' ? 'video' : 'image',
              mediaAlt: alt || target?.content?.mediaAlt || '',
            });
          } else if (type === 'GALLERY') {
            editor.updateBlock(mediaTargetBlockId, {
              children: [
                ...(target?.children || []),
                {
                  id: createBlockId(),
                  type: 'IMAGE',
                  content: { url, alt: alt || 'Image', caption: '', captionHtml: '' },
                  styles: {},
                },
              ],
            });
          } else if (type === 'PLAYLIST') {
            const currentTracks = Array.isArray(target?.content?.tracks) ? target.content.tracks : [];
            editor.updateBlockContent(mediaTargetBlockId, {
              tracks: [...currentTracks, buildTrackFromMedia({ url, alt, kind: mediaKind, fileName: meta?.fileName, createdAt: meta?.createdAt })],
            });
          }
          setMediaTargetBlockId(null);
        }}
        onSelectMultiple={(items) => {
          if (!mediaTargetBlockId) return;
          const target = findBlockById(editor.doc.blocks, mediaTargetBlockId);
          if (target?.type === 'GALLERY') {
            editor.updateBlock(mediaTargetBlockId, {
              children: [
                ...(target.children || []),
                ...items.map((item) => ({
                  id: createBlockId(),
                  type: 'IMAGE' as const,
                  content: { url: item.url, alt: item.alt || 'Image', caption: '', captionHtml: '' },
                  styles: {},
                })),
              ],
            });
          } else if (target?.type === 'PLAYLIST') {
            const currentTracks = Array.isArray(target.content?.tracks) ? target.content.tracks : [];
            editor.updateBlockContent(mediaTargetBlockId, {
              tracks: [
                ...currentTracks,
                ...items
                  .filter((item) => item.kind === 'audio')
                  .map((item) => buildTrackFromMedia(item)),
              ],
            });
          }
          setMediaTargetBlockId(null);
        }}
      />

      <ImportDesignModal
        open={importDesignOpen}
        existingBlockCount={editor.doc.blocks.length}
        onClose={() => setImportDesignOpen(false)}
        onApplyBlocks={(importedBlocks, applyMode, summary) => {
          const nextBlocks =
            applyMode === 'append'
              ? [...editor.doc.blocks, ...importedBlocks]
              : importedBlocks;
          editor.replaceAllBlocks(nextBlocks);
          if (importedBlocks[0]) editor.setSelectedBlockId(importedBlocks[0].id);
          editor.setStatusMessage(
            summary || `Imported ${importedBlocks.length} editable blocks onto canvas`
          );
        }}
      />
        </div>
      </div>
    </div>
    </EditorPreviewProvider>
  );
};
