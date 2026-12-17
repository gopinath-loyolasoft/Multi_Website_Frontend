import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Undo2,
  Redo2,
  ListTree,
  Maximize2,
  Search,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  Eye,
  Contrast,
  PanelRight,
  Save,
  MoreVertical,
  Code2,
  Focus,
  Sparkles,
  Copy,
  Check,
  Loader2,
  Sliders,
  PanelTop,
  Download,
  Keyboard,
  HelpCircle,
  Pencil,
  MousePointer2,
  ChevronDown,
  GraduationCap,
  Layers,
  FileDown,
  FilePlus2,
  LayoutTemplate,
  ImagePlus,
} from 'lucide-react';
import {
  CustomPageStatus,
  CustomTemplateType,
  EditorBlock,
  EditorBlockStyles,
  EditorBlockType,
  BlockAlignValue,
  ViewportDevice,
} from '../../types/customPageEditor.types';
import { BlockToolbarContent } from './BlockToolbarContent';
import { buildPublicCustomPageUrl } from '../../services/customPageEditorApi';
import { sanitizeSafeUrl } from '../../utils/safeHtml';

interface EditorTopBarProps {
  title: string;
  slug: string;
  siteName?: string;
  siteIconUrl?: string | null;
  isTemplateMode?: boolean;
  templateType?: CustomTemplateType;
  showHeaderFooter?: boolean;
  onToggleShowHeaderFooter?: () => void;
  canReturnToPage?: boolean;
  onReturnToPage?: () => void;
  status: CustomPageStatus;
  hasUnpublishedChanges: boolean;
  isDirty: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  lastSavedAt: Date | null;
  canUndo: boolean;
  canRedo: boolean;
  showLeftInserter: boolean;
  showOverview: boolean;
  showRightSidebar: boolean;
  showGlobalStyles: boolean;
  zoomOut: boolean;
  device: ViewportDevice;
  canvasToolMode?: 'edit' | 'select';
  showButtonLabels?: boolean;
  topToolbarMode: boolean;
  spotlightMode: boolean;
  distractionFree: boolean;
  fullscreenMode?: boolean;
  codeViewMode: boolean;
  selectedBlock?: EditorBlock | null;
  parentBlock?: EditorBlock | null;
  blocks?: EditorBlock[];
  recentBlockTypes?: EditorBlockType[];
  hasCopiedStyle?: boolean;
  hasCopiedBlock?: boolean;
  onToggleNavigationDrawer?: () => void;
  onBackToList?: () => void;
  onOpenHelpGuide?: () => void;
  onToggleLeftBlocks: () => void;
  onToggleLayers: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleZoomOut: () => void;
  onChangeCanvasToolMode?: (mode: 'edit' | 'select') => void;
  onOpenCommandPalette: () => void;
  onChangeDevice: (d: ViewportDevice) => void;
  onPreview: () => void;
  onPreviewLiveWebsite?: () => void;
  onToggleGlobalStyles: () => void;
  onToggleRightSidebar: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onSwitchToDraft?: () => void;
  onToggleTopToolbar: () => void;
  onToggleSpotlight: () => void;
  onToggleDistractionFree: () => void;
  onToggleFullscreen?: () => void;
  onToggleCodeView: () => void;
  onCopyAllBlocks: () => void;
  onExportSitePackage: () => void;
  onManagePatterns?: () => void;
  onOpenKeyboardShortcuts: () => void;
  onOpenWelcomeGuide: () => void;
  onOpenPreferences?: () => void;
  onMoveSelectedUp?: () => void;
  onMoveSelectedDown?: () => void;
  onDuplicateSelected?: () => void;
  onGroupSelected?: () => void;
  onDeleteSelected?: () => void;
  onSelectParentBlock?: (id: string) => void;
  onTransformSelected?: (targetType: EditorBlockType) => void;
  onCopyStyleSelected?: () => void;
  onPasteStyleSelected?: () => void;
  onToggleLockSelected?: () => void;
  onSaveAsPatternSelected?: () => void;
  onUpdateSelectedAlign?: (align: BlockAlignValue) => void;
  onCopySelectedBlock?: () => void;
  onCutSelectedBlock?: () => void;
  onPasteAfterSelectedBlock?: () => void;
  onInsertBeforeSelected?: () => void;
  onInsertAfterSelected?: () => void;
  onUngroupSelectedBlock?: () => void;
  onSelectBlockById?: (id: string) => void;
  onUpdateSelectedBlockContent?: (id: string, partial: Record<string, any>) => void;
  onUpdateSelectedBlock?: (id: string, partial: Partial<EditorBlock>) => void;
  onUpdateSelectedBlockStyles?: (id: string, partial: Partial<EditorBlockStyles>) => void;
  onAddBlock?: (type: EditorBlockType, options?: { parentId?: string | null; index?: number }) => void;
  onInsertRelativeBlock?: (targetId: string, type: EditorBlockType, position: 'before' | 'after') => void;
  onOpenLockModal?: (block: EditorBlock) => void;
  onOpenMediaPickerForBlock?: (blockId: string) => void;
  onBrowseAllBlocks?: () => void;
  onCreateNewPage?: () => void;
  onOpenTemplatesHub?: () => void;
  onOpenMediaInserter?: () => void;
  onOpenImportDesign?: () => void;
}

