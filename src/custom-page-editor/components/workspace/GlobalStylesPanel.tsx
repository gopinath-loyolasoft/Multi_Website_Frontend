import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  FileImage,
  Globe,
  History,
  Layers,
  MoreVertical,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  CustomColorEntry,
  CustomFontSizePreset,
  CustomGradientEntry,
  CustomHomepageSettings,
  CustomPageStyleRevision,
  CustomPageStyles,
  CustomPageStylesElements,
  CustomSiteIdentity,
  EditorBlockStyles,
  EditorBlockType,
  GlobalElementStyle,
} from '../../types/customPageEditor.types';
import { DEFAULT_FONT_SIZE_PRESETS, STYLE_PRESETS } from '../../constants/stylePresets';
import { BLOCK_CATALOG } from '../../constants/blockCatalog';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { FileUploadInput } from '../../../UI_Componentes/ui/Form/FileUploadInput';
import { SiteIconField } from '../common/SiteIconField';
import { StyleBookModal } from './StyleBookModal';
import { FontLibraryModal, CustomFontItem } from './FontLibraryModal';
import { MediaLibraryModal } from './MediaLibraryModal';
import { ColorPopoverRow } from './inspectors/ColorPopoverControl';
import { UnitLengthInput } from './inspectors/UnitLengthInput';

export type GlobalStylesTab = 'theme' | 'elements' | 'blocks' | 'identity';

interface GlobalStylesPanelProps {
  globalStyles: CustomPageStyles | null;
  initialTab?: GlobalStylesTab;
  initialRevisionsMode?: boolean;
  onUpdated: (styles: CustomPageStyles) => void;
  onClose: () => void;
}

const ELEMENT_TARGETS: { key: keyof CustomPageStylesElements; label: string; hint: string }[] = [
  { key: 'text', label: 'Text (Base Body)', hint: 'Default paragraph & body copy' },
  { key: 'links', label: 'Links', hint: 'Hyperlinks and hover states across content' },
  { key: 'headings', label: 'Headings (All H1–H6)', hint: 'Shared heading appearance' },
  { key: 'h1', label: 'Heading H1', hint: 'Main display title' },
  { key: 'h2', label: 'Heading H2', hint: 'Major section heading' },
  { key: 'h3', label: 'Heading H3', hint: 'Subsection title' },
  { key: 'h4', label: 'Heading H4', hint: 'Card / small heading' },
  { key: 'h5', label: 'Heading H5', hint: 'Compact subheading' },
  { key: 'h6', label: 'Heading H6', hint: 'Micro heading / label' },
  { key: 'buttons', label: 'Buttons', hint: 'Default button appearance' },
  { key: 'captions', label: 'Captions', hint: 'Media figure captions' },
];

