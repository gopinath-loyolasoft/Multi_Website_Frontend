import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Contrast,
  Copy,
  FileText,
  Lock,
  Settings,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import {
  BlockSemanticElement,
  ButtonPseudoState,
  CustomPageDetail,
  CustomPagePattern,
  CustomPageRevision,
  CustomPageStyles,
  CustomPageTemplate,
  CustomSiteIdentity,
  CustomTemplateType,
  EditorBlock,
  EditorBlockStyles,
  EditorBlockType,
  ViewportDevice,
} from '../../types/customPageEditor.types';
import { EditorDocumentSnapshot } from '../../hooks/useUndoRedo';
import { BLOCK_CATALOG, findCatalogEntry, getBlockSupports, getWpBlockSchema } from '../../constants/blockCatalog';
import { BlockCatalogIcon } from './BlockAndPatternPreview';
import { findParentChain } from '../../utils/blockTree';
import { SpecializedBlockControls } from './inspectors/SpecializedBlockControls';
import { LayoutControlsSection } from './inspectors/LayoutControlsSection';
import { ChildWidthControls } from './inspectors/ChildWidthControls';
import { useEditorPreview } from './EditorPreviewContext';
import { PositionControlsSection } from './inspectors/PositionControlsSection';
import { PageSummaryAndSettingsPanel } from './inspectors/PageSummaryAndSettingsPanel';
import { BlockStylesInspector } from './inspectors/BlockStylesInspector';
import { RightPanelSectionKey } from './EditorPreferencesModal';

interface EditorRightSidebarProps {
  activeTab: 'page' | 'block' | 'styles';
  onChangeTab: (tab: 'page' | 'block' | 'styles') => void;
  stylesPanel?: React.ReactNode;
  onClose: () => void;
  hiddenPanels?: RightPanelSectionKey[];
  isTemplateMode?: boolean;
  templateType?: CustomTemplateType;
  isDefaultTemplate?: boolean;
  onChangeTemplateType?: (t: CustomTemplateType) => void;
  onChangeDefaultTemplate?: (v: boolean) => void;
  page: CustomPageDetail | null;
  doc: EditorDocumentSnapshot;
  templates: CustomPageTemplate[];
  patterns?: CustomPagePattern[];
  revisions: CustomPageRevision[];
  selectedBlock: EditorBlock | null;
  multiSelectedIds?: string[];
  onGroupMultiSelected?: () => void;
  onDuplicateMultiSelected?: () => void;
  onDeleteMultiSelected?: () => void;
  device?: ViewportDevice;
  globalStyles?: CustomPageStyles | null;
  customFieldKeys?: string[];
  onSelectBlock?: (id: string) => void;
  onUpdateDocument: (partial: Partial<EditorDocumentSnapshot>) => void;
  onUpdateBlock: (id: string, partial: Partial<EditorBlock>) => void;
  onUpdateBlockContent: (id: string, partial: Record<string, any>) => void;
  onUpdateBlockStyles: (id: string, partial: Partial<EditorBlockStyles>) => void;
  onTransformBlock?: (blockId: string, targetType: EditorBlockType) => void;
  onRestoreRevision: (revId: string) => void;
  onUpdateSiteIdentity?: (patch: Partial<CustomSiteIdentity>) => Promise<void> | void;
  onApplyBlockStylesGlobally?: (blockType: EditorBlockType, styles: EditorBlockStyles) => Promise<void> | void;
  onOpenTemplateEditor?: (templateId: string) => void;
  onCreateAndOpenTemplate?: (payload: { name: string; templateType: CustomTemplateType }) => Promise<void> | void;
  onCreateAndSelectTemplatePart?: (
    blockId: string,
    payload: { name: string; templateType: CustomTemplateType }
  ) => Promise<void>;
  onDetachPattern?: (blockId: string) => void;
  onEditPattern?: (patternId: string) => void;
  onPublishWithSchedule?: (scheduledAt?: string | null) => Promise<void> | void;
  onSwitchToDraft?: () => Promise<void> | void;
  onMoveToTrash?: () => Promise<void> | void;
}

const BUTTON_STATES: { id: ButtonPseudoState; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'hover', label: 'Hover' },
  { id: 'focus', label: 'Focus' },
  { id: 'focus-visible', label: 'Focus-visible' },
  { id: 'active', label: 'Active' },
];