export const EditorTopBar: React.FC<EditorTopBarProps> = ({
  title,
  slug,
  siteName = 'College Site',
  siteIconUrl,
  isTemplateMode = false,
  templateType,
  showHeaderFooter = true,
  onToggleShowHeaderFooter,
  canReturnToPage = false,
  onReturnToPage,
  status,
  hasUnpublishedChanges,
  isDirty,
  isSaving,
  isPublishing,
  lastSavedAt,
  canUndo,
  canRedo,
  showLeftInserter,
  showOverview,
  showRightSidebar,
  showGlobalStyles,
  zoomOut,
  device,
  canvasToolMode = 'edit',
  showButtonLabels = false,
  topToolbarMode,
  spotlightMode,
  distractionFree,
  fullscreenMode = false,
  codeViewMode,
  selectedBlock,
  blocks = [],
  recentBlockTypes = [],
  hasCopiedStyle = false,
  hasCopiedBlock = false,
  onToggleNavigationDrawer,
  onBackToList,
  onOpenHelpGuide,
  onToggleLeftBlocks,
  onToggleLayers,
  onUndo,
  onRedo,
  onToggleZoomOut,
  onChangeCanvasToolMode,
  onOpenCommandPalette,
  onChangeDevice,
  onPreview,
  onPreviewLiveWebsite,
  onToggleGlobalStyles,
  onToggleRightSidebar,
  onSaveDraft,
  onPublish,
  onSwitchToDraft,
  onToggleTopToolbar,
  onToggleSpotlight,
  onToggleDistractionFree,
  onToggleFullscreen,
  onToggleCodeView,
  onCopyAllBlocks,
  onExportSitePackage,
  onManagePatterns,
  onOpenKeyboardShortcuts,
  onOpenWelcomeGuide,
  onOpenPreferences,
  onMoveSelectedUp,
  onMoveSelectedDown,
  onDuplicateSelected,
  onGroupSelected,
  onDeleteSelected,
  onSelectParentBlock,
  onTransformSelected,
  onCopyStyleSelected,
  onPasteStyleSelected,
  onToggleLockSelected,
  onSaveAsPatternSelected,
  onUpdateSelectedAlign,
  onCopySelectedBlock,
  onCutSelectedBlock,
  onPasteAfterSelectedBlock,
  onInsertBeforeSelected: _onInsertBeforeSelected,
  onInsertAfterSelected: _onInsertAfterSelected,
  onUngroupSelectedBlock,
  onSelectBlockById,
  onUpdateSelectedBlockContent,
  onUpdateSelectedBlock,
  onUpdateSelectedBlockStyles,
  onAddBlock,
  onInsertRelativeBlock,
  onOpenLockModal,
  onOpenMediaPickerForBlock,
  onBrowseAllBlocks,
  onCreateNewPage,
  onOpenTemplatesHub,
  onOpenMediaInserter,
  onOpenImportDesign,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [previewMenuOpen, setPreviewMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [publishMenuOpen, setPublishMenuOpen] = useState(false);

  const safeIconUrl = siteIconUrl ? sanitizeSafeUrl(siteIconUrl) : '';

  const renderOptionsDropdown = () => (
    <div className="relative">
      <button
        type="button"
        onClick={() => setMoreOpen((v) => !v)}
        title="Options"
        aria-label="Options"
        className={`h-8 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] flex items-center justify-center gap-1 ${
          showButtonLabels ? 'px-2 text-xs font-medium' : 'w-8'
        }`}
      >
        {showButtonLabels ? <span>Options</span> : <MoreVertical className="w-4 h-4" />}
      </button>
      {moreOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMoreOpen(false)} />
          <div className="absolute right-0 mt-1.5 w-72 bg-white rounded-md border border-[#e0e0e0] shadow-xl py-1.5 z-50 text-xs">
            <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#757575]">View</div>
            <button
              type="button"
              onClick={() => {
                onToggleTopToolbar();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
            >
              <span className="flex items-center gap-2">
                <PanelTop className="w-3.5 h-3.5" /> Top Toolbar
              </span>
              {topToolbarMode && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleSpotlight();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
            >
              <span className="flex items-center gap-2">
                <Focus className="w-3.5 h-3.5" /> Spotlight Mode
              </span>
              {spotlightMode && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleDistractionFree();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" /> Distraction free
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="text-[10px] font-mono text-[#757575]">Ctrl+Shift+\</kbd>
                {distractionFree && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
              </span>
            </button>
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={() => {
                  onToggleFullscreen();
                  setMoreOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
              >
                <span className="flex items-center gap-2">
                  <Maximize2 className="w-3.5 h-3.5" /> Fullscreen mode
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="text-[10px] font-mono text-[#757575]">Ctrl+Shift+Alt+F</kbd>
                  {fullscreenMode && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
                </span>
              </button>
            )}

            <div className="my-1 border-t border-[#e0e0e0]" />
            <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#757575]">Editor</div>
            <button
              type="button"
              onClick={() => {
                onToggleCodeView();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
            >
              <span className="flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5" /> {codeViewMode ? 'Visual editor' : 'Code editor'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="text-[10px] font-mono text-[#757575]">Ctrl+Shift+Alt+M</kbd>
                {codeViewMode && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
              </span>
            </button>

            <div className="my-1 border-t border-[#e0e0e0]" />
            <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#757575]">Plugins</div>
            <button
              type="button"
              onClick={() => {
                if (!showRightSidebar) onToggleRightSidebar();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
            >
              <span className="flex items-center gap-2">
                <PanelRight className="w-3.5 h-3.5" /> Settings Sidebar
              </span>
              {showRightSidebar && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!showGlobalStyles) onToggleGlobalStyles();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
            >
              <span className="flex items-center gap-2">
                <Contrast className="w-3.5 h-3.5" /> Styles
              </span>
              {showGlobalStyles && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
            </button>

            <div className="my-1 border-t border-[#e0e0e0]" />
            <div className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#757575]">Tools</div>
            {onManagePatterns && (
              <button
                type="button"
                onClick={() => {
                  onManagePatterns();
                  setMoreOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
              >
                <Layers className="w-3.5 h-3.5" /> Manage patterns
              </button>
            )}
            {onOpenImportDesign && (
              <button
                type="button"
                onClick={() => {
                  onOpenImportDesign();
                  setMoreOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#3858e9]" /> Import Design (Screenshot / HTML)
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onExportSitePackage();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
            >
              <Download className="w-3.5 h-3.5 text-[#3858e9]" /> Export templates &amp; styles
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenKeyboardShortcuts();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
            >
              <span className="flex items-center gap-2">
                <Keyboard className="w-3.5 h-3.5" /> Keyboard shortcuts
              </span>
              <kbd className="text-[10px] font-mono text-[#757575]">Shift+Alt+H</kbd>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenWelcomeGuide();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Welcome Guide
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenHelpGuide) onOpenHelpGuide();
                else onOpenWelcomeGuide();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#3858e9]" /> Help &amp; Editor Guide
            </button>
            <button
              type="button"
              onClick={() => {
                onCopyAllBlocks();
                setMoreOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
            >
              <Copy className="w-3.5 h-3.5" /> Copy all blocks
            </button>
            {status === 'PUBLISHED' && !isTemplateMode && onSwitchToDraft && (
              <button
                type="button"
                onClick={() => {
                  onSwitchToDraft();
                  setMoreOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-amber-50 flex items-center gap-2 text-amber-800 font-medium"
              >
                <FileDown className="w-3.5 h-3.5" /> Switch to draft
              </button>
            )}
            {onOpenPreferences && (
              <>
                <div className="my-1 border-t border-[#e0e0e0]" />
                <button
                  type="button"
                  onClick={() => {
                    onOpenPreferences();
                    setMoreOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 font-semibold text-[#1e1e1e]"
                >
                  <Sliders className="w-3.5 h-3.5 text-[#3858e9]" /> Preferences
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );

  // WordPress Distraction-Free Top Reveal Header (hidden idle, appears on top-edge hover/focus)
  if (distractionFree) {
    return (
      <div className="fixed top-0 inset-x-0 z-50 h-3 hover:h-16 focus-within:h-16 group transition-all duration-150">
        <div className="h-16 bg-white/95 backdrop-blur-xs border-b border-[#e0e0e0] px-4 flex items-center justify-between shadow-sm opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity">
          <div className="flex items-center gap-1.5">
            {onChangeCanvasToolMode && (
              <button
                type="button"
                onClick={() => onChangeCanvasToolMode(canvasToolMode === 'edit' ? 'select' : 'edit')}
                title="Switch Edit/Select tool"
                className="h-8 w-8 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] flex items-center justify-center"
              >
                {canvasToolMode === 'select' ? <MousePointer2 className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo"
              className="h-8 w-8 rounded-[3px] hover:bg-[#f0f0f0] disabled:opacity-35 text-[#1e1e1e] flex items-center justify-center"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo"
              className="h-8 w-8 rounded-[3px] hover:bg-[#f0f0f0] disabled:opacity-35 text-[#1e1e1e] flex items-center justify-center"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <span className="text-xs font-medium text-[#757575] truncate max-w-sm">
            {title || 'Untitled Page'} — Distraction Free (Ctrl+Shift+\ to exit)
          </span>

          <div className="flex items-center gap-1.5">
            {!isTemplateMode && status !== 'PUBLISHED' && (
              <button
                type="button"
                onClick={onSaveDraft}
                disabled={isSaving}
                className="h-8 px-2.5 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] flex items-center gap-1.5 text-xs font-medium"
              >
                {isSaving ? 'Saving...' : isDirty ? 'Save draft' : 'Saved'}
              </button>
            )}
            <button
              type="button"
              onClick={onPublish}
              disabled={isPublishing || (status === 'PUBLISHED' && !hasUnpublishedChanges && !isDirty && !isTemplateMode)}
              className="h-8 px-3.5 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] disabled:opacity-55 text-white text-xs font-medium"
            >
              {isTemplateMode || status === 'PUBLISHED' ? 'Save' : 'Publish'}
            </button>
            {renderOptionsDropdown()}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col shrink-0 z-40">
      <header
        data-cpe-toolbar="true"
        tabIndex={-1}
        className="h-16 bg-white border-b border-[#e0e0e0] pr-1 sm:pr-3 flex items-center justify-between gap-1 sm:gap-2 shrink-0 select-none outline-none"
      >
        {/* Left Cluster: WP Obsidian Site Icon, Optional Return-to-Page, + Inserter, Tools, Undo/Redo, Document Overview, Zoom Out */}
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={onToggleNavigationDrawer}
            title={`${siteName} — Open Site Navigation Hub`}
            className="h-16 w-12 sm:w-16 bg-[#1e1e1e] hover:bg-[#2c2c2c] text-white flex items-center justify-center shrink-0 transition mr-1 sm:mr-1.5"
          >
            {safeIconUrl && safeIconUrl !== '#' ? (
              <img
                src={safeIconUrl}
                alt={siteName}
                className="w-7 h-7 rounded-sm object-cover border border-white/15"
              />
            ) : (
              <GraduationCap className="w-6 h-6 text-white" />
            )}
          </button>

          {!isTemplateMode && onBackToList && (
            <button
              type="button"
              onClick={onBackToList}
              title="Exit editor"
              aria-label="Exit editor"
              className="h-8 w-8 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] flex items-center justify-center shrink-0 mr-1"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          {isTemplateMode && canReturnToPage && onReturnToPage && (
            <button
              type="button"
              onClick={onReturnToPage}
              className="h-8 px-2.5 rounded-[3px] border border-[#e0e0e0] hover:bg-[#f0f0f0] text-[#1e1e1e] text-xs font-medium inline-flex items-center gap-1 mr-1 shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to page
            </button>
          )}

          <button
            type="button"
            onClick={onToggleLeftBlocks}
            title="Toggle Block Inserter (+)"
            aria-label="Toggle Block Inserter"
            className={`h-8 w-8 rounded-[3px] flex items-center justify-center transition ${
              showLeftInserter
                ? 'bg-[#1e1e1e] text-white'
                : 'bg-[#3858e9] hover:bg-[#2c47c6] text-white'
            }`}
          >
            <Plus className={`w-4 h-4 transition-transform ${showLeftInserter ? 'rotate-45' : ''}`} />
          </button>

          {onChangeCanvasToolMode && (
            <div className="hidden sm:block relative">
              <button
                type="button"
                onClick={() => setToolsMenuOpen((v) => !v)}
                title={
                  canvasToolMode === 'select'
                    ? 'Select tool (Esc) — Click to switch to Edit tool'
                    : 'Edit tool — Click or press Esc for Select tool'
                }
                className={`h-8 rounded-[3px] flex items-center justify-center gap-1 transition ${
                  showButtonLabels ? 'px-2 text-xs font-medium' : 'px-1.5'
                } ${
                  canvasToolMode === 'select'
                    ? 'bg-[#f0f0f0] text-[#3858e9] border border-[#d0d7f7]'
                    : 'hover:bg-[#f0f0f0] text-[#1e1e1e]'
                }`}
              >
                {showButtonLabels ? (
                  <span>{canvasToolMode === 'select' ? 'Select' : 'Edit'}</span>
                ) : canvasToolMode === 'select' ? (
                  <MousePointer2 className="w-4 h-4" />
                ) : (
                  <Pencil className="w-4 h-4" />
                )}
              </button>
              {toolsMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setToolsMenuOpen(false)} />
                  <div className="absolute left-0 mt-1.5 w-44 bg-white rounded-md border border-[#e0e0e0] shadow-xl py-1 z-50 text-xs">
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#757575]">
                      Tools
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeCanvasToolMode('edit');
                        setToolsMenuOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
                    >
                      <span className="flex items-center gap-2">
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </span>
                      {canvasToolMode === 'edit' && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeCanvasToolMode('select');
                        setToolsMenuOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
                    >
                      <span className="flex items-center gap-2">
                        <MousePointer2 className="w-3.5 h-3.5" /> Select
                      </span>
                      {canvasToolMode === 'select' && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className={`h-8 rounded-[3px] hover:bg-[#f0f0f0] disabled:opacity-35 text-[#1e1e1e] flex items-center justify-center gap-1 ${
              showButtonLabels ? 'px-2 text-xs font-medium' : 'w-8'
            }`}
          >
            {showButtonLabels ? <span>Undo</span> : <Undo2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            className={`h-8 rounded-[3px] hover:bg-[#f0f0f0] disabled:opacity-35 text-[#1e1e1e] flex items-center justify-center gap-1 ${
              showButtonLabels ? 'px-2 text-xs font-medium' : 'w-8'
            }`}
          >
            {showButtonLabels ? <span>Redo</span> : <Redo2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleLayers}
            title="Document Overview / List View (Alt+Shift+O)"
            aria-label="Document Overview"
            className={`hidden sm:flex h-8 rounded-[3px] items-center justify-center gap-1 transition ${
              showButtonLabels ? 'px-2 text-xs font-medium' : 'w-8'
            } ${
              showOverview
                ? 'bg-[#1e1e1e] text-white'
                : 'hover:bg-[#f0f0f0] text-[#1e1e1e]'
            }`}
          >
            {showButtonLabels ? <span>List View</span> : <ListTree className="w-4 h-4" />}
          </button>

          {(onCreateNewPage || onOpenTemplatesHub || onOpenMediaInserter || onManagePatterns) && (
            <div className="hidden sm:block relative">
              <button
                type="button"
                onClick={() => setNewMenuOpen((v) => !v)}
                title="Create New Page, Template, Media, or Pattern (+ New)"
                className="h-8 px-2 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] flex items-center gap-1 text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5 text-[#3858e9]" />
                <span className={showButtonLabels ? 'inline' : 'hidden lg:inline'}>New</span>
                <ChevronDown className="w-3 h-3 text-[#757575]" />
              </button>
              {newMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNewMenuOpen(false)} />
                  <div className="absolute left-0 mt-1.5 w-48 bg-white rounded-md border border-[#e0e0e0] shadow-xl py-1 z-50 text-xs">
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#757575]">
                      + New (post-new)
                    </div>
                    {onCreateNewPage && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewMenuOpen(false);
                          onCreateNewPage();
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e] font-medium"
                      >
                        <FilePlus2 className="w-3.5 h-3.5 text-[#3858e9]" /> Page
                      </button>
                    )}
                    {onOpenMediaInserter && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewMenuOpen(false);
                          onOpenMediaInserter();
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
                      >
                        <ImagePlus className="w-3.5 h-3.5" /> Media
                      </button>
                    )}
                    {onOpenTemplatesHub && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewMenuOpen(false);
                          onOpenTemplatesHub();
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
                      >
                        <LayoutTemplate className="w-3.5 h-3.5 text-violet-600" /> Template
                      </button>
                    )}
                    {onManagePatterns && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewMenuOpen(false);
                          onManagePatterns();
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#7a00df]" /> Pattern
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {onOpenImportDesign && (
            <button
              type="button"
              onClick={onOpenImportDesign}
              title="Import Design (Screenshot, HTML, or Blueprint)"
              className="h-9 px-2.5 rounded-[3px] border border-[#dcdcde] bg-white hover:bg-blue-50 hover:border-blue-300 text-[#1e1e1e] hidden xl:inline-flex items-center gap-1.5 text-xs font-medium transition shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#3858e9]" />
              <span className={showButtonLabels ? 'inline' : 'hidden xl:inline'}>Import Design</span>
            </button>
          )}
        </div>

        {/* Center Cluster: WordPress Command Bar Pill */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Command Palette (Ctrl+K)"
          className="hidden md:flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 h-9 rounded-[4px] bg-[#f0f0f0] hover:bg-[#e5e5e5] min-w-0 max-w-[150px] sm:max-w-[260px] md:max-w-md md:min-w-[230px] transition text-xs"
        >
          <Search className="w-3.5 h-3.5 text-[#757575] shrink-0" />
          <span className="font-medium text-[#1e1e1e] truncate">
            {title || (isTemplateMode ? 'Untitled Template' : 'No title')}
          </span>
          <span className="hidden sm:inline text-[#757575] truncate">
            {isTemplateMode
              ? `· ${templateType || 'Template'}`
              : slug
                ? `· /${slug}`
                : '· Page'}
          </span>
          <kbd className="hidden md:inline-block ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/80 border border-[#d8d8d8] text-[#757575]">
            Ctrl+K
          </kbd>
        </button>

        {/* Right Cluster: Save draft (hidden when published), View Dropdown, Styles, Settings, Save/Publish, View Page, More Options */}
        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          {!isTemplateMode && status !== 'PUBLISHED' && (
            <button
              type="button"
              onClick={onSaveDraft}
              disabled={isSaving}
              className="hidden sm:flex h-8 px-2.5 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] items-center gap-1.5 text-xs font-medium disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isDirty ? (
                <Save className="w-3.5 h-3.5 text-[#3858e9]" />
              ) : (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              )}
              <span className="hidden sm:inline">
                {isSaving ? 'Saving...' : isDirty ? 'Save draft' : lastSavedAt ? 'Saved' : 'Save draft'}
              </span>
            </button>
          )}

          {/* Preview Dropdown (Eye) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setPreviewMenuOpen((v) => !v)}
              title="Preview"
              className="h-8 px-1.5 sm:px-2 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] flex items-center gap-1 text-xs font-medium"
            >
              <Eye className="w-4 h-4" />
              <span className={showButtonLabels ? 'inline' : 'hidden xl:inline'}>Preview</span>
              <ChevronDown className="w-3 h-3 text-[#757575]" />
            </button>
            {previewMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPreviewMenuOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-md border border-[#e0e0e0] shadow-xl py-1 z-50 text-xs">
                  {(
                    [
                      { id: 'desktop', icon: Monitor, label: 'Desktop' },
                      { id: 'tablet', icon: Tablet, label: 'Tablet' },
                      { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onChangeDevice(item.id);
                          setPreviewMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5" /> {item.label}
                        </span>
                        {device === item.id && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
                      </button>
                    );
                  })}
                  <div className="my-1 border-t border-[#e0e0e0]" />
                  <button
                    type="button"
                    onClick={() => {
                      onPreview();
                      setPreviewMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e] font-medium"
                  >
                    <span>Preview in new tab</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#757575]" />
                  </button>
                  {onPreviewLiveWebsite && (
                    <button
                      type="button"
                      onClick={() => {
                        onPreviewLiveWebsite();
                        setPreviewMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#007cba] font-semibold"
                    >
                      <span>Preview Live Website</span>
                      <Eye className="w-3.5 h-3.5 text-[#007cba]" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* WordPress Consolidated View & Viewport Dropdown */}
          <div className="hidden md:block relative">
            <button
              type="button"
              onClick={() => setViewMenuOpen((v) => !v)}
              title="View Options"
              className="h-8 px-2 rounded-[3px] hover:bg-[#f0f0f0] text-[#1e1e1e] flex items-center gap-1 text-xs font-medium"
            >
              <PanelTop className="w-4 h-4" />
              <span className={showButtonLabels ? 'inline' : 'hidden xl:inline'}>View</span>
              <ChevronDown className="w-3 h-3 text-[#757575]" />
            </button>
            {viewMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setViewMenuOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-md border border-[#e0e0e0] shadow-xl py-1 z-50 text-xs">
                  {!isTemplateMode && onToggleShowHeaderFooter && (
                    <>
                      <div className="my-1 border-t border-[#e0e0e0]" />
                      <button
                        type="button"
                        onClick={() => {
                          onToggleShowHeaderFooter();
                          setViewMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e]"
                      >
                        <span>Show template</span>
                        {showHeaderFooter && <Check className="w-3.5 h-3.5 text-[#3858e9]" />}
                      </button>
                    </>
                  )}
                  <div className="my-1 border-t border-[#e0e0e0]" />
                  <button
                    type="button"
                    onClick={() => {
                      onPreview();
                      setViewMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-[#f0f0f0] flex items-center justify-between text-[#1e1e1e] font-medium"
                  >
                    <span>{isTemplateMode ? 'View site' : 'Preview in new tab'}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#757575]" />
                  </button>
                </div>
              </>
            )}
          </div>

          {(isTemplateMode || showHeaderFooter) && (
            <button
              type="button"
              onClick={onToggleZoomOut}
              title="Zoom Out View (Ctrl+Shift+0)"
              aria-label="Zoom Out"
              className={`hidden md:flex h-8 rounded-[3px] items-center justify-center transition ${
                showButtonLabels ? 'px-2 text-xs font-medium' : 'w-8'
              } ${
                zoomOut ? 'bg-[#edf2fe] text-[#3858e9]' : 'hover:bg-[#f0f0f0] text-[#1e1e1e]'
              }`}
            >
              {showButtonLabels ? <span>Zoom</span> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleGlobalStyles}
            title="Styles"
            aria-label="Styles"
            className={`hidden sm:flex h-8 rounded-[3px] items-center justify-center transition ${
              showButtonLabels ? 'px-2 text-xs font-medium' : 'w-8'
            } ${
              showGlobalStyles ? 'bg-[#1e1e1e] text-white' : 'hover:bg-[#f0f0f0] text-[#1e1e1e]'
            }`}
          >
            {showButtonLabels ? <span>Styles</span> : <Contrast className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleRightSidebar}
            title="Settings (Ctrl+Shift+,)"
            aria-label="Settings"
            className={`hidden sm:flex h-8 rounded-[3px] items-center justify-center transition ${
              showButtonLabels ? 'px-2 text-xs font-medium' : 'w-8'
            } ${
              showRightSidebar ? 'bg-[#1e1e1e] text-white' : 'hover:bg-[#f0f0f0] text-[#1e1e1e]'
            }`}
          >
            {showButtonLabels ? <span>Settings</span> : <PanelRight className="w-4 h-4" />}
          </button>

          <div className="relative inline-flex">
            <button
              type="button"
              onClick={onPublish}
              disabled={
                isPublishing ||
                (status === 'PUBLISHED' && !isTemplateMode && !hasUnpublishedChanges && !isDirty)
              }
              className="h-8 px-3.5 rounded-l-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white flex items-center gap-1.5 text-xs font-medium disabled:opacity-50 transition"
            >
              {isPublishing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {isTemplateMode || status === 'PUBLISHED'
                  ? isDirty || hasUnpublishedChanges || isTemplateMode
                    ? 'Save'
                    : 'Saved'
                  : 'Publish'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPublishMenuOpen((v) => !v)}
              aria-label="Publish options"
              className="h-8 px-1.5 rounded-r-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white border-l border-white/20 flex items-center text-xs font-medium disabled:opacity-50 transition"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {publishMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setPublishMenuOpen(false)} />
                <div className="absolute right-0 mt-9 w-52 bg-white rounded-md border border-[#e0e0e0] shadow-xl py-1 z-50 text-xs">
                  {!isTemplateMode && status !== 'PUBLISHED' && (
                    <button
                      type="button"
                      onClick={() => {
                        onSaveDraft();
                        setPublishMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
                    >
                      <Save className="w-3.5 h-3.5" /> Save draft
                    </button>
                  )}
                  {!isTemplateMode && status !== 'PUBLISHED' && (
                    <button
                      type="button"
                      onClick={() => {
                        onPublish();
                        setPublishMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
                    >
                      <Check className="w-3.5 h-3.5" /> Publish immediately
                    </button>
                  )}
                  {!isTemplateMode && status !== 'PUBLISHED' && (
                    <button
                      type="button"
                      onClick={() => {
                        onPublish();
                        setPublishMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
                    >
                      <Sliders className="w-3.5 h-3.5" /> Schedule...
                    </button>
                  )}
                  {status === 'PUBLISHED' && !isTemplateMode && onSwitchToDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        onSwitchToDraft();
                        setPublishMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-amber-50 flex items-center gap-2 text-amber-800 font-medium"
                    >
                      <FileDown className="w-3.5 h-3.5" /> Switch to draft
                    </button>
                  )}
                  {status === 'PUBLISHED' && !isTemplateMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setPublishMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#f0f0f0] flex items-center gap-2 text-[#1e1e1e]"
                    >
                      <Undo2 className="w-3.5 h-3.5" /> Review revisions
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {status === 'PUBLISHED' && !isTemplateMode && slug && (
            <a
              href={buildPublicCustomPageUrl(slug)}
              target="_blank"
              rel="noopener noreferrer"
              title="View Page"
              className="h-8 px-2 rounded-[3px] border border-[#e0e0e0] hover:bg-[#f0f0f0] text-[#1e1e1e] inline-flex items-center gap-1 text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {showButtonLabels && <span>View</span>}
            </a>
          )}

          {renderOptionsDropdown()}
        </div>
      </header>

      {/* Complete Docked Top Block Toolbar Strip (when View -> Top Toolbar is enabled) */}
      {topToolbarMode && (
        <div className="min-h-10 bg-slate-50 border-b border-slate-200 px-4 py-1 flex items-center justify-between gap-2 text-xs shrink-0 select-none">
          {selectedBlock ? (
            <BlockToolbarContent
              variant="pinned"
              showButtonLabels={showButtonLabels}
              blocks={blocks}
              block={selectedBlock}
              recentBlockTypes={recentBlockTypes}
              hasCopiedStyle={hasCopiedStyle}
              hasCopiedBlock={hasCopiedBlock}
              onSelectBlock={(id) => (onSelectBlockById || onSelectParentBlock)?.(id)}
              onUpdateBlockContent={(id, partial) => onUpdateSelectedBlockContent?.(id, partial)}
              onUpdateBlock={(id, partial) => onUpdateSelectedBlock?.(id, partial)}
              onUpdateBlockStyles={onUpdateSelectedBlockStyles}
              onAddBlock={(t, opts) => onAddBlock?.(t, opts)}
              onInsertRelativeBlock={(targetId, type, pos) =>
                onInsertRelativeBlock?.(targetId, type, pos)
              }
              onMoveBlock={(_id, dir) =>
                dir === 'up' ? onMoveSelectedUp?.() : onMoveSelectedDown?.()
              }
              onTransformBlock={
                onTransformSelected ? (_id, targetType) => onTransformSelected(targetType) : undefined
              }
              onUngroupBlock={onUngroupSelectedBlock}
              onCopyBlock={onCopySelectedBlock}
              onCutBlock={onCutSelectedBlock}
              onPasteBlockAfter={onPasteAfterSelectedBlock}
              onDuplicateBlock={() => onDuplicateSelected?.()}
              onDeleteBlock={() => onDeleteSelected?.()}
              onOpenLockModal={onOpenLockModal}
              onToggleLock={() => onToggleLockSelected?.()}
              onOpenMediaPickerForBlock={onOpenMediaPickerForBlock}
              onCopyStyle={() => onCopyStyleSelected?.()}
              onPasteStyle={() => onPasteStyleSelected?.()}
              onSaveAsPattern={() => onSaveAsPatternSelected?.()}
              onGroupBlock={() => onGroupSelected?.()}
              onUpdateBlockAlign={(_id, align) => onUpdateSelectedAlign?.(align)}
              onBrowseAllBlocks={onBrowseAllBlocks}
            />
          ) : (
            <span className="text-[11px] text-slate-400 font-medium">
              Top Toolbar pinned — select any block on the canvas to view block controls.
            </span>
          )}
          <button
            type="button"
            onClick={onToggleRightSidebar}
            title="Toggle Block Inspector"
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 shrink-0 inline-flex items-center gap-1"
          >
            <Sliders className="w-3.5 h-3.5" /> Settings
          </button>
          <button
            type="button"
            onClick={onToggleTopToolbar}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 shrink-0"
          >
            Unpin Toolbar
          </button>
        </div>
      )}
    </div>
  );
};
