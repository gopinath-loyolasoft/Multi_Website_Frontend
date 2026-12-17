import React, { useMemo, useState } from 'react';
import { Code2, FileImage, LayoutTemplate, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { EditorBlock } from '../../types/customPageEditor.types';
import { STARTER_THEME_PATTERNS } from '../../constants/starterPatterns';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { classicHtmlToBlocks } from '../../utils/classicHtmlToBlocks';
import { cloneBlockWithFreshIds } from '../../utils/blockTree';
import { analyzeScreenshotOffline } from '../../utils/screenshotLayoutFallback';

interface ImportDesignModalProps {
  open: boolean;
  existingBlockCount: number;
  onClose: () => void;
  onApplyBlocks: (blocks: EditorBlock[], mode: 'append' | 'replace', summary?: string) => void;
}

type ImportTab = 'screenshot' | 'html' | 'blueprints';

export const ImportDesignModal: React.FC<ImportDesignModalProps> = ({
  open,
  existingBlockCount,
  onClose,
  onApplyBlocks,
}) => {
  const [tab, setTab] = useState<ImportTab>('blueprints');
  const [applyMode, setApplyMode] = useState<'append' | 'replace'>(
    existingBlockCount > 0 ? 'append' : 'replace'
  );

  // Tab 1: Screenshot AI
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string>('');
  const [screenshotHint, setScreenshotHint] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiBlocks, setAiBlocks] = useState<EditorBlock[] | null>(null);

  // Tab 2: HTML / JSON
  const [rawSource, setRawSource] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);

  const parsedSourceBlocks = useMemo<EditorBlock[]>(() => {
    const trimmed = rawSource.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        const list = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.blocks)
            ? parsed.blocks
            : [];
        return list.filter((b: any) => b && typeof b.type === 'string');
      } catch {
        return [];
      }
    }
    return classicHtmlToBlocks(trimmed);
  }, [rawSource]);

  const pageBlueprints = useMemo(
    () =>
      STARTER_THEME_PATTERNS.filter(
        (p) => p.category === 'Pages' || p.slug === 'staff-profile-page'
      ),
    []
  );

  if (!open) return null;

  const handlePickScreenshot = (file: File | null) => {
    setAiError(null);
    setAiNote(null);
    setAiBlocks(null);
    if (!file) {
      setScreenshotFile(null);
      setScreenshotPreview('');
      return;
    }
    setScreenshotFile(file);
    const reader = new FileReader();
    reader.onload = () => setScreenshotPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleGenerateFromScreenshot = async () => {
    if (!screenshotFile) return;
    try {
      setAiLoading(true);
      setAiError(null);
      setAiNote(null);
      const res = await customPageEditorApi.importDesignFromScreenshot(
        screenshotFile,
        screenshotHint
      );
      if (res.usedFallback) {
        const offline = await analyzeScreenshotOffline(screenshotFile, screenshotHint);
        setAiBlocks(offline.blocks);
        setAiNote(offline.summary);
      } else {
        const fresh = (res.blocks || []).map((b) => cloneBlockWithFreshIds(b));
        setAiBlocks(fresh);
        setAiNote(res.summary);
      }
    } catch {
      const offline = await analyzeScreenshotOffline(screenshotFile, screenshotHint);
      setAiBlocks(offline.blocks);
      setAiNote(offline.summary);
    } finally {
      setAiLoading(false);
    }
  };

  const resetInputs = () => {
    setRawSource('');
    setParseError(null);
    setScreenshotFile(null);
    setScreenshotPreview('');
    setScreenshotHint('');
    setAiBlocks(null);
    setAiError(null);
    setAiNote(null);
  };

  const handleApplyParsedSource = () => {
    setParseError(null);
    if (parsedSourceBlocks.length === 0) {
      setParseError('No valid HTML elements or block JSON objects detected.');
      return;
    }
    const fresh = parsedSourceBlocks.map((b) => cloneBlockWithFreshIds(b));
    onApplyBlocks(fresh, applyMode, `Imported ${fresh.length} blocks from HTML/JSON.`);
    resetInputs();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[88vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Import Design into Canvas</h2>
              <p className="text-[11px] text-slate-500">
                Recreate an existing page layout as editable blocks (Screenshot, HTML/JSON, or Blueprint).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs + Append/Replace Switch */}
        <div className="px-5 py-2.5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100">
            <button
              type="button"
              onClick={() => setTab('blueprints')}
              className={`px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1.5 transition ${
                tab === 'blueprints' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <LayoutTemplate className="w-3.5 h-3.5" /> Blueprints
            </button>
            <button
              type="button"
              onClick={() => setTab('html')}
              className={`px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1.5 transition ${
                tab === 'html' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" /> From HTML / JSON
            </button>
            <button
              type="button"
              onClick={() => setTab('screenshot')}
              className={`px-3 py-1.5 rounded-md font-semibold inline-flex items-center gap-1.5 transition ${
                tab === 'screenshot' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <FileImage className="w-3.5 h-3.5" /> From Screenshot (AI)
            </button>
          </div>

          {existingBlockCount > 0 && (
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="text-slate-500 font-medium">Mode:</span>
              <button
                type="button"
                onClick={() => setApplyMode('append')}
                className={`px-2.5 py-1 rounded border font-semibold ${
                  applyMode === 'append'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Append
              </button>
              <button
                type="button"
                onClick={() => setApplyMode('replace')}
                className={`px-2.5 py-1 rounded border font-semibold ${
                  applyMode === 'replace'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Replace All
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {tab === 'blueprints' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pageBlueprints.map((pat) => (
                <div
                  key={pat.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-3 hover:border-blue-400 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{pat.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">
                        {pat.blocks.length} root blocks
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {pat.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const fresh = pat.blocks.map((b) => cloneBlockWithFreshIds(b));
                      onApplyBlocks(fresh, applyMode, `Applied "${pat.title}" blueprint.`);
                      onClose();
                    }}
                    className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  >
                    Apply to Canvas
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'html' && (
            <div className="space-y-3">
              <p className="text-[11px] text-slate-600">
                Paste HTML from an existing webpage (headings, sections, flex/grid columns, images,
                tables, lists, buttons) or a Block Pattern JSON array. Works 100% offline.
              </p>
              <textarea
                value={rawSource}
                onChange={(e) => {
                  setRawSource(e.target.value);
                  setParseError(null);
                }}
                rows={11}
                placeholder={'<section class="grid">\n  <div><img src="..." /></div>\n  <div><h2>Dr. A. Kumar</h2><p>Professor...</p><a class="btn" href="#">View CV</a></div>\n</section>'}
                className="w-full p-3 rounded-xl border border-slate-200 font-mono text-[11px] bg-slate-50 focus:bg-white focus:border-blue-500 outline-none"
              />
              {parseError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px]">
                  {parseError}
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-600">
                  {parsedSourceBlocks.length} editable block{parsedSourceBlocks.length === 1 ? '' : 's'} detected
                </span>
                <button
                  type="button"
                  disabled={parsedSourceBlocks.length === 0}
                  onClick={handleApplyParsedSource}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold"
                >
                  Apply to Canvas
                </button>
              </div>
            </div>
          )}

          {tab === 'screenshot' && (
            <div className="space-y-3">
              <label className="block rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 bg-slate-50 p-6 text-center cursor-pointer transition">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handlePickScreenshot(e.target.files?.[0] || null)}
                />
                {screenshotPreview ? (
                  <img
                    src={screenshotPreview}
                    alt="Screenshot preview"
                    className="max-h-56 mx-auto rounded-lg border border-slate-200 shadow-xs"
                  />
                ) : (
                  <div className="space-y-1.5 text-slate-500">
                    <Upload className="w-7 h-7 mx-auto text-blue-600" />
                    <div className="font-bold text-slate-700">
                      Click to upload a live webpage screenshot (PNG, JPG, WebP · max 8 MB)
                    </div>
                    <div className="text-[11px]">
                      Example: Staff Profile page, Department overview, or Admissions layout
                    </div>
                  </div>
                )}
              </label>

              <input
                type="text"
                value={screenshotHint}
                onChange={(e) => setScreenshotHint(e.target.value)}
                placeholder="Optional hint (e.g., Staff Profile with portrait on left, qualifications table on right)"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
              />

              {aiError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
                  {aiError}
                </div>
              )}

              {aiNote && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-[11px]">
                  {aiNote}
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!screenshotFile || aiLoading}
                  onClick={handleGenerateFromScreenshot}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold inline-flex items-center gap-1.5"
                >
                  {aiLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {aiLoading ? 'Analyzing Screenshot...' : 'Convert Screenshot to Blocks'}
                </button>

                {aiBlocks && (
                  <button
                    type="button"
                    onClick={() => {
                      onApplyBlocks(
                        aiBlocks,
                        applyMode,
                        `Imported ${aiBlocks.length} blocks from screenshot.`
                      );
                      resetInputs();
                      onClose();
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                  >
                    Apply {aiBlocks.length} Blocks to Canvas
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
