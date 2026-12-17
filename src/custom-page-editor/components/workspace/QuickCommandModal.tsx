import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Maximize2,
  ListTree,
  Save,
  Rocket,
  Contrast,
  Eye,
  X,
  FileText,
  LayoutTemplate,
  Download,
  Keyboard,
  HelpCircle,
  PanelTop,
  Focus,
  Code2,
  BoxSelect,
  Copy,
  Trash2,
  PanelRight,
  Sparkles,
  Sliders,
  Layers,
  Lock,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  FilePlus2,
  Compass,
  FileDown,
  History,
  RotateCcw,
  Pencil,
  FolderOpen,
} from 'lucide-react';
import { BLOCK_CATALOG } from '../../constants/blockCatalog';
import {
  CustomPagePattern,
  CustomPageSummary,
  CustomPageTemplate,
  EditorBlock,
  EditorBlockType,
} from '../../types/customPageEditor.types';
import { customPageEditorApi } from '../../services/customPageEditorApi';

interface QuickCommandModalProps {
  open: boolean;
  onClose: () => void;
  templates?: CustomPageTemplate[];
  selectedBlock?: EditorBlock | null;
  isTemplateMode?: boolean;
  assignedTemplateId?: string | null;
  canReturnToPage?: boolean;
  isPublished?: boolean;
  onInsertBlock: (type: EditorBlockType) => void;
  onToggleListView: () => void;
  onToggleSettingsSidebar?: () => void;
  onToggleZoomOut: () => void;
  onToggleGlobalStyles: () => void;
  onToggleTopToolbar?: () => void;
  onToggleSpotlight?: () => void;
  onToggleDistractionFree?: () => void;
  onToggleFullscreen?: () => void;
  onToggleBreadcrumbs?: () => void;
  onToggleThemeStyles?: () => void;
  onCustomizeCss?: () => void;
  onLearnAboutStyles?: () => void;
  onViewTemplates?: () => void;
  onViewTemplateParts?: () => void;
  onToggleCodeView?: () => void;
  onPreview: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onSwitchToDraft?: () => void;
  onReturnToPage?: () => void;
  onCreateNewPage?: () => void;
  onManagePatterns?: () => void;
  onOpenNavigation?: () => void;
  onOpenPreferences?: () => void;
  onExportSitePackage?: () => void;
  onOpenShortcuts?: () => void;
  onOpenWelcomeGuide?: () => void;
  onOpenPage?: (pageId: string) => void;
  onOpenTemplate?: (templateId: string) => void;
  onDuplicateSelected?: () => void;
  onGroupSelected?: () => void;
  onMoveSelectedUp?: () => void;
  onMoveSelectedDown?: () => void;
  onToggleLockSelected?: () => void;
  onDeleteSelected?: () => void;
  patterns?: CustomPagePattern[];
  onDeleteTemplate?: () => void;
  onResetTemplate?: () => void;
  onOpenStyleRevisions?: () => void;
  onResetStyles?: () => void;
  onRenamePattern?: (pattern: CustomPagePattern) => void;
  onDuplicatePattern?: (pattern: CustomPagePattern) => void;
  onViewPost?: () => void;
  onGoToPagesDashboard?: () => void;
  onGoToTemplates?: () => void;
  onGoToPatterns?: () => void;
  onGoToNavigation?: () => void;
  onGoToStyles?: () => void;
}

interface CommandFlatEntry {
  id: string;
  group: 'block' | 'command' | 'destination' | 'insert';
  label: string;
  hint: string;
  icon: React.FC<{ className?: string }>;
  iconColorClass: string;
  run: () => void;
}