export const GlobalStylesPanel: React.FC<GlobalStylesPanelProps> = ({
  globalStyles,
  initialTab = 'theme',
  initialRevisionsMode = false,
  onUpdated,
  onClose,
}) => {
  const [panelTab, setPanelTab] = useState<GlobalStylesTab>(initialTab);

  useEffect(() => {
    setPanelTab(initialTab);
  }, [initialTab]);
  const [presetName, setPresetName] = useState(globalStyles?.activePresetName || 'College Default');
  const [palette, setPalette] = useState<Record<string, any>>((globalStyles?.palette as any) || {});
  const [typography, setTypography] = useState<Record<string, any>>(globalStyles?.typography || {});
  const [layout, setLayout] = useState<Record<string, any>>((globalStyles?.layout as any) || {});
  const [blocksDefaultStyles, setBlocksDefaultStyles] = useState<Record<string, EditorBlockStyles>>(
    globalStyles?.blocksDefaultStyles || {}
  );
  const [siteIdentity, setSiteIdentity] = useState<CustomSiteIdentity>(
    globalStyles?.siteIdentity || {}
  );
  const [homepageSettings, setHomepageSettings] = useState<CustomHomepageSettings>(
    globalStyles?.homepageSettings || { mode: 'DEFAULT', homepagePageId: null }
  );
  const [publishedNavPages, setPublishedNavPages] = useState<
    { id: string; slug: string; title: string }[]
  >([]);
  const [selectedElement, setSelectedElement] = useState<keyof CustomPageStylesElements>('headings');
  const [selectedBlockType, setSelectedBlockType] = useState<EditorBlockType>('BUTTON');
  const [blockSearch, setBlockSearch] = useState('');
  const [customCss, setCustomCss] = useState(globalStyles?.customCss || '');
  const [saving, setSaving] = useState(false);
  const [styleBookOpen, setStyleBookOpen] = useState(false);
  const [fontLibraryOpen, setFontLibraryOpen] = useState(false);
  const [bgMediaModalOpen, setBgMediaModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [revisionsMode, setRevisionsMode] = useState(initialRevisionsMode);

  useEffect(() => {
    setRevisionsMode(initialRevisionsMode);
  }, [initialRevisionsMode]);

  const filteredBlockTargets = useMemo(() => {
    const q = blockSearch.trim().toLowerCase();
    return q
      ? BLOCK_CATALOG.filter(
          (b) => b.label.toLowerCase().includes(q) || b.type.toLowerCase().includes(q)
        )
      : BLOCK_CATALOG;
  }, [blockSearch]);

  useEffect(() => {
    if (globalStyles) {
      setPresetName(globalStyles.activePresetName);
      setPalette((globalStyles.palette as any) || {});
      setTypography(globalStyles.typography || {});
      setLayout((globalStyles.layout as any) || {});
      setBlocksDefaultStyles(globalStyles.blocksDefaultStyles || {});
      setSiteIdentity(globalStyles.siteIdentity || {});
      setHomepageSettings(globalStyles.homepageSettings || { mode: 'DEFAULT', homepagePageId: null });
      setCustomCss(globalStyles.customCss || '');
    }
  }, [globalStyles]);

  useEffect(() => {
    if (panelTab !== 'identity') return;
    let active = true;
    customPageEditorApi
      .getPublishedNavList()
      .then((list) => {
        if (active) setPublishedNavPages(list || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [panelTab]);

  const handleSave = async () => {
    try {
      setSaving(true);
      const updated = await customPageEditorApi.updateGlobalStyles({
        activePresetName: presetName,
        palette,
        typography,
        layout,
        blocksDefaultStyles,
        siteIdentity,
        homepageSettings,
        customCss,
      });
      onUpdated(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    try {
      setSaving(true);
      const reset = await customPageEditorApi.resetGlobalStyles();
      onUpdated(reset);
      setMenuOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleApplyRevision = async (revId: string) => {
    try {
      setSaving(true);
      const restored = await customPageEditorApi.restoreStyleRevision(revId);
      onUpdated(restored);
      setRevisionsMode(false);
    } finally {
      setSaving(false);
    }
  };

  const handlePreviewRevision = (rev: CustomPageStyleRevision) => {
    setPresetName(rev.activePresetName);
    setPalette((rev.palette as any) || {});
    setTypography(rev.typography || {});
    setLayout((rev.layout as any) || {});
    setBlocksDefaultStyles(rev.blocksDefaultStyles || {});
    if (rev.siteIdentity) setSiteIdentity(rev.siteIdentity);
    setCustomCss(rev.customCss || '');
  };

  const elementsMap: CustomPageStylesElements = typography?.elements || {};
  const activeElementStyle: GlobalElementStyle = elementsMap[selectedElement] || {};
  const updateElementStyle = (partial: Partial<GlobalElementStyle>) => {
    setTypography((prev) => ({
      ...prev,
      elements: {
        ...(prev.elements || {}),
        [selectedElement]: {
          ...((prev.elements || {})[selectedElement] || {}),
          ...partial,
        },
      },
    }));
  };
  const styleRevisions = globalStyles?.revisions || [];

  const currentBlockDefault = blocksDefaultStyles[selectedBlockType] || {};
  const updateBlockDefault = (partial: Partial<EditorBlockStyles>) => {
    setBlocksDefaultStyles((prev) => ({
      ...prev,
      [selectedBlockType]: {
        ...(prev[selectedBlockType] || {}),
        ...partial,
      },
    }));
  };

  const draftPreviewStyles: CustomPageStyles = {
    id: globalStyles?.id || 'preview',
    activePresetName: presetName,
    palette: palette as any,
    typography,
    layout: layout as any,
    blocksDefaultStyles,
    siteIdentity,
    homepageSettings,
    customCss,
    updatedBy: globalStyles?.updatedBy || 'admin',
    updatedAt: globalStyles?.updatedAt || new Date().toISOString(),
  };

  return (
    <aside className="w-full bg-white flex flex-col flex-1 min-h-0 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50 relative">
        <div className="flex items-center gap-2 font-bold text-xs text-slate-900">
          <Palette className="w-4 h-4 text-blue-600" />
          <span>{revisionsMode ? 'Style Revisions' : 'Global Site Styles'}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setStyleBookOpen(true)}
            title="Open Style Book"
            className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-[11px] font-semibold text-slate-700 inline-flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Style Book
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              title="Styles Options"
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-1 w-48 rounded-xl bg-white border border-slate-200 shadow-lg py-1 z-30 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setRevisionsMode((v) => !v);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span className="inline-flex items-center gap-2 font-medium">
                      <History className="w-3.5 h-3.5 text-blue-600" />
                      {revisionsMode ? 'Back to Styles Editor' : 'Revision History'}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                      {styleRevisions.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={saving}
                    className="w-full px-3 py-2 text-left hover:bg-red-50 flex items-center gap-2 text-red-600 font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset to defaults
                  </button>
                </div>
              </>
            )}
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-200 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      {!revisionsMode && (
        <div className="px-2.5 py-2 border-b border-slate-200 grid grid-cols-4 gap-1 bg-slate-50/70">
          {[
            { id: 'theme', label: 'Theme', icon: Palette },
            { id: 'elements', label: 'Elements', icon: Type },
            { id: 'blocks', label: 'Blocks', icon: Layers },
            { id: 'identity', label: 'Identity', icon: Globe },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPanelTab(tab.id as any)}
                className={`py-1.5 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 transition ${
                  panelTab === tab.id
                    ? 'bg-white text-blue-600 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:bg-slate-200/50'
                }`}
              >
                <Icon className="w-3 h-3" /> {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
        {revisionsMode ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                Style Revision Timeline ({styleRevisions.length})
              </span>
              <button
                type="button"
                onClick={() => setRevisionsMode(false)}
                className="text-[11px] font-semibold text-blue-600 hover:underline"
              >
                Done
              </button>
            </div>
            {styleRevisions.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-center">
                No previous style revisions saved yet. Save Global Styles to create a snapshot.
              </div>
            ) : (
              <div className="space-y-2">
                {styleRevisions.map((rev) => (
                  <div key={rev.id} className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-800">
                          Rev #{rev.revisionNumber} · {rev.activePresetName}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {rev.note || 'Saved style state'}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {rev.updatedBy} · {new Date(rev.updatedAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <span
                          className="w-3 h-3 rounded-full border border-black/10"
                          style={{ backgroundColor: rev.palette?.primary || '#1d4ed8' }}
                        />
                        <span
                          className="w-3 h-3 rounded-full border border-black/10"
                          style={{ backgroundColor: rev.palette?.accent || '#f59e0b' }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handlePreviewRevision(rev)}
                        className="flex-1 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Load in Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyRevision(rev.id)}
                        disabled={saving}
                        className="flex-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {!revisionsMode && panelTab === 'elements' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                Select Global Element
              </label>
              <select
                value={selectedElement}
                onChange={(e) => setSelectedElement(e.target.value as keyof CustomPageStylesElements)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white font-semibold"
              >
                {ELEMENT_TARGETS.map((el) => (
                  <option key={el.key} value={el.key}>
                    {el.label}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400">
                {ELEMENT_TARGETS.find((e) => e.key === selectedElement)?.hint}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <ColorPopoverRow
                label="Text Color"
                value={activeElementStyle.color}
                palette={palette as any}
                onChangeSolid={(val) => updateElementStyle({ color: val })}
              />
              {selectedElement === 'links' && (
                <ColorPopoverRow
                  label="Link Hover Color"
                  value={activeElementStyle.linkHoverColor}
                  palette={palette as any}
                  onChangeSolid={(val) => updateElementStyle({ linkHoverColor: val })}
                />
              )}
              <ColorPopoverRow
                label="Background"
                value={activeElementStyle.backgroundColor}
                gradientValue={activeElementStyle.gradient}
                allowGradient
                palette={palette as any}
                onChangeSolid={(val) => updateElementStyle({ backgroundColor: val })}
                onChangeGradient={(grad) => updateElementStyle({ gradient: grad })}
              />

              <div className="space-y-1 pt-1">
                <label className="text-[11px] text-slate-600">Font Family</label>
                <select
                  value={activeElementStyle.fontFamily || ''}
                  onChange={(e) => updateElementStyle({ fontFamily: e.target.value || undefined })}
                  className="w-full px-2 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                >
                  <option value="">Theme Default</option>
                  <option value="Inter, system-ui, sans-serif">Inter / System Sans</option>
                  <option value="Georgia, Cambria, serif">Georgia Serif</option>
                  <option value="'Merriweather', Georgia, serif">Merriweather Serif</option>
                  <option value="'Poppins', system-ui, sans-serif">Poppins Modern</option>
                  {((typography.customFonts || []) as CustomFontItem[]).map((cf) => (
                    <option key={cf.name} value={`'${cf.name}', sans-serif`}>
                      {cf.name} (Custom)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <UnitLengthInput
                  label="Font Size"
                  compact
                  value={activeElementStyle.fontSize}
                  placeholder="2rem"
                  onChange={(val) => updateElementStyle({ fontSize: val })}
                />
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Font Weight</label>
                  <select
                    value={activeElementStyle.fontWeight || ''}
                    onChange={(e) => updateElementStyle({ fontWeight: e.target.value || undefined })}
                    className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  >
                    <option value="">Default</option>
                    <option value="300">Light (300)</option>
                    <option value="400">Regular (400)</option>
                    <option value="500">Medium (500)</option>
                    <option value="600">Semibold (600)</option>
                    <option value="700">Bold (700)</option>
                    <option value="800">Extrabold (800)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-slate-600">Font Style</label>
                  <select
                    value={activeElementStyle.fontStyle || 'normal'}
                    onChange={(e) => updateElementStyle({ fontStyle: e.target.value as any })}
                    className="w-full mt-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  >
                    <option value="normal">Normal</option>
                    <option value="italic">Italic</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-600">Decoration</label>
                  <select
                    value={activeElementStyle.textDecoration || 'none'}
                    onChange={(e) => updateElementStyle({ textDecoration: e.target.value })}
                    className="w-full mt-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  >
                    <option value="none">None</option>
                    <option value="underline">Underline</option>
                    <option value="line-through">Strikethrough</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-slate-600">Line Height</label>
                  <input
                    type="text"
                    placeholder="e.g. 1.25"
                    value={activeElementStyle.lineHeight || ''}
                    onChange={(e) => updateElementStyle({ lineHeight: e.target.value || undefined })}
                    className="w-full mt-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  />
                </div>
                <UnitLengthInput
                  label="Letter Spacing"
                  compact
                  allowNegative
                  value={activeElementStyle.letterSpacing}
                  placeholder="0px"
                  onChange={(val) => updateElementStyle({ letterSpacing: val })}
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-600">Letter Case</label>
                <select
                  value={activeElementStyle.textTransform || 'none'}
                  onChange={(e) => updateElementStyle({ textTransform: e.target.value as any })}
                  className="w-full mt-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                >
                  <option value="none">Normal</option>
                  <option value="uppercase">UPPERCASE</option>
                  <option value="lowercase">lowercase</option>
                  <option value="capitalize">Capitalize</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {!revisionsMode && panelTab === 'theme' && (
          <>
            {/* Presets */}
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Style Variations</div>
              <div className="grid grid-cols-2 gap-2">
                {STYLE_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setPresetName(preset.name);
                      setPalette(preset.palette as any);
                      setTypography((t) => ({ ...t, headingFont: preset.headingFont, bodyFont: preset.bodyFont }));
                    }}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      presetName === preset.name
                        ? 'border-blue-600 bg-blue-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1.5">
                      <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: preset.palette.primary }} />
                      <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: preset.palette.accent }} />
                      <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ backgroundColor: preset.palette.background }} />
                    </div>
                    <div className="font-semibold text-[11px] text-slate-800 truncate">{preset.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="space-y-2.5">
              <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Palette Colors</div>
              {([
                { key: 'background', label: 'Base' },
                { key: 'text', label: 'Contrast' },
                { key: 'primary', label: 'Accent' },
                { key: 'surface', label: 'Surface' },
                { key: 'secondary', label: 'Border' },
                { key: 'accent', label: 'Highlight' },
              ] as const).map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-700">{label}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={palette[key] || '#1d4ed8'}
                      onChange={(e) => setPalette((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-7 h-7 rounded border border-slate-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={palette[key] || ''}
                      onChange={(e) => setPalette((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-20 px-2 py-1 rounded border border-slate-200 font-mono text-[11px]"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Colors & Custom Gradients */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Custom Palette Colors</span>
                <button
                  type="button"
                  onClick={() => {
                    const existing: CustomColorEntry[] = palette.customColors || [];
                    setPalette((prev) => ({
                      ...prev,
                      customColors: [
                        ...existing,
                        { id: `c_${Date.now()}`, name: `Brand ${existing.length + 1}`, color: '#2563eb' },
                      ],
                    }));
                  }}
                  className="text-[10px] font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> Add Color
                </button>
              </div>
              {((palette.customColors || []) as CustomColorEntry[]).map((cc, idx) => (
                <div key={cc.id} className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={cc.color}
                    onChange={(e) => {
                      const next = [...(palette.customColors || [])];
                      next[idx] = { ...cc, color: e.target.value };
                      setPalette((prev) => ({ ...prev, customColors: next }));
                    }}
                    className="w-6 h-6 rounded border border-slate-200 shrink-0"
                  />
                  <input
                    type="text"
                    value={cc.name}
                    onChange={(e) => {
                      const next = [...(palette.customColors || [])];
                      next[idx] = { ...cc, name: e.target.value };
                      setPalette((prev) => ({ ...prev, customColors: next }));
                    }}
                    className="flex-1 min-w-0 px-2 py-1 rounded border border-slate-200 text-[10px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPalette((prev) => ({
                        ...prev,
                        customColors: (prev.customColors || []).filter((_: any, i: number) => i !== idx),
                      }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}

              <div className="flex items-center justify-between pt-2">
                <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Custom Gradients</span>
                <button
                  type="button"
                  onClick={() => {
                    const existing: CustomGradientEntry[] = palette.customGradients || [];
                    setPalette((prev) => ({
                      ...prev,
                      customGradients: [
                        ...existing,
                        {
                          id: `g_${Date.now()}`,
                          name: `Gradient ${existing.length + 1}`,
                          gradient: 'linear-gradient(135deg, #1d4ed8 0%, #7c3aed 100%)',
                        },
                      ],
                    }));
                  }}
                  className="text-[10px] font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> Add Gradient
                </button>
              </div>
              {((palette.customGradients || []) as CustomGradientEntry[]).map((cg, idx) => (
                <div key={cg.id} className="flex items-center gap-1.5">
                  <span
                    className="w-6 h-6 rounded border border-black/10 shrink-0"
                    style={{ backgroundImage: cg.gradient }}
                  />
                  <input
                    type="text"
                    value={cg.name}
                    onChange={(e) => {
                      const next = [...(palette.customGradients || [])];
                      next[idx] = { ...cg, name: e.target.value };
                      setPalette((prev) => ({ ...prev, customGradients: next }));
                    }}
                    className="w-24 px-1.5 py-1 rounded border border-slate-200 text-[10px]"
                  />
                  <input
                    type="text"
                    value={cg.gradient}
                    onChange={(e) => {
                      const next = [...(palette.customGradients || [])];
                      next[idx] = { ...cg, gradient: e.target.value };
                      setPalette((prev) => ({ ...prev, customGradients: next }));
                    }}
                    className="flex-1 min-w-0 px-1.5 py-1 rounded border border-slate-200 font-mono text-[10px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPalette((prev) => ({
                        ...prev,
                        customGradients: (prev.customGradients || []).filter((_: any, i: number) => i !== idx),
                      }))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Typography & Font Size Presets */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Typography &amp; Scale</div>
                <button
                  type="button"
                  onClick={() => setFontLibraryOpen(true)}
                  className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                >
                  <Type className="w-3 h-3" /> Manage Fonts
                </button>
              </div>
              <div className="space-y-1">
                <label className="text-slate-600 font-medium">Heading Font</label>
                <select
                  value={typography.headingFont || ''}
                  onChange={(e) => setTypography((prev) => ({ ...prev, headingFont: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Inter, system-ui, sans-serif">Inter / System Sans</option>
                  <option value="Georgia, Cambria, serif">Georgia Serif</option>
                  <option value="'Merriweather', Georgia, serif">Merriweather Serif</option>
                  <option value="'Poppins', system-ui, sans-serif">Poppins Modern</option>
                  {((typography.customFonts || []) as CustomFontItem[]).map((cf) => (
                    <option key={cf.name} value={`'${cf.name}', sans-serif`}>
                      {cf.name} (Custom)
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-600 font-medium">Body Font</label>
                <select
                  value={typography.bodyFont || ''}
                  onChange={(e) => setTypography((prev) => ({ ...prev, bodyFont: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="Inter, system-ui, sans-serif">Inter / System Sans</option>
                  <option value="Georgia, Cambria, serif">Georgia Serif</option>
                  <option value="'Merriweather', Georgia, serif">Merriweather Serif</option>
                  <option value="'Poppins', system-ui, sans-serif">Poppins Modern</option>
                  {((typography.customFonts || []) as CustomFontItem[]).map((cf) => (
                    <option key={cf.name} value={`'${cf.name}', sans-serif`}>
                      {cf.name} (Custom)
                    </option>
                  ))}
                </select>
              </div>

              {/* WordPress Font Size Presets (S / M / L / XL / XXL) */}
              <div className="space-y-1.5">
                <label className="text-slate-600 font-medium">Font Size Presets (S–XXL)</label>
                <div className="grid grid-cols-5 gap-1">
                  {((typography.fontSizePresets?.length
                    ? typography.fontSizePresets
                    : DEFAULT_FONT_SIZE_PRESETS) as CustomFontSizePreset[]).map((preset, idx) => (
                    <div key={preset.slug} className="space-y-0.5 text-center">
                      <span className="text-[9px] font-bold text-slate-400">{preset.shortLabel}</span>
                      <input
                        type="text"
                        value={preset.size}
                        onChange={(e) => {
                          const baseList: CustomFontSizePreset[] = typography.fontSizePresets?.length
                            ? [...typography.fontSizePresets]
                            : DEFAULT_FONT_SIZE_PRESETS.map((d) => ({ ...d }));
                          baseList[idx] = { ...baseList[idx], size: e.target.value };
                          setTypography((prev) => ({ ...prev, fontSizePresets: baseList }));
                        }}
                        className="w-full px-1 py-1 rounded border border-slate-200 text-center text-[10px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Global Layout & Site Background */}
            <div className="space-y-2.5 pt-2 border-t border-slate-200">
              <div className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Layout &amp; Site Background</div>
              <div className="text-[10px] text-slate-400">
                Theme defaults: Content width 640px · Wide width 1280px
              </div>
              <div className="grid grid-cols-2 gap-2">
                <UnitLengthInput
                  label="Content Width"
                  compact
                  value={layout.contentSize || '640px'}
                  onChange={(val) => setLayout((prev) => ({ ...prev, contentSize: val || '640px' }))}
                />
                <UnitLengthInput
                  label="Wide Width"
                  compact
                  value={layout.wideSize || '1280px'}
                  onChange={(val) => setLayout((prev) => ({ ...prev, wideSize: val || '1280px' }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <UnitLengthInput
                  label="Block Spacing"
                  compact
                  value={layout.blockGap || '24px'}
                  onChange={(val) => setLayout((prev) => ({ ...prev, blockGap: val || '24px' }))}
                />
                <UnitLengthInput
                  label="Site Padding X"
                  compact
                  value={layout.padding?.left}
                  placeholder="0px"
                  onChange={(val) =>
                    setLayout((prev) => ({
                      ...prev,
                      padding: { ...prev.padding, left: val, right: val },
                    }))
                  }
                />
              </div>

              <button
                type="button"
                onClick={() => setBgMediaModalOpen(true)}
                className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5"
              >
                <FileImage className="w-3.5 h-3.5 text-blue-600" />
                {layout.backgroundImage?.url ? 'Change Site Background Image' : 'Add Site Background Image'}
              </button>
              <FileUploadInput
                label="Site Background URL"
                value={layout.backgroundImage?.url || ''}
                accept="image/*"
                onChange={(url) =>
                  setLayout((prev) => ({
                    ...prev,
                    backgroundImage: url ? { ...prev.backgroundImage, url } : undefined,
                  }))
                }
              />
            </div>

            {/* Site Custom CSS */}
            <div className="space-y-1">
              <label className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Site Custom CSS</label>
              <textarea
                value={customCss}
                onChange={(e) => setCustomCss(e.target.value)}
                rows={4}
                placeholder=".custom-highlight { border-left: 4px solid #1d4ed8; }"
                className="w-full p-2.5 rounded-lg border border-slate-200 font-mono text-[11px]"
              />
            </div>
          </>
        )}

        {!revisionsMode && panelTab === 'blocks' && (
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                Customize Block Defaults ({BLOCK_CATALOG.length})
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Search all blocks..."
                  value={blockSearch}
                  onChange={(e) => setBlockSearch(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                />
              </div>
              <select
                value={selectedBlockType}
                onChange={(e) => setSelectedBlockType(e.target.value as EditorBlockType)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-200 bg-white font-semibold"
              >
                {filteredBlockTargets.map((bt) => (
                  <option key={bt.type} value={bt.type}>
                    {bt.label} ({bt.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="font-bold text-slate-700 text-[11px]">
                Global Defaults · {selectedBlockType}
              </div>

              <ColorPopoverRow
                label="Text Color"
                value={currentBlockDefault.color?.text}
                palette={palette as any}
                onChangeSolid={(val) =>
                  updateBlockDefault({ color: { ...currentBlockDefault.color, text: val } })
                }
              />
              <ColorPopoverRow
                label="Background"
                value={currentBlockDefault.color?.background}
                gradientValue={currentBlockDefault.color?.gradient}
                allowGradient
                palette={palette as any}
                onChangeSolid={(val) =>
                  updateBlockDefault({ color: { ...currentBlockDefault.color, background: val } })
                }
                onChangeGradient={(grad) =>
                  updateBlockDefault({ color: { ...currentBlockDefault.color, gradient: grad } })
                }
              />

              <div className="grid grid-cols-2 gap-2">
                <UnitLengthInput
                  label="Font Size"
                  compact
                  value={currentBlockDefault.typography?.fontSize}
                  placeholder="16px"
                  onChange={(val) =>
                    updateBlockDefault({
                      typography: { ...currentBlockDefault.typography, fontSize: val },
                    })
                  }
                />
                <UnitLengthInput
                  label="Corner Radius"
                  compact
                  value={currentBlockDefault.border?.radius}
                  placeholder="12px"
                  onChange={(val) =>
                    updateBlockDefault({
                      border: { ...currentBlockDefault.border, radius: val },
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <UnitLengthInput
                  label="Padding V (T/B)"
                  compact
                  value={currentBlockDefault.dimensions?.padding?.top}
                  placeholder="0px"
                  onChange={(val) =>
                    updateBlockDefault({
                      dimensions: {
                        ...currentBlockDefault.dimensions,
                        padding: {
                          ...currentBlockDefault.dimensions?.padding,
                          top: val,
                          bottom: val,
                        },
                      },
                    })
                  }
                />
                <UnitLengthInput
                  label="Padding H (L/R)"
                  compact
                  value={currentBlockDefault.dimensions?.padding?.left}
                  placeholder="0px"
                  onChange={(val) =>
                    updateBlockDefault({
                      dimensions: {
                        ...currentBlockDefault.dimensions,
                        padding: {
                          ...currentBlockDefault.dimensions?.padding,
                          left: val,
                          right: val,
                        },
                      },
                    })
                  }
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setBlocksDefaultStyles((prev) => {
                    const next = { ...prev };
                    delete next[selectedBlockType];
                    return next;
                  })
                }
                className="text-[11px] font-semibold text-red-600 hover:underline pt-1"
              >
                Clear {selectedBlockType} global overrides
              </button>
            </div>
          </div>
        )}

        {!revisionsMode && panelTab === 'identity' && (
          <div className="space-y-3.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Custom Site Title</label>
              <input
                type="text"
                placeholder="Overrides Site Title block text"
                value={siteIdentity.siteTitle || ''}
                onChange={(e) => setSiteIdentity((s) => ({ ...s, siteTitle: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700">Site Tagline</label>
              <input
                type="text"
                placeholder="e.g. Empowering Future Leaders"
                value={siteIdentity.siteTagline || ''}
                onChange={(e) => setSiteIdentity((s) => ({ ...s, siteTagline: e.target.value }))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
              />
            </div>

            <FileUploadInput
              label="Custom Site Logo"
              value={siteIdentity.logoUrl || ''}
              accept="image/*"
              onChange={(url) =>
                setSiteIdentity((s) => ({
                  ...s,
                  logoUrl: url,
                  ...(s.useLogoAsIcon ? { siteIconUrl: url } : {}),
                }))
              }
            />

            <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
              <span className="font-semibold text-slate-700">Use Logo as Site Icon (Favicon)</span>
              <input
                type="checkbox"
                checked={Boolean(siteIdentity.useLogoAsIcon)}
                onChange={(e) =>
                  setSiteIdentity((s) => ({
                    ...s,
                    useLogoAsIcon: e.target.checked,
                    siteIconUrl: e.target.checked ? s.logoUrl || '' : s.siteIconUrl || '',
                  }))
                }
              />
            </label>

            {!siteIdentity.useLogoAsIcon && (
              <SiteIconField
                label="Dedicated Site Icon (Favicon)"
                value={siteIdentity.siteIconUrl || ''}
                siteTitle={siteIdentity.siteTitle || 'College Portal'}
                onChange={(url) => setSiteIdentity((s) => ({ ...s, siteIconUrl: url }))}
              />
            )}

            <div className="pt-3 border-t border-slate-200 space-y-2">
              <label className="font-bold text-slate-700 block">Homepage &amp; Reading Display</label>
              <label className="flex items-start gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="cpe_gs_homepage_mode"
                  checked={homepageSettings.mode !== 'STATIC_PAGE'}
                  onChange={() =>
                    setHomepageSettings((s) => ({ ...s, mode: 'DEFAULT', homepagePageId: null }))
                  }
                  className="mt-0.5"
                />
                <div>
                  <div className="font-semibold text-slate-800">Standard College Homepage</div>
                  <div className="text-[10px] text-slate-500">Default portal home layout</div>
                </div>
              </label>

              <label className="flex items-start gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="radio"
                  name="cpe_gs_homepage_mode"
                  checked={homepageSettings.mode === 'STATIC_PAGE'}
                  onChange={() => setHomepageSettings((s) => ({ ...s, mode: 'STATIC_PAGE' }))}
                  className="mt-0.5"
                />
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="font-semibold text-slate-800">Static Custom Page</div>
                  {homepageSettings.mode === 'STATIC_PAGE' && (
                    <select
                      value={homepageSettings.homepagePageId || ''}
                      onChange={(e) =>
                        setHomepageSettings((s) => ({
                          ...s,
                          homepagePageId: e.target.value || null,
                        }))
                      }
                      className="w-full px-2 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                    >
                      <option value="">-- Select a published page --</option>
                      {publishedNavPages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} (/{p.slug})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </label>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-200/70 text-xs font-semibold inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Global Styles'}
        </button>
      </div>

      <StyleBookModal
        open={styleBookOpen}
        globalStyles={draftPreviewStyles}
        onSelectBlockType={(bt) => {
          setSelectedBlockType(bt);
          setPanelTab('blocks');
        }}
        onClose={() => setStyleBookOpen(false)}
      />

      <FontLibraryModal
        open={fontLibraryOpen}
        customFonts={(typography.customFonts || []) as CustomFontItem[]}
        onChangeCustomFonts={(fonts) => setTypography((prev) => ({ ...prev, customFonts: fonts }))}
        onClose={() => setFontLibraryOpen(false)}
      />

      <MediaLibraryModal
        open={bgMediaModalOpen}
        onClose={() => setBgMediaModalOpen(false)}
        onSelectMedia={(url) => {
          setLayout((prev) => ({
            ...prev,
            backgroundImage: { ...(prev.backgroundImage || {}), url },
          }));
          setBgMediaModalOpen(false);
        }}
      />
    </aside>
  );
};
