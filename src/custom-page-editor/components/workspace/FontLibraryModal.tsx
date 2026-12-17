import React, { useState } from 'react';
import { Type, Upload, Globe, Check, Trash2, Search, X, Plus } from 'lucide-react';

export interface CustomFontItem {
  name: string;
  url: string;
  weight?: string;
}

interface FontLibraryModalProps {
  open: boolean;
  customFonts: CustomFontItem[];
  onChangeCustomFonts: (fonts: CustomFontItem[]) => void;
  onClose: () => void;
}

const SYSTEM_FONTS = [
  { name: 'Inter / System Sans', family: 'Inter, system-ui, sans-serif', variants: 'Regular, Bold' },
  { name: 'Georgia Serif', family: 'Georgia, Cambria, serif', variants: 'Regular, Italic, Bold' },
  { name: 'Merriweather Serif', family: "'Merriweather', Georgia, serif", variants: 'Regular, 700' },
  { name: 'Poppins Modern', family: "'Poppins', system-ui, sans-serif", variants: '400, 600, 700' },
];

const GOOGLE_FONT_CATALOG: { name: string; category: string; weights: string }[] = [
  { name: 'Lora', category: 'Serif', weights: '400;600;700' },
  { name: 'Playfair Display', category: 'Display', weights: '500;700;800' },
  { name: 'Roboto', category: 'Sans Serif', weights: '400;500;700' },
  { name: 'Open Sans', category: 'Sans Serif', weights: '400;600;700' },
  { name: 'Lato', category: 'Sans Serif', weights: '400;700;900' },
  { name: 'Montserrat', category: 'Sans Serif', weights: '400;600;700' },
  { name: 'Source Serif 4', category: 'Serif', weights: '400;600;700' },
  { name: 'Nunito', category: 'Sans Serif', weights: '400;600;700' },
  { name: 'Oswald', category: 'Display', weights: '500;700' },
  { name: 'Dancing Script', category: 'Handwriting', weights: '500;700' },
  { name: 'JetBrains Mono', category: 'Monospace', weights: '400;600;700' },
];