export const QuickCommandModal: React.FC<QuickCommandModalProps> = ({
  open,
  onClose,
  templates = [],
  selectedBlock,
  isTemplateMode = false,
  assignedTemplateId = null,
  canReturnToPage = false,
  isPublished = false,
  onInsertBlock,
  onToggleListView,
  onToggleSettingsSidebar,
  onToggleZoomOut,
  onToggleGlobalStyles,
  onToggleTopToolbar,
  onToggleSpotlight,
  onToggleDistractionFree,
  onToggleFullscreen,
  onToggleBreadcrumbs,
  onToggleThemeStyles,
  onCustomizeCss,
  onLearnAboutStyles,
  onViewTemplates,
  onViewTemplateParts,
  onToggleCodeView,
  onPreview,
  onSaveDraft,
  onPublish,
  onSwitchToDraft,
  onReturnToPage,
  onCreateNewPage,
  onManagePatterns,
  onOpenNavigation,
  onOpenPreferences,
  onExportSitePackage,
  onOpenShortcuts,
  onOpenWelcomeGuide,
  onOpenPage,
  onOpenTemplate,
  onDuplicateSelected,
  onGroupSelected,
  onMoveSelectedUp,
  onMoveSelectedDown,
  onToggleLockSelected,
  onDeleteSelected,
  patterns = [],
  onDeleteTemplate,
  onResetTemplate,
  onOpenStyleRevisions,
  onResetStyles,
  onRenamePattern,
  onDuplicatePattern,
  onViewPost,
  onGoToPagesDashboard,
  onGoToTemplates,
  onGoToPatterns,
  onGoToNavigation,
  onGoToStyles,
}) => {
  const [query, setQuery] = useState('');
  const [pages, setPages] = useState<CustomPageSummary[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open || !onOpenPage) return;
    let active = true;
    customPageEditorApi
      .getPages({ page: 1, pageSize: 25 })
      .then((res) => {
        if (active) setPages(res?.items || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, onOpenPage]);

  const flatCommands = useMemo<CommandFlatEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const list: CommandFlatEntry[] = [];

    if (selectedBlock) {
      const blkItems: CommandFlatEntry[] = [
        ...(onDuplicateSelected
          ? [{ id: 'blk-dup', group: 'block' as const, label: `Duplicate Selected (${selectedBlock.type})`, hint: 'Ctrl+Shift+D', icon: Copy, iconColorClass: 'text-indigo-600', run: onDuplicateSelected }]
          : []),
        ...(onGroupSelected && selectedBlock.type !== 'GROUP'
          ? [{ id: 'blk-grp', group: 'block' as const, label: `Wrap ${selectedBlock.type} in Group`, hint: 'Ctrl+G', icon: BoxSelect, iconColorClass: 'text-indigo-600', run: onGroupSelected }]
          : []),
        ...(onMoveSelectedUp
          ? [{ id: 'blk-up', group: 'block' as const, label: `Move ${selectedBlock.type} Up`, hint: 'Block', icon: ArrowUp, iconColorClass: 'text-indigo-600', run: onMoveSelectedUp }]
          : []),
        ...(onMoveSelectedDown
          ? [{ id: 'blk-dn', group: 'block' as const, label: `Move ${selectedBlock.type} Down`, hint: 'Block', icon: ArrowDown, iconColorClass: 'text-indigo-600', run: onMoveSelectedDown }]
          : []),
        ...(onToggleLockSelected
          ? [{ id: 'blk-lock', group: 'block' as const, label: `${selectedBlock.isLocked ? 'Unlock' : 'Lock'} Selected (${selectedBlock.type})`, hint: 'Block', icon: Lock, iconColorClass: 'text-amber-600', run: onToggleLockSelected }]
          : []),
        ...(onDeleteSelected && !selectedBlock.isLocked
          ? [{ id: 'blk-del', group: 'block' as const, label: `Delete Selected (${selectedBlock.type})`, hint: 'Del', icon: Trash2, iconColorClass: 'text-red-600', run: onDeleteSelected }]
          : []),
      ];
      blkItems
        .filter((a) => !q || a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q))
        .forEach((a) => list.push(a));
    }

    const editTemplateTarget =
      assignedTemplateId ||
      templates.find((t) => t.templateType === 'PAGE' && t.isDefault)?.id ||
      templates[0]?.id ||
      null;

    const actions: CommandFlatEntry[] = [
      ...(!isTemplateMode && editTemplateTarget && onOpenTemplate
        ? [
            {
              id: 'edit-tpl',
              group: 'command' as const,
              label: 'Edit Template',
              hint: 'Template',
              icon: LayoutTemplate,
              iconColorClass: 'text-violet-600',
              run: () => onOpenTemplate(editTemplateTarget),
            },
          ]
        : []),
      ...(isTemplateMode && canReturnToPage && onReturnToPage
        ? [{ id: 'ret-page', group: 'command' as const, label: 'Back to page', hint: 'Navigation', icon: ArrowLeft, iconColorClass: 'text-[#3858e9]', run: onReturnToPage }]
        : []),
      ...(onCreateNewPage
        ? [{ id: 'new-page', group: 'command' as const, label: 'Add new page', hint: 'Create', icon: FilePlus2, iconColorClass: 'text-[#3858e9]', run: onCreateNewPage }]
        : []),
      { id: 'save', group: 'command', label: 'Save Draft', hint: 'Ctrl+S', icon: Save, iconColorClass: 'text-[#3858e9]', run: onSaveDraft },
      { id: 'publish', group: 'command', label: isPublished ? 'Update Live Page' : 'Publish Page', hint: 'Publish', icon: Rocket, iconColorClass: 'text-[#3858e9]', run: onPublish },
      ...(isPublished && !isTemplateMode && onSwitchToDraft
        ? [{ id: 'unpub', group: 'command' as const, label: 'Switch to draft', hint: 'Status', icon: FileDown, iconColorClass: 'text-amber-600', run: onSwitchToDraft }]
        : []),
      { id: 'preview', group: 'command', label: isTemplateMode ? 'View site' : 'Preview in new tab', hint: 'View', icon: Eye, iconColorClass: 'text-[#3858e9]', run: onPreview },
      { id: 'layers', group: 'command', label: 'Toggle List View', hint: 'Alt+Shift+O', icon: ListTree, iconColorClass: 'text-[#3858e9]', run: onToggleListView },
      ...(onToggleSettingsSidebar
        ? [{ id: 'settings', group: 'command' as const, label: 'Toggle Settings Sidebar', hint: 'Ctrl+Shift+,', icon: PanelRight, iconColorClass: 'text-[#3858e9]', run: onToggleSettingsSidebar }]
        : []),
      { id: 'styles', group: 'command', label: 'Open Styles', hint: 'Design', icon: Contrast, iconColorClass: 'text-[#3858e9]', run: onToggleGlobalStyles },
      ...(onOpenStyleRevisions
        ? [{ id: 'style-revs', group: 'command' as const, label: 'Style revisions', hint: 'Styles', icon: History, iconColorClass: 'text-[#3858e9]', run: onOpenStyleRevisions }]
        : []),
      ...(onResetStyles
        ? [{ id: 'reset-styles', group: 'command' as const, label: 'Reset styles', hint: 'Styles', icon: RotateCcw, iconColorClass: 'text-red-600', run: onResetStyles }]
        : []),
      ...(onViewPost && !isTemplateMode
        ? [{ id: 'view-post', group: 'command' as const, label: 'View Post', hint: 'View', icon: Eye, iconColorClass: 'text-[#3858e9]', run: onViewPost }]
        : []),
      ...(isTemplateMode && onResetTemplate
        ? [{ id: 'reset-tpl', group: 'command' as const, label: 'Reset template', hint: 'Template', icon: RotateCcw, iconColorClass: 'text-amber-600', run: onResetTemplate }]
        : []),
      ...(isTemplateMode && onDeleteTemplate
        ? [{ id: 'delete-tpl', group: 'command' as const, label: 'Delete template', hint: 'Template', icon: Trash2, iconColorClass: 'text-red-600', run: onDeleteTemplate }]
        : []),
      ...(onManagePatterns
        ? [{ id: 'patterns', group: 'command' as const, label: 'Manage patterns', hint: 'Patterns', icon: Layers, iconColorClass: 'text-[#7a00df]', run: onManagePatterns }]
        : []),
      ...(onOpenNavigation
        ? [{ id: 'nav', group: 'command' as const, label: 'Open Navigation Hub', hint: 'Design', icon: Compass, iconColorClass: 'text-[#3858e9]', run: onOpenNavigation }]
        : []),
      ...(onToggleTopToolbar
        ? [{ id: 'top-tb', group: 'command' as const, label: 'Toggle Top Toolbar', hint: 'View', icon: PanelTop, iconColorClass: 'text-[#3858e9]', run: onToggleTopToolbar }]
        : []),
      ...(onToggleSpotlight
        ? [{ id: 'spot', group: 'command' as const, label: 'Toggle Spotlight Mode', hint: 'Focus', icon: Focus, iconColorClass: 'text-[#3858e9]', run: onToggleSpotlight }]
        : []),
      ...(onToggleDistractionFree
        ? [{ id: 'df', group: 'command' as const, label: 'Toggle Distraction free', hint: 'Ctrl+Shift+\\', icon: Sparkles, iconColorClass: 'text-[#3858e9]', run: onToggleDistractionFree }]
        : []),
      ...(onToggleFullscreen
        ? [{ id: 'fs', group: 'command' as const, label: 'Toggle fullscreen mode', hint: 'Ctrl+Shift+Alt+F', icon: Maximize2, iconColorClass: 'text-[#3858e9]', run: onToggleFullscreen }]
        : []),
      ...(onToggleBreadcrumbs
        ? [{ id: 'bc', group: 'command' as const, label: 'Show / Hide block breadcrumbs', hint: 'Preferences', icon: ListTree, iconColorClass: 'text-[#3858e9]', run: onToggleBreadcrumbs }]
        : []),
      ...(onToggleThemeStyles
        ? [{ id: 'theme-css', group: 'command' as const, label: 'Toggle theme styles', hint: 'Preferences', icon: Contrast, iconColorClass: 'text-[#3858e9]', run: onToggleThemeStyles }]
        : []),
      ...(onCustomizeCss
        ? [{ id: 'custom-css', group: 'command' as const, label: 'Customize CSS', hint: 'Styles', icon: Code2, iconColorClass: 'text-[#3858e9]', run: onCustomizeCss }]
        : []),
      ...(onLearnAboutStyles
        ? [{ id: 'styles-guide', group: 'command' as const, label: 'Learn about styles', hint: 'Guide', icon: HelpCircle, iconColorClass: 'text-[#3858e9]', run: onLearnAboutStyles }]
        : []),
      ...(onViewTemplates
        ? [{ id: 'view-tpls', group: 'command' as const, label: 'View templates', hint: 'Site Hub', icon: LayoutTemplate, iconColorClass: 'text-violet-600', run: onViewTemplates }]
        : []),
      ...(onViewTemplateParts
        ? [{ id: 'view-parts', group: 'command' as const, label: 'View template parts', hint: 'Site Hub', icon: Layers, iconColorClass: 'text-violet-600', run: onViewTemplateParts }]
        : []),
      ...(onToggleCodeView
        ? [{ id: 'code', group: 'command' as const, label: 'Open / Exit Code Editor', hint: 'Ctrl+Shift+Alt+M', icon: Code2, iconColorClass: 'text-[#3858e9]', run: onToggleCodeView }]
        : []),
      { id: 'zoom', group: 'command', label: 'Toggle Zoom Out View', hint: 'Ctrl+Shift+0', icon: Maximize2, iconColorClass: 'text-[#3858e9]', run: onToggleZoomOut },
      ...(onOpenPreferences
        ? [{ id: 'prefs', group: 'command' as const, label: 'Editor Preferences', hint: 'Settings', icon: Sliders, iconColorClass: 'text-[#3858e9]', run: onOpenPreferences }]
        : []),
      ...(onExportSitePackage
        ? [{ id: 'export', group: 'command' as const, label: 'Export Templates & Styles (.json)', hint: 'Export', icon: Download, iconColorClass: 'text-[#3858e9]', run: onExportSitePackage }]
        : []),
      ...(onOpenShortcuts
        ? [{ id: 'keys', group: 'command' as const, label: 'Keyboard Shortcuts', hint: 'Shift+Alt+H', icon: Keyboard, iconColorClass: 'text-[#3858e9]', run: onOpenShortcuts }]
        : []),
      ...(onOpenWelcomeGuide
        ? [{ id: 'welcome', group: 'command' as const, label: 'Open Welcome Guide', hint: 'Tour', icon: HelpCircle, iconColorClass: 'text-[#3858e9]', run: onOpenWelcomeGuide }]
        : []),
      ...(onGoToPagesDashboard
        ? [{ id: 'go-pages', group: 'destination' as const, label: 'Go to: Pages Dashboard', hint: 'Go to', icon: FolderOpen, iconColorClass: 'text-emerald-600', run: onGoToPagesDashboard }]
        : []),
      ...(onGoToTemplates
        ? [{ id: 'go-templates', group: 'destination' as const, label: 'Go to: Templates', hint: 'Go to', icon: LayoutTemplate, iconColorClass: 'text-violet-600', run: onGoToTemplates }]
        : []),
      ...(onGoToPatterns
        ? [{ id: 'go-patterns', group: 'destination' as const, label: 'Go to: Patterns', hint: 'Go to', icon: Layers, iconColorClass: 'text-[#7a00df]', run: onGoToPatterns }]
        : []),
      ...(onGoToNavigation
        ? [{ id: 'go-nav', group: 'destination' as const, label: 'Go to: Navigation', hint: 'Go to', icon: Compass, iconColorClass: 'text-[#3858e9]', run: onGoToNavigation }]
        : []),
      ...(onGoToStyles
        ? [{ id: 'go-styles', group: 'destination' as const, label: 'Go to: Styles', hint: 'Go to', icon: Contrast, iconColorClass: 'text-[#3858e9]', run: onGoToStyles }]
        : []),
    ];

    actions
      .filter((a) => !q || a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q))
      .forEach((a) => list.push(a));

    if (onOpenPage) {
      pages
        .filter((p) => !q || p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q))
        .slice(0, q ? 6 : 3)
        .forEach((p) =>
          list.push({
            id: `page-${p.id}`,
            group: 'destination',
            label: `Edit Page: ${p.title}`,
            hint: `/${p.slug}`,
            icon: FileText,
            iconColorClass: 'text-emerald-600',
            run: () => onOpenPage(p.id),
          })
        );
    }

    if (onOpenTemplate) {
      templates
        .filter((t) => !q || t.name.toLowerCase().includes(q) || t.templateType.toLowerCase().includes(q))
        .slice(0, q ? 6 : 3)
        .forEach((t) =>
          list.push({
            id: `tpl-${t.id}`,
            group: 'destination',
            label: `Edit Template: ${t.name}`,
            hint: t.templateType,
            icon: LayoutTemplate,
            iconColorClass: 'text-violet-600',
            run: () => onOpenTemplate(t.id),
          })
        );
    }

    if (q.length > 0 && patterns.length > 0) {
      patterns
        .filter(
          (p) =>
            p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .forEach((p) => {
          if (onRenamePattern) {
            list.push({
              id: `pat-rename-${p.id}`,
              group: 'destination',
              label: `Rename Pattern: ${p.title}`,
              hint: p.category,
              icon: Pencil,
              iconColorClass: 'text-[#7a00df]',
              run: () => onRenamePattern(p),
            });
          }
          if (onDuplicatePattern) {
            list.push({
              id: `pat-dup-${p.id}`,
              group: 'destination',
              label: `Duplicate Pattern: ${p.title}`,
              hint: p.category,
              icon: Copy,
              iconColorClass: 'text-[#7a00df]',
              run: () => onDuplicatePattern(p),
            });
          }
        });
    }

    if (q.length > 0) {
      BLOCK_CATALOG.filter(
        (b) =>
          !b.isChildOnly &&
          (b.label.toLowerCase().includes(q) ||
            b.keywords.some((k) => k.toLowerCase().includes(q)))
      )
        .slice(0, 6)
        .forEach((b) =>
          list.push({
            id: `ins-${b.type}`,
            group: 'insert',
            label: `Insert Block: ${b.label}`,
            hint: b.category,
            icon: Plus,
            iconColorClass: 'text-slate-600',
            run: () => onInsertBlock(b.type),
          })
        );
    }

    return list;
  }, [
    query,
    selectedBlock,
    onDuplicateSelected,
    onGroupSelected,
    onMoveSelectedUp,
    onMoveSelectedDown,
    onToggleLockSelected,
    onDeleteSelected,
    isTemplateMode,
    canReturnToPage,
    onReturnToPage,
    onCreateNewPage,
    onSaveDraft,
    isPublished,
    onPublish,
    onSwitchToDraft,
    onPreview,
    onToggleListView,
    onToggleSettingsSidebar,
    onToggleGlobalStyles,
    onManagePatterns,
    onOpenNavigation,
    onToggleTopToolbar,
    onToggleSpotlight,
    onToggleDistractionFree,
    onToggleFullscreen,
    onToggleBreadcrumbs,
    onToggleThemeStyles,
    onCustomizeCss,
    onLearnAboutStyles,
    onViewTemplates,
    onViewTemplateParts,
    onToggleCodeView,
    onToggleZoomOut,
    onOpenPreferences,
    onExportSitePackage,
    onOpenShortcuts,
    onOpenWelcomeGuide,
    onOpenPage,
    pages,
    assignedTemplateId,
    onOpenTemplate,
    templates,
    onInsertBlock,
    patterns,
    onRenamePattern,
    onDuplicatePattern,
    onDeleteTemplate,
    onResetTemplate,
    onOpenStyleRevisions,
    onResetStyles,
    onViewPost,
    onGoToPagesDashboard,
    onGoToTemplates,
    onGoToPatterns,
    onGoToNavigation,
    onGoToStyles,
  ]);

  if (!open) return null;

  const safeActiveIndex = flatCommands.length > 0 ? Math.min(activeIndex, flatCommands.length - 1) : -1;

  const executeItem = (entry: CommandFlatEntry) => {
    entry.run();
    onClose();
  };

  const renderSection = (title: string, items: CommandFlatEntry[]) => {
    if (items.length === 0) return null;
    return (
      <div className="p-2 space-y-0.5">
        <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {title}
        </div>
        {items.map((act) => {
          const Icon = act.icon;
          const idx = flatCommands.indexOf(act);
          const isHighlighted = idx === safeActiveIndex;
          return (
            <button
              key={act.id}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => executeItem(act)}
              className={`w-full px-3 py-2 rounded-lg flex items-center justify-between text-xs transition ${
                isHighlighted
                  ? 'bg-[#3858e9] text-white'
                  : 'text-slate-700 hover:bg-blue-50'
              }`}
            >
              <span className="flex items-center gap-2.5 font-medium truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isHighlighted ? 'text-white' : act.iconColorClass}`} />
                <span className="truncate">{act.label}</span>
              </span>
              <span
                className={`text-[10px] font-mono shrink-0 ${
                  isHighlighted ? 'text-blue-100' : 'text-slate-400'
                }`}
              >
                {act.hint}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-lg rounded-xl bg-white border border-[#e0e0e0] shadow-2xl overflow-hidden">
        <div className="p-3 border-b border-[#e0e0e0] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[#757575] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                onClose();
              } else if (e.key === 'ArrowDown' && flatCommands.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => (prev + 1) % flatCommands.length);
              } else if (e.key === 'ArrowUp' && flatCommands.length > 0) {
                e.preventDefault();
                setActiveIndex((prev) => (prev - 1 + flatCommands.length) % flatCommands.length);
              } else if (e.key === 'Enter' && safeActiveIndex >= 0 && flatCommands[safeActiveIndex]) {
                e.preventDefault();
                executeItem(flatCommands[safeActiveIndex]);
              }
            }}
            placeholder="Type a command, page, template, or block..."
            className="w-full text-sm outline-none bg-transparent text-[#1e1e1e]"
          />
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-[#f0f0f0] text-[#757575]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
          {flatCommands.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#757575]">
              No commands match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <>
              {renderSection('Selected Block Actions', flatCommands.filter((c) => c.group === 'block'))}
              {renderSection('Editor Commands', flatCommands.filter((c) => c.group === 'command'))}
              {renderSection('Pages & Templates', flatCommands.filter((c) => c.group === 'destination'))}
              {renderSection('Insert Block', flatCommands.filter((c) => c.group === 'insert'))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
