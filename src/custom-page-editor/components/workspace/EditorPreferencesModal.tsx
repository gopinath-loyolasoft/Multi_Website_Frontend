import React, { useState } from 'react';
import { Sliders, X, AlertTriangle, Save, Search, RotateCcw } from 'lucide-react';
import { BLOCK_CATALOG, BLOCK_CATEGORIES } from '../../constants/blockCatalog';
import { EditorBlockType } from '../../types/customPageEditor.types';

export type RightPanelSectionKey =
  | 'template'
  | 'excerpt'
  | 'featuredImage'
  | 'discussion'
  | 'pageAttributes'
  | 'revisions'
  | 'customCss';

export type EditorAppearanceTheme = 'light' | 'dark' | 'system';

export interface EditorUiPreferences {
  alwaysOpenListView: boolean;
  showButtonLabels: boolean;
  showMostUsedBlocks: boolean;
  includePrePublishChecklist: boolean;
  showBlockBreadcrumbs: boolean;
  useThemeStyles: boolean;
  distinguishGroups: boolean;
  showRichPreviews: boolean;
  showDirectorySuggestions: boolean;
  appearanceTheme: EditorAppearanceTheme;
  reduceMotion: boolean;
  highContrastFocus: boolean;
  hiddenBlockTypes: EditorBlockType[];
  hiddenRightPanels: RightPanelSectionKey[];
}

interface EditorPreferencesModalProps {
  open: boolean;
  customFieldsEnabled: boolean;
  distractionFree?: boolean;
  spotlightMode?: boolean;
  topToolbarMode?: boolean;
  preferences: EditorUiPreferences;
  isDirty: boolean;
  onClose: () => void;
  onUpdatePreferences: (next: EditorUiPreferences) => void;
  onToggleDistractionFree?: () => void;
  onToggleSpotlightMode?: () => void;
  onToggleTopToolbar?: () => void;
  onApplyCustomFieldsPreference: (enabled: boolean, saveBeforeReload: boolean) => Promise<void> | void;
}