export const FontLibraryModal: React.FC<FontLibraryModalProps> = ({
  open,
  customFonts,
  onChangeCustomFonts,
  onClose,
}) => {
  const [tab, setTab] = useState<'library' | 'upload' | 'google'>('library');
  const [uploadName, setUploadName] = useState('');
  const [uploadUrl, setUploadUrl] = useState('');
  const [uploadWeight, setUploadWeight] = useState('400');
  const [googleConnected, setGoogleConnected] = useState(true);
  const [googleQuery, setGoogleQuery] = useState('');
  const [googleCategory, setGoogleCategory] = useState('All');

  if (!open) return null;

  const isInstalled = (name: string) =>
    customFonts.some((f) => f.name.toLowerCase() === name.toLowerCase());

  const handleInstallGoogleFont = (font: { name: string; weights: string }) => {
    if (isInstalled(font.name)) return;
    const encoded = encodeURIComponent(font.name).replace(/%20/g, '+');
    const url = `https://fonts.googleapis.com/css2?family=${encoded}:wght@${font.weights}&display=swap`;
    onChangeCustomFonts([...customFonts, { name: font.name, url, weight: font.weights }]);
  };

  const handleAddUploadedFont = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim() || !uploadUrl.trim()) return;
    onChangeCustomFonts([
      ...customFonts,
      { name: uploadName.trim(), url: uploadUrl.trim(), weight: uploadWeight },
    ]);
    setUploadName('');
    setUploadUrl('');
    setTab('library');
  };

  const handleRemoveFont = (name: string) => {
    onChangeCustomFonts(customFonts.filter((f) => f.name !== name));
  };

  const filteredGoogle = GOOGLE_FONT_CATALOG.filter((f) => {
    const matchesQ = !googleQuery.trim() || f.name.toLowerCase().includes(googleQuery.toLowerCase());
    const matchesCat = googleCategory === 'All' || f.category === googleCategory;
    return matchesQ && matchesCat;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
            <Type className="w-4 h-4 text-blue-600" /> Font Library
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 WordPress Font Library Tabs */}
        <div className="px-5 pt-2.5 border-b border-slate-200 flex gap-4 text-xs font-semibold bg-white">
          {(
            [
              { id: 'library', label: 'Library', icon: Type },
              { id: 'upload', label: 'Upload Font URL', icon: Upload },
              { id: 'google', label: 'Install Fonts', icon: Globe },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`pb-2.5 px-1 border-b-2 inline-flex items-center gap-1.5 transition ${
                  tab === t.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5 text-xs space-y-4">
          {tab === 'library' && (
            <>
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Theme Built-in Fonts ({SYSTEM_FONTS.length})
                </div>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                  {SYSTEM_FONTS.map((f) => (
                    <div key={f.name} className="px-3.5 py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-800" style={{ fontFamily: f.family }}>
                          {f.name}
                        </div>
                        <div className="text-[10px] text-slate-400">{f.variants}</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                        System Active
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Installed Custom & Google Fonts ({customFonts.length})
                </div>
                {customFonts.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center text-slate-500">
                    No additional fonts installed yet. Use &ldquo;Upload Font URL&rdquo; or &ldquo;Install Fonts&rdquo;.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                    {customFonts.map((f) => (
                      <div key={f.name} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 truncate">{f.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            Weights: {f.weight || '400'} · {f.url}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFont(f.name)}
                          title="Uninstall font"
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'upload' && (
            <form onSubmit={handleAddUploadedFont} className="space-y-3.5 max-w-md">
              <p className="text-slate-600 leading-relaxed">
                Register self-hosted <code>.woff2</code>, <code>.woff</code>, <code>.ttf</code>, or{' '}
                <code>.otf</code> font files cleanly without external font dependencies.
              </p>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Font Family Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. College Brand Serif"
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Font File URL (.woff2 / .ttf)</label>
                <input
                  type="url"
                  required
                  placeholder="https://example.edu/fonts/brand.woff2"
                  value={uploadUrl}
                  onChange={(e) => setUploadUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-[11px]"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Font Weight</label>
                <select
                  value={uploadWeight}
                  onChange={(e) => setUploadWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
                >
                  <option value="400">Regular (400)</option>
                  <option value="500">Medium (500)</option>
                  <option value="600">Semibold (600)</option>
                  <option value="700">Bold (700)</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add Custom Font
              </button>
            </form>
          )}

          {tab === 'google' && (
            <>
              {!googleConnected ? (
                <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 text-center space-y-3">
                  <Globe className="w-8 h-8 text-blue-600 mx-auto" />
                  <div className="font-bold text-sm text-slate-900">Connect to Google Fonts</div>
                  <p className="text-slate-600 max-w-sm mx-auto">
                    Allow loading Google Fonts stylesheets inside this custom page editor workspace.
                  </p>
                  <button
                    type="button"
                    onClick={() => setGoogleConnected(true)}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  >
                    Allow access to Google Fonts
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={googleQuery}
                        onChange={(e) => setGoogleQuery(e.target.value)}
                        placeholder="Search Google Fonts..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white"
                      />
                    </div>
                    <select
                      value={googleCategory}
                      onChange={(e) => setGoogleCategory(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold"
                    >
                      {['All', 'Sans Serif', 'Serif', 'Display', 'Handwriting', 'Monospace'].map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setGoogleConnected(false)}
                      className="text-[11px] text-red-600 hover:underline font-semibold shrink-0"
                    >
                      Revoke access
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                    {filteredGoogle.map((font) => {
                      const installed = isInstalled(font.name);
                      return (
                        <div key={font.name} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-slate-800">{font.name}</div>
                            <div className="text-[10px] text-slate-400">
                              {font.category} · Weights {font.weights}
                            </div>
                          </div>
                          {installed ? (
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold inline-flex items-center gap-1">
                              <Check className="w-3 h-3" /> Installed
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleInstallGoogleFont(font)}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white font-bold transition"
                            >
                              Install
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
