import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FilePlus2, Loader2, X } from 'lucide-react';
import { slugifyText } from '../../utils/safeHtml';
import { customPageEditorApi } from '../../services/customPageEditorApi';

const RESERVED_SLUGS = new Set([
  'admin',
  'superadmin',
  'api',
  'site',
  'preview',
  'swagger',
  'health',
  'assets',
  'login',
  'logout',
]);

interface StarterPageLayoutModalProps {
  open: boolean;
  onCreated: (createdPageId: string) => void;
  onCancel: () => void;
}

export const StarterPageLayoutModal: React.FC<StarterPageLayoutModalProps> = ({
  open,
  onCreated,
  onCancel,
}) => {
  const [titleInput, setTitleInput] = useState('');
  const [slugInput, setSlugInput] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [existingSlugs, setExistingSlugs] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitleInput('');
    setSlugInput('');
    setSlugManuallyEdited(false);
    setSubmitting(false);
    setErrorMsg(null);
    let active = true;
    customPageEditorApi
      .getPages({ page: 1, pageSize: 200 })
      .then((res) => {
        if (!active) return;
        setExistingSlugs(new Set((res.items || []).map((p) => p.slug.toLowerCase())));
      })
      .catch(() => {
        // Non-blocking slug hint lookup
      });
    return () => {
      active = false;
    };
  }, [open]);

  const cleanTitle = titleInput.trim();
  const cleanSlug = useMemo(
    () => slugifyText(slugInput.trim() || cleanTitle),
    [slugInput, cleanTitle]
  );

  const isReserved = Boolean(cleanSlug && RESERVED_SLUGS.has(cleanSlug.toLowerCase()));
  const isDuplicate = Boolean(cleanSlug && existingSlugs.has(cleanSlug.toLowerCase()));
  const canSubmit = Boolean(cleanTitle && cleanSlug && !isReserved && !isDuplicate && !submitting);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    try {
      setSubmitting(true);
      setErrorMsg(null);
      const created = await customPageEditorApi.createPage({
        title: cleanTitle,
        slug: cleanSlug,
        showHeaderFooter: true,
      });
      onCreated(created.id);
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          'Failed to create page. Please check title and slug.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white border border-[#e0e0e0] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e0e0e0] flex items-center justify-between bg-[#f9f9f9]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1e1e1e]">
            <FilePlus2 className="w-4 h-4 text-[#3858e9]" />
            <span>Create New Page</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel new page"
            className="p-1 rounded hover:bg-[#ececec] text-[#757575]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-2.5 rounded border border-red-200 bg-red-50 text-red-700 text-[11px] flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block font-semibold text-[#1e1e1e]">
              Page Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={titleInput}
              onChange={(e) => {
                const v = e.target.value;
                setTitleInput(v);
                setErrorMsg(null);
                if (!slugManuallyEdited) {
                  setSlugInput(slugifyText(v));
                }
              }}
              placeholder="e.g. Admissions 2026"
              className="w-full px-3 py-2 rounded-[3px] border border-[#949494] bg-white focus:border-[#3858e9] outline-none text-sm text-[#1e1e1e]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="font-semibold text-[#1e1e1e]">URL Slug</label>
              {cleanSlug &&
                (isReserved ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600">
                    <AlertCircle className="w-3 h-3" /> Reserved slug
                  </span>
                ) : isDuplicate ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700">
                    <AlertCircle className="w-3 h-3" /> Already exists
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3 h-3" /> Available
                  </span>
                ))}
            </div>
            <div className="flex items-center rounded-[3px] border border-[#949494] bg-white focus-within:border-[#3858e9] overflow-hidden">
              <span className="px-2.5 py-2 bg-[#f0f0f0] border-r border-[#e0e0e0] font-mono text-[#757575]">
                /
              </span>
              <input
                type="text"
                required
                value={slugInput}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlugInput(slugifyText(e.target.value));
                  setErrorMsg(null);
                }}
                placeholder="admissions-2026"
                className="flex-1 px-2.5 py-2 font-mono text-xs text-[#1e1e1e] outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e0e0e0]">
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-2 rounded-[3px] border border-[#cccccc] hover:bg-[#f0f0f0] text-[#1e1e1e] font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="px-4 py-2 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5 transition"
            >
              {submitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FilePlus2 className="w-3.5 h-3.5" />
              )}
              <span>{submitting ? 'Creating...' : 'New Page'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