export const EditorPreferencesModal: React.FC<EditorPreferencesModalProps> = ({
  open,
  customFieldsEnabled,
  distractionFree = false,
  spotlightMode = false,
  topToolbarMode = false,
  preferences,
  isDirty,
  onClose,
  onUpdatePreferences,
  onToggleDistractionFree,
  onToggleSpotlightMode,
  onToggleTopToolbar,
  onApplyCustomFieldsPreference,
}) => {
  const [tab, setTab] = useState<'general' | 'appearance' | 'accessibility' | 'blocks' | 'panels'>('general');
  const [draftCustomFields, setDraftCustomFields] = useState(customFieldsEnabled);
  const [blockSearch, setBlockSearch] = useState('');
  const [applying, setApplying] = useState(false);

  if (!open) return null;

  const hasChanged = draftCustomFields !== customFieldsEnabled;
  const hiddenSet = new Set(preferences.hiddenBlockTypes);
  const q = blockSearch.trim().toLowerCase();

  const toggleHiddenBlock = (type: EditorBlockType) => {
    const nextHidden = hiddenSet.has(type)
      ? preferences.hiddenBlockTypes.filter((t) => t !== type)
      : [...preferences.hiddenBlockTypes, type];
    onUpdatePreferences({ ...preferences, hiddenBlockTypes: nextHidden });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-xl bg-white border border-[#e0e0e0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 border-b border-[#e0e0e0] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2 font-semibold text-[#1e1e1e] text-sm">
            <Sliders className="w-4 h-4 text-[#3858e9]" /> Preferences
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#f0f0f0] text-[#757575] hover:text-[#1e1e1e]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 flex-1 min-h-0 overflow-hidden text-xs">
          {/* Left Preferences Navigation */}
          <div className="col-span-1 border-r border-[#e0e0e0] bg-[#f9f9f9] p-2.5 space-y-1">
            {(
              [
                { id: 'general', label: 'General' },
                { id: 'appearance', label: 'Appearance' },
                { id: 'accessibility', label: 'Accessibility' },
                { id: 'blocks', label: 'Blocks' },
                { id: 'panels', label: 'Panels' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full text-left px-3 py-2 rounded-[3px] font-medium transition ${
                  tab === item.id
                    ? 'bg-[#1e1e1e] text-white'
                    : 'text-[#1e1e1e] hover:bg-[#ececec]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right Preferences Body */}
          <div className="col-span-2 p-5 space-y-4 overflow-y-auto">
            {tab === 'general' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-[#1e1e1e] text-sm">Appearance &amp; Interface</h4>
                  <p className="text-[11px] text-[#757575] mt-0.5">
                    Customize WordPress-style workspace defaults.
                  </p>
                </div>

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Include pre-publish checklist</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Review Visibility, Schedule timing, and Excerpt before publishing live.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.includePrePublishChecklist}
                    onChange={(e) =>
                      onUpdatePreferences({
                        ...preferences,
                        includePrePublishChecklist: e.target.checked,
                      })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Always open List View</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Opens the Document Overview (List View) automatically when opening pages.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.alwaysOpenListView}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, alwaysOpenListView: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                {onToggleDistractionFree && (
                  <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                    <div>
                      <div className="font-semibold text-[#1e1e1e]">Distraction free</div>
                      <div className="text-[11px] text-[#757575] mt-0.5">
                        Hide top toolbar, sidebars, and breadcrumbs for focused writing.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={distractionFree}
                      onChange={onToggleDistractionFree}
                      className="mt-1 w-4 h-4 accent-[#3858e9]"
                    />
                  </label>
                )}

                {onToggleSpotlightMode && (
                  <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                    <div>
                      <div className="font-semibold text-[#1e1e1e]">Spotlight mode</div>
                      <div className="text-[11px] text-[#757575] mt-0.5">
                        Focus on one block at a time by dimming surrounding blocks.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={spotlightMode}
                      onChange={onToggleSpotlightMode}
                      className="mt-1 w-4 h-4 accent-[#3858e9]"
                    />
                  </label>
                )}

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Show button text labels</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Display descriptive text instead of icons in the Top Toolbar and Pinned Block Toolbar.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showButtonLabels}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, showButtonLabels: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Display block breadcrumbs</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Show parent block breadcrumbs along the bottom of the canvas.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showBlockBreadcrumbs}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, showBlockBreadcrumbs: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Use theme styles</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Apply college site colors &amp; typography inside the visual canvas.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.useThemeStyles}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, useThemeStyles: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                {onToggleTopToolbar && (
                  <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                    <div>
                      <div className="font-semibold text-[#1e1e1e]">Top toolbar</div>
                      <div className="text-[11px] text-[#757575] mt-0.5">
                        Pin the block toolbar to the top of the editor.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={topToolbarMode}
                      onChange={onToggleTopToolbar}
                      className="mt-1 w-4 h-4 accent-[#3858e9]"
                    />
                  </label>
                )}

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Distinguish containers &amp; groups</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Visually distinguish container and group blocks on the canvas.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.distinguishGroups}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, distinguishGroups: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Show rich block hover previews</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Show rich previews when hovering over blocks in the inserter.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showRichPreviews}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, showRichPreviews: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Show Block Directory suggestions</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Display Block Directory add-on suggestions in the inserter.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showDirectorySuggestions}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, showDirectorySuggestions: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>
              </div>
            )}

            {tab === 'appearance' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-[#1e1e1e] text-sm">Editor appearance</h4>
                  <p className="text-[11px] text-[#757575] mt-0.5">
                    Choose how the editor chrome looks. Does not change public site styles.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['light', 'dark', 'system'] as const).map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => onUpdatePreferences({ ...preferences, appearanceTheme: theme })}
                      className={`px-3 py-2 rounded border text-xs font-medium capitalize ${
                        preferences.appearanceTheme === theme
                          ? 'bg-[#1e1e1e] text-white border-[#1e1e1e]'
                          : 'bg-white text-[#1e1e1e] border-[#e0e0e0] hover:bg-[#f9f9f9]'
                      }`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'accessibility' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-[#1e1e1e] text-sm">Accessibility</h4>
                  <p className="text-[11px] text-[#757575] mt-0.5">
                    Reduce motion and improve focus visibility.
                  </p>
                </div>
                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Reduce motion</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Disable UI transitions and animations.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.reduceMotion}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, reduceMotion: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>
                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Always show keyboard focus outlines</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Keep focus rings visible for keyboard navigation.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.highContrastFocus}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, highContrastFocus: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>
                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Show button text labels</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Display descriptive text instead of icons.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showButtonLabels}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, showButtonLabels: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>
              </div>
            )}

            {tab === 'blocks' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-[#1e1e1e] text-sm">Block Inserter</h4>
                  <p className="text-[11px] text-[#757575] mt-0.5">
                    Control Most Used suggestions and hide unused blocks from the Block Inserter.
                  </p>
                </div>

                <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] cursor-pointer">
                  <div>
                    <div className="font-semibold text-[#1e1e1e]">Show most used blocks</div>
                    <div className="text-[11px] text-[#757575] mt-0.5">
                      Display your most frequently inserted blocks at the top of the Blocks tab.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.showMostUsedBlocks}
                    onChange={(e) =>
                      onUpdatePreferences({ ...preferences, showMostUsedBlocks: e.target.checked })
                    }
                    className="mt-1 w-4 h-4 accent-[#3858e9]"
                  />
                </label>

                <div className="space-y-2.5 pt-2 border-t border-[#e0e0e0]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1e1e1e]">Visible blocks</span>
                    {preferences.hiddenBlockTypes.length > 0 && (
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="text-[#757575]">
                          {preferences.hiddenBlockTypes.length} hidden
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePreferences({ ...preferences, hiddenBlockTypes: [] })
                          }
                          className="text-[#3858e9] hover:underline font-medium inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" /> Reset
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#757575] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={blockSearch}
                      onChange={(e) => setBlockSearch(e.target.value)}
                      placeholder="Search blocks to show/hide..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-[3px] border border-[#8c8f94] focus:border-[#3858e9] outline-none"
                    />
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
                    {BLOCK_CATEGORIES.map((category) => {
                      const items = BLOCK_CATALOG.filter(
                        (b) =>
                          !b.isChildOnly &&
                          b.category === category &&
                          (!q ||
                            b.label.toLowerCase().includes(q) ||
                            b.keywords.some((k) => k.toLowerCase().includes(q)))
                      );
                      if (items.length === 0) return null;
                      return (
                        <div key={category} className="space-y-1">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#757575]">
                            {category}
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            {items.map((item) => (
                              <label
                                key={item.type}
                                className="flex items-center gap-2 px-2 py-1 rounded hover:bg-[#f0f0f0] cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={!hiddenSet.has(item.type)}
                                  onChange={() => toggleHiddenBlock(item.type)}
                                  className="w-3.5 h-3.5 accent-[#3858e9]"
                                />
                                <span className="truncate text-[#1e1e1e]">{item.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'panels' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-[#1e1e1e] text-sm">Document settings</h4>
                  <p className="text-[11px] text-[#757575] mt-0.5">
                    Choose which panels appear in the right Page Settings sidebar.
                  </p>
                </div>

                <div className="space-y-1.5">
                  {(
                    [
                      { key: 'template', label: 'Page Template' },
                      { key: 'excerpt', label: 'Excerpt / Summary' },
                      { key: 'featuredImage', label: 'Featured Image & SEO' },
                      { key: 'discussion', label: 'Discussion' },
                      { key: 'pageAttributes', label: 'Page Attributes' },
                      { key: 'customCss', label: 'Page Custom CSS' },
                      { key: 'revisions', label: 'Revisions History' },
                    ] as const
                  ).map((panel) => {
                    const isVisible = !preferences.hiddenRightPanels.includes(panel.key);
                    return (
                      <label
                        key={panel.key}
                        className="flex items-center justify-between gap-3 px-3 py-2 rounded border border-[#e0e0e0] hover:bg-[#f9f9f9] cursor-pointer"
                      >
                        <span className="font-medium text-[#1e1e1e]">{panel.label}</span>
                        <input
                          type="checkbox"
                          checked={isVisible}
                          onChange={(e) => {
                            const nextHidden = e.target.checked
                              ? preferences.hiddenRightPanels.filter((k) => k !== panel.key)
                              : [...preferences.hiddenRightPanels, panel.key];
                            onUpdatePreferences({ ...preferences, hiddenRightPanels: nextHidden });
                          }}
                          className="w-4 h-4 accent-[#3858e9]"
                        />
                      </label>
                    );
                  })}
                </div>

                <div className="space-y-2.5 pt-2 border-t border-[#e0e0e0]">
                  <h4 className="font-semibold text-[#1e1e1e] text-xs uppercase tracking-wider text-[#757575]">
                    Additional
                  </h4>
                  <label className="flex items-start justify-between gap-3 p-3 rounded border border-[#e0e0e0] bg-[#f9f9f9] cursor-pointer">
                    <div>
                      <div className="font-semibold text-[#1e1e1e]">Custom fields</div>
                      <div className="text-[11px] text-[#757575] mt-0.5">
                        Show the key/value Custom Fields meta box below the canvas. Use the <strong>Custom Fields</strong> block or <code className="font-mono">[custom_field key=&quot;...&quot;]</code> to render values.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={draftCustomFields}
                      onChange={(e) => setDraftCustomFields(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#3858e9]"
                    />
                  </label>

                  {hasChanged && (
                    <div className="p-3 rounded bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2 text-[11px]">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        {isDirty
                          ? 'Applying Custom fields preference saves your draft first and updates the canvas.'
                          : 'Click Apply & Save below to update the Custom Fields meta panel.'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-[#e0e0e0] bg-[#f9f9f9] flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-[3px] text-xs font-medium text-[#1e1e1e] hover:bg-[#ececec]"
          >
            Done
          </button>
          {hasChanged && (
            <button
              type="button"
              disabled={applying}
              onClick={async () => {
                try {
                  setApplying(true);
                  await onApplyCustomFieldsPreference(draftCustomFields, true);
                  onClose();
                } finally {
                  setApplying(false);
                }
              }}
              className="px-4 py-1.5 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {applying ? 'Applying...' : 'Apply & Save'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