// WordPress 7.x text & inline child blocks display one unified clean panel (no redundant Settings|Styles tabs)
const UNIFIED_INSPECTOR_TYPES = new Set<EditorBlockType>([
  'TEXT_BLOCK',
  'PARAGRAPH',
  'HEADING',
  'LIST_ITEM',
  'QUOTE',
  'PULLQUOTE',
  'CODE',
  'PREFORMATTED',
  'POETRY',
  'FOOTNOTES',
]);

// WordPress 7.x media blocks with role:"content" separate Content (📄) from Settings (⚙️) and Styles (◐)
const CONTENT_TAB_TYPES = new Set<EditorBlockType>(['IMAGE']);

export const EditorRightSidebar: React.FC<EditorRightSidebarProps> = ({
  activeTab,
  onChangeTab,
  stylesPanel,
  onClose,
  hiddenPanels = [],
  isTemplateMode = false,
  templateType = 'PAGE',
  isDefaultTemplate = false,
  onChangeTemplateType,
  onChangeDefaultTemplate,
  page,
  doc,
  templates,
  patterns = [],
  revisions,
  selectedBlock,
  multiSelectedIds = [],
  onGroupMultiSelected,
  onDuplicateMultiSelected,
  onDeleteMultiSelected,
  device = 'desktop',
  globalStyles,
  customFieldKeys = [],
  onSelectBlock,
  onUpdateDocument,
  onUpdateBlock,
  onUpdateBlockContent,
  onUpdateBlockStyles,
  onTransformBlock,
  onRestoreRevision,
  onUpdateSiteIdentity,
  onApplyBlockStylesGlobally,
  onOpenTemplateEditor,
  onCreateAndOpenTemplate,
  onCreateAndSelectTemplatePart,
  onDetachPattern,
  onEditPattern,
  onPublishWithSchedule,
  onSwitchToDraft,
  onMoveToTrash,
}) => {
  const [blockInspectorTab, setBlockInspectorTab] = useState<'content' | 'settings' | 'styles'>('settings');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [allowedSearch, setAllowedSearch] = useState('');
  const [copiedAnchor, setCopiedAnchor] = useState(false);
  const [buttonState, setButtonState] = useState<ButtonPseudoState>('default');
  const [buttonPreviewOn, setButtonPreviewOn] = useState(false);
  const { setButtonPreview } = useEditorPreview();

  useEffect(() => {
    setButtonState('default');
    setButtonPreviewOn(false);
    if (selectedBlock?.id) setButtonPreview(selectedBlock.id, undefined);
    setBlockInspectorTab((prev) =>
      selectedBlock?.type && CONTENT_TAB_TYPES.has(selectedBlock.type)
        ? 'content'
        : prev === 'content'
          ? 'settings'
          : prev
    );
    // Clear preview & align sub-tab defaults when the selected block changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBlock?.id]);

  const renderBlockInspector = () => {
    if (multiSelectedIds.length > 1) {
      return (
        <div className="p-4 space-y-3 text-xs">
          <div className="rounded-xl border border-[#3858e9]/30 bg-[#edf2fe] p-3 space-y-1">
            <div className="text-[13px] font-semibold text-[#1e1e1e]">
              {multiSelectedIds.length} blocks selected
            </div>
            <p className="text-[11px] text-slate-600">
              Use the actions below to edit these blocks together.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {onGroupMultiSelected && (
              <button
                type="button"
                onClick={onGroupMultiSelected}
                className="py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700"
              >
                Group
              </button>
            )}
            {onDuplicateMultiSelected && (
              <button
                type="button"
                onClick={onDuplicateMultiSelected}
                className="py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700"
              >
                Duplicate Selected
              </button>
            )}
            {onDeleteMultiSelected && (
              <button
                type="button"
                onClick={onDeleteMultiSelected}
                className="py-2 px-3 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-[11px] font-semibold text-red-600"
              >
                Delete Selected
              </button>
            )}
          </div>
        </div>
      );
    }
    if (!selectedBlock) {
      return (
        <div className="p-6 text-center text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-slate-600">No block selected</p>
          <p>Click any block on the canvas or in Layers to edit its content, layout, colors, and spacing.</p>
        </div>
      );
    }

    const s = selectedBlock.styles || {};
    const parentChain = findParentChain(doc.blocks, selectedBlock.id);
    const parentBlock = parentChain.length > 1 ? parentChain[parentChain.length - 2] : null;
    const catalogMeta = findCatalogEntry(selectedBlock.type);
    const wpSchema = getWpBlockSchema(selectedBlock.type);
    const blockSupports = getBlockSupports(selectedBlock.type);
    const isUnifiedPanel = UNIFIED_INSPECTOR_TYPES.has(selectedBlock.type);
    const hasContentTab = CONTENT_TAB_TYPES.has(selectedBlock.type);
    const activeBlockSubTab: 'content' | 'settings' | 'styles' =
      blockInspectorTab === 'content' && !hasContentTab ? 'settings' : blockInspectorTab;
    const isContainer = Boolean(catalogMeta?.isContainer || blockSupports.allowedBlocks);
    const supportsHtmlTag = Boolean(blockSupports.htmlElement);
    const allowedList = selectedBlock.allowedBlocks || [];
    const blockHeadingTitle =
      selectedBlock.type === 'HEADING'
        ? `Heading ${selectedBlock.content?.level || 2}`
        : wpSchema?.title || catalogMeta?.label || selectedBlock.type;
    const blockDescription = wpSchema?.description || catalogMeta?.description || '';
    const filteredAllowedCatalog = allowedSearch.trim()
      ? BLOCK_CATALOG.filter((item) => {
          if (item.isChildOnly) return false;
          const q = allowedSearch.trim().toLowerCase();
          return (
            item.label.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.keywords.some((k) => k.toLowerCase().includes(q))
          );
        })
      : BLOCK_CATALOG.filter((item) => !item.isChildOnly);

    const toggleAllowedChild = (bt: EditorBlockType) => {
      const exists = allowedList.includes(bt);
      const next = exists ? allowedList.filter((item) => item !== bt) : [...allowedList, bt];
      onUpdateBlock(selectedBlock.id, { allowedBlocks: next.length > 0 ? next : undefined });
    };

    const renderAdvancedAccordion = () => (
      <div className="pt-3 mt-1 border-t border-[#e0e0e0]">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="w-full flex items-center justify-between text-left py-1 group min-h-[24px]"
        >
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#1e1e1e] group-hover:text-[#3858e9]">
            Advanced
            {(s.anchorId ||
              s.customClass ||
              s.customBlockCss ||
              (s.htmlElement && s.htmlElement !== 'div') ||
              allowedList.length > 0) && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#3858e9]" />
            )}
          </span>
          {advancedOpen ? (
            <ChevronDown className="w-4 h-4 text-[#1e1e1e]" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[#1e1e1e]" />
          )}
        </button>

        {advancedOpen && (
          <div className="pt-2.5 space-y-2.5">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Block Name (List View)</label>
              <input
                type="text"
                placeholder="e.g. Admissions Hero"
                value={selectedBlock.metadataName || ''}
                onChange={(e) => onUpdateBlock(selectedBlock.id, { metadataName: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-[11px]"
              />
            </div>

            {supportsHtmlTag && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-slate-600">HTML Element</label>
                  {s.htmlElement && s.htmlElement !== 'div' && (
                    <button
                      type="button"
                      onClick={() => onUpdateBlockStyles(selectedBlock.id, { htmlElement: undefined })}
                      title="Reset HTML element"
                      className="text-[10px] text-slate-400 hover:text-red-600 font-bold"
                    >
                      –
                    </button>
                  )}
                </div>
                <select
                  value={s.htmlElement || 'div'}
                  onChange={(e) =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      htmlElement: e.target.value as BlockSemanticElement,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                >
                  <option value="div">Default (&lt;div&gt;)</option>
                  <option value="header">&lt;header&gt;</option>
                  <option value="main">&lt;main&gt;</option>
                  <option value="section">&lt;section&gt;</option>
                  <option value="article">&lt;article&gt;</option>
                  <option value="aside">&lt;aside&gt;</option>
                  <option value="footer">&lt;footer&gt;</option>
                </select>
              </div>
            )}

            {blockSupports.anchor && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-slate-600">HTML Anchor</label>
                  <div className="flex items-center gap-2">
                    {s.anchorId && (
                      <button
                        type="button"
                        onClick={() => onUpdateBlockStyles(selectedBlock.id, { anchorId: undefined })}
                        title="Reset HTML anchor"
                        className="text-[10px] text-slate-400 hover:text-red-600 font-bold"
                      >
                        –
                      </button>
                    )}
                    {s.anchorId && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(`#${s.anchorId}`);
                            setCopiedAnchor(true);
                            window.setTimeout(() => setCopiedAnchor(false), 1500);
                          } catch {
                            // Clipboard unavailable
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[10px] text-[#3858e9] hover:underline font-semibold"
                      >
                        {copiedAnchor ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedAnchor ? 'Copied' : 'Copy #link'}
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="e.g. fees-section"
                  value={s.anchorId || ''}
                  onChange={(e) =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      anchorId: e.target.value.replace(/\s+/g, '-'),
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 font-mono text-[11px]"
                />
              </div>
            )}

            {blockSupports.customClassName && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-slate-600">Additional CSS Class(es)</label>
                  {s.customClass && (
                    <button
                      type="button"
                      onClick={() => onUpdateBlockStyles(selectedBlock.id, { customClass: undefined })}
                      title="Reset CSS classes"
                      className="text-[10px] text-slate-400 hover:text-red-600 font-bold"
                    >
                      –
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="e.g. shadow-card highlight-box"
                  value={s.customClass || ''}
                  onChange={(e) => onUpdateBlockStyles(selectedBlock.id, { customClass: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 font-mono text-[11px]"
                />
              </div>
            )}

            {blockSupports.editCss && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-slate-600">Additional CSS (Block Scoped)</label>
                  {s.customBlockCss && (
                    <button
                      type="button"
                      onClick={() => onUpdateBlockStyles(selectedBlock.id, { customBlockCss: undefined })}
                      title="Reset additional CSS"
                      className="text-[10px] text-slate-400 hover:text-red-600 font-bold"
                    >
                      –
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  placeholder="backdrop-filter: blur(8px);&#10;transition: transform 0.2s;"
                  value={s.customBlockCss || ''}
                  onChange={(e) => onUpdateBlockStyles(selectedBlock.id, { customBlockCss: e.target.value })}
                  className="w-full p-2 rounded border border-slate-200 font-mono text-[10px]"
                />
              </div>
            )}

            {onApplyBlockStylesGlobally && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onApplyBlockStylesGlobally(selectedBlock.type, s)}
                  className="w-full py-1.5 px-2.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#3858e9]" />
                  Apply Styles Globally ({selectedBlock.type})
                </button>
              </div>
            )}

            {(blockSupports.allowedBlocks || isContainer) && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-slate-600">
                    Allowed Blocks ({allowedList.length || 'All'})
                  </label>
                  {allowedList.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateBlock(selectedBlock.id, { allowedBlocks: undefined })}
                      className="text-[10px] text-[#3858e9] hover:underline font-semibold"
                    >
                      Allow all
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={allowedSearch}
                  onChange={(e) => setAllowedSearch(e.target.value)}
                  placeholder="Filter all block types..."
                  className="w-full px-2 py-1 rounded border border-slate-200 text-[10px]"
                />
                <div className="max-h-32 overflow-y-auto p-2 rounded border border-slate-200 bg-slate-50 flex flex-wrap gap-1">
                  {filteredAllowedCatalog.map((item) => {
                    const checked = allowedList.includes(item.type);
                    return (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => toggleAllowedChild(item.type)}
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold transition ${
                          checked
                            ? 'border-[#3858e9] bg-[#3858e9] text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {blockSupports.ariaLabel && (
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-slate-600">ARIA Accessibility Label</label>
                  {s.ariaLabel && (
                    <button
                      type="button"
                      onClick={() => onUpdateBlockStyles(selectedBlock.id, { ariaLabel: undefined })}
                      title="Reset ARIA label"
                      className="text-[10px] text-slate-400 hover:text-red-600 font-bold"
                    >
                      –
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Optional screen reader description"
                  value={s.ariaLabel || ''}
                  onChange={(e) => onUpdateBlockStyles(selectedBlock.id, { ariaLabel: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-[11px]"
                />
              </div>
            )}

            <div className="grid grid-cols-3 gap-1 pt-1">
              {(
                [
                  { key: 'hideOnDesktop', label: 'Hide Desktop' },
                  { key: 'hideOnTablet', label: 'Hide Tablet' },
                  { key: 'hideOnMobile', label: 'Hide Mobile' },
                ] as const
              ).map((opt) => (
                <label key={opt.key} className="flex items-center gap-1 text-[10px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean((s as any)[opt.key])}
                    onChange={(e) => onUpdateBlockStyles(selectedBlock.id, { [opt.key]: e.target.checked })}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    );

    return (
      <div className="p-4 space-y-3 text-xs">
        {/* Clean WordPress 7.x Block Identity Card */}
        <div className="space-y-2 pb-1">
          <div className="flex items-start gap-2">
            {parentBlock && onSelectBlock && (
              <button
                type="button"
                onClick={() => onSelectBlock(parentBlock.id)}
                title={`Select parent: ${findCatalogEntry(parentBlock.type)?.label || parentBlock.type}`}
                className="p-1 -ml-1 rounded hover:bg-[#f0f0f0] text-[#1e1e1e] shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <BlockCatalogIcon
              name={catalogMeta?.iconName || 'Sparkles'}
              className="w-5 h-5 text-[#1e1e1e] shrink-0 mt-0.5"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-[13px] font-medium text-[#1e1e1e] truncate">
                {blockHeadingTitle}
              </div>
              {blockDescription && (
                <p className="text-[12px] text-[#50575e] leading-relaxed">{blockDescription}</p>
              )}
            </div>
          </div>

          {/* Inline Heading Level Bar (H1..H6) inside Heading Card per Screenshot 2 */}
          {selectedBlock.type === 'HEADING' && (
            <div className="flex items-center gap-1 pt-1">
              {[1, 2, 3, 4, 5, 6].map((lvl) => {
                const activeLvl = Number(selectedBlock.content?.level || 2) === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onUpdateBlockContent(selectedBlock.id, { level: lvl })}
                    className={`flex-1 py-1.5 rounded-[2px] text-xs font-medium transition ${
                      activeLvl
                        ? 'border border-[#1e1e1e] bg-white text-[#1e1e1e] font-semibold'
                        : 'border border-transparent text-[#50575e] hover:bg-[#f0f0f0]'
                    }`}
                  >
                    H{lvl}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Unified clean flow for Paragraph / Heading / List Item / Quote / Code vs Settings/Styles tabs */}
        {isUnifiedPanel ? (
          <>
            {(selectedBlock.type === 'TEXT_BLOCK' || selectedBlock.type === 'PARAGRAPH' || selectedBlock.type === 'HEADING') && (
              <div className="space-y-1.5 pt-1 pb-2 border-b border-[#e0e0e0]">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Text Content
                </label>
                <textarea
                  value={String(selectedBlock.content?.text ?? '')}
                  onChange={(e) =>
                    onUpdateBlockContent(selectedBlock.id, {
                      text: e.target.value,
                      richText: e.target.value,
                    })
                  }
                  rows={selectedBlock.type === 'HEADING' ? 2 : 3}
                  placeholder={
                    selectedBlock.type === 'HEADING' ? 'Heading text...' : 'Write paragraph text...'
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 outline-none focus:border-blue-500 resize-y"
                />
              </div>
            )}
            <BlockStylesInspector
              key={`${selectedBlock.id}-${buttonState}`}
              selectedBlock={selectedBlock}
              globalStyles={globalStyles}
              onUpdateBlockStyles={onUpdateBlockStyles}
              onApplyBlockStylesGlobally={onApplyBlockStylesGlobally}
            />
            {renderAdvancedAccordion()}
          </>
        ) : (
          <>
            {/* WordPress Block Inspector Sub-Tabs: Content (📄 optional) | Settings (⚙️) | Styles (◐) */}
            <div className={`grid ${hasContentTab ? 'grid-cols-3' : 'grid-cols-2'} border-y border-[#e0e0e0] -mx-4 px-4`}>
              {hasContentTab && (
                <button
                  type="button"
                  onClick={() => setBlockInspectorTab('content')}
                  title="Block Content"
                  className={`py-2 flex items-center justify-center gap-1.5 text-xs font-medium border-b-2 transition ${
                    activeBlockSubTab === 'content'
                      ? 'border-[#3858e9] text-[#1e1e1e]'
                      : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Content</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setBlockInspectorTab('settings')}
                title="Block Settings"
                className={`py-2 flex items-center justify-center gap-1.5 text-xs font-medium border-b-2 transition ${
                  activeBlockSubTab === 'settings'
                    ? 'border-[#3858e9] text-[#1e1e1e]'
                    : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => setBlockInspectorTab('styles')}
                title="Block Styles"
                className={`py-2 flex items-center justify-center gap-1.5 text-xs font-medium border-b-2 transition ${
                  activeBlockSubTab === 'styles'
                    ? 'border-[#3858e9] text-[#1e1e1e]'
                    : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
                }`}
              >
                <Contrast className="w-4 h-4" />
                <span>Styles</span>
              </button>
            </div>

            {activeBlockSubTab === 'content' && hasContentTab && (
              <div className="pt-1 space-y-3">
                <SpecializedBlockControls
                  block={selectedBlock}
                  inspectorSection="content"
                  onUpdateBlock={onUpdateBlock}
                  onUpdateContent={onUpdateBlockContent}
                  globalStyles={globalStyles}
                  onUpdateSiteIdentity={onUpdateSiteIdentity}
                  customFieldKeys={customFieldKeys}
                  templates={templates}
                  patterns={patterns}
                  onOpenTemplateEditor={onOpenTemplateEditor}
                  onCreateAndSelectTemplatePart={onCreateAndSelectTemplatePart}
                  onDetachPattern={onDetachPattern}
                  onEditPattern={onEditPattern}
                />
              </div>
            )}

            {activeBlockSubTab === 'settings' && (
              <>
                {/* Type-Specific Content / Settings Properties */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#757575]">Settings</span>
                    {isContainer && (selectedBlock.children?.length || 0) > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBlock(selectedBlock.id, { isContentOnly: !selectedBlock.isContentOnly })
                        }
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 transition ${
                          selectedBlock.isContentOnly
                            ? 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {selectedBlock.isContentOnly ? (
                          <>
                            <Unlock className="w-3 h-3" /> Edit Full Pattern
                          </>
                        ) : (
                          <>
                            <Lock className="w-3 h-3" /> Content-Only Lock
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <SpecializedBlockControls
                    block={selectedBlock}
                    inspectorSection={hasContentTab ? 'settings' : 'all'}
                    onUpdateBlock={onUpdateBlock}
                    onUpdateContent={onUpdateBlockContent}
                    globalStyles={globalStyles}
                    onUpdateSiteIdentity={onUpdateSiteIdentity}
                    customFieldKeys={customFieldKeys}
                    templates={templates}
                    patterns={patterns}
                    onOpenTemplateEditor={onOpenTemplateEditor}
                    onCreateAndSelectTemplatePart={onCreateAndSelectTemplatePart}
                    onDetachPattern={onDetachPattern}
                    onEditPattern={onEditPattern}
                  />
                </div>

                {/* Layout Settings */}
                {selectedBlock.layout && (
                  <LayoutControlsSection
                    key={selectedBlock.id}
                    block={selectedBlock}
                    onUpdateBlock={onUpdateBlock}
                    onTransformBlock={onTransformBlock}
                  />
                )}

                {/* Row Child Width Controls */}
                {parentBlock?.type === 'ROW' && (
                  <ChildWidthControls
                    key={`cw-${selectedBlock.id}`}
                    block={selectedBlock}
                    onUpdateBlock={onUpdateBlock}
                  />
                )}

                {/* Position Controls */}
                <PositionControlsSection
                  block={selectedBlock}
                  isRootBlock={findParentChain(doc.blocks, selectedBlock.id).length === 1}
                  activeDevice={device}
                  onUpdateBlockStyles={onUpdateBlockStyles}
                />

                {renderAdvancedAccordion()}
              </>
            )}

        {activeBlockSubTab === 'styles' && (
          <>
            {selectedBlock.type === 'BUTTON' && (
              <div className="px-4 pt-4 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Interactive State
                </div>
                <div className="flex flex-wrap gap-1">
                  {BUTTON_STATES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setButtonState(st.id);
                        if (buttonPreviewOn) {
                          setButtonPreview(selectedBlock.id, st.id === 'default' ? undefined : st.id);
                        }
                      }}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-semibold ${
                        buttonState === st.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
                <label className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700">
                  <span>Preview on canvas</span>
                  <input
                    type="checkbox"
                    disabled={buttonState === 'default'}
                    checked={buttonPreviewOn && buttonState !== 'default'}
                    onChange={(e) => {
                      const on = e.target.checked;
                      setButtonPreviewOn(on);
                      setButtonPreview(selectedBlock.id, on ? buttonState : undefined);
                    }}
                  />
                </label>
                {buttonState !== 'default' && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextStates = { ...(selectedBlock.buttonStates || {}) };
                      delete nextStates[buttonState];
                      onUpdateBlock(selectedBlock.id, { buttonStates: nextStates });
                    }}
                    className="text-[10px] font-semibold text-red-600 hover:underline"
                  >
                    Reset {BUTTON_STATES.find((s) => s.id === buttonState)?.label} state
                  </button>
                )}
              </div>
            )}
            <BlockStylesInspector
              key={`${selectedBlock.id}-${buttonState}`}
              selectedBlock={
                selectedBlock.type === 'BUTTON' && buttonState !== 'default'
                  ? {
                      ...selectedBlock,
                      styles: selectedBlock.buttonStates?.[buttonState] || {},
                    }
                  : selectedBlock
              }
              globalStyles={globalStyles}
              onUpdateBlockStyles={
                selectedBlock.type === 'BUTTON' && buttonState !== 'default'
                  ? (id, partial) => {
                      const current = selectedBlock.buttonStates?.[buttonState] || {};
                      onUpdateBlock(selectedBlock.id, {
                        buttonStates: {
                          ...(selectedBlock.buttonStates || {}),
                          [buttonState]: { ...current, ...partial },
                        },
                      });
                    }
                  : onUpdateBlockStyles
              }
              onApplyBlockStylesGlobally={onApplyBlockStylesGlobally}
            />
          </>
        )}
        {!isUnifiedPanel && activeBlockSubTab === 'styles' && renderAdvancedAccordion()}
          </>
        )}
      </div>
    );
  };

  return (
    <aside className="absolute inset-y-0 right-0 z-40 shadow-2xl xl:static xl:inset-auto xl:z-auto xl:shadow-none w-[88vw] max-w-[360px] sm:w-[310px] bg-white border-l border-[#e0e0e0] flex flex-col shrink-0 h-full overflow-hidden">
      {/* Clean WordPress Top Inspector Tabs: Page | Block */}
      <div className="h-11 px-3 border-b border-[#e0e0e0] flex items-center justify-between gap-2 bg-white shrink-0">
        <div className="flex items-center gap-5 h-full">
          <button
            type="button"
            onClick={() => onChangeTab('page')}
            className={`h-full px-0.5 text-xs font-medium border-b-2 transition ${
              activeTab === 'page'
                ? 'border-[#3858e9] text-[#1e1e1e]'
                : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
            }`}
          >
            {isTemplateMode ? 'Template' : 'Page'}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('block')}
            className={`h-full px-0.5 text-xs font-medium border-b-2 transition ${
              activeTab === 'block'
                ? 'border-[#3858e9] text-[#1e1e1e]'
                : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
            }`}
          >
            Block
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('styles')}
            className={`h-full px-0.5 text-xs font-medium border-b-2 transition inline-flex items-center gap-1 ${
              activeTab === 'styles'
                ? 'border-[#3858e9] text-[#1e1e1e]'
                : 'border-transparent text-[#757575] hover:text-[#1e1e1e]'
            }`}
          >
            <Contrast className="w-3.5 h-3.5" />
            Styles
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Close Inspector"
          className="p-1.5 rounded-[3px] text-[#757575] hover:text-[#1e1e1e] hover:bg-[#f0f0f0]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {activeTab === 'styles' ? (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{stylesPanel}</div>
      ) : (
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'page' ? (
          <PageSummaryAndSettingsPanel
            hiddenPanels={hiddenPanels}
            isTemplateMode={isTemplateMode}
            templateType={templateType}
            isDefaultTemplate={isDefaultTemplate}
            onChangeTemplateType={onChangeTemplateType}
            onChangeDefaultTemplate={onChangeDefaultTemplate}
            page={page}
            doc={doc}
            templates={templates}
            revisions={revisions}
            onUpdateDocument={onUpdateDocument}
            onRestoreRevision={onRestoreRevision}
            onOpenTemplateEditor={onOpenTemplateEditor}
            onCreateAndOpenTemplate={onCreateAndOpenTemplate}
            onPublishWithSchedule={onPublishWithSchedule}
            onSwitchToDraft={onSwitchToDraft}
            onMoveToTrash={onMoveToTrash}
          />
        ) : (
          renderBlockInspector()
        )}
      </div>
      )}
    </aside>
  );
};
