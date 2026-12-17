import React, { useState } from 'react';
import { X, FilePlus2, Globe, Loader2, ArrowRight, Eye } from 'lucide-react';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { CustomPageDetail } from '../../types/customPageEditor.types';
import { slugifyText } from '../../utils/safeHtml';

interface CreatePageFromPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatedForEditor: (page: CustomPageDetail) => void;
  onCreatedForLivePreview: (page: CustomPageDetail) => void;
}

export const CreatePageFromPreviewModal: React.FC<CreatePageFromPreviewModalProps> = ({
  isOpen,
  onClose,
  onCreatedForEditor,
  onCreatedForLivePreview,
}) => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugifyText(val));
    }
  };

  const handleCreate = async (destination: 'editor' | 'preview') => {
    const trimmedTitle = title.trim();
    const cleanSlug = slugifyText(slug || trimmedTitle);

    if (!trimmedTitle) {
      setError('Please enter a page name.');
      return;
    }
    if (!cleanSlug) {
      setError('Please enter a valid URL slug.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const created = await customPageEditorApi.createPage({
        title: trimmedTitle,
        slug: cleanSlug,
        showHeaderFooter: true,
        overrideLegacyPage: true,
        starterBlocks: [
          {
            id: `blk_${Date.now().toString(36)}_h1`,
            type: 'HEADING',
            content: { text: trimmedTitle, level: 1 },
            styles: {},
          },
          {
            id: `blk_${Date.now().toString(36)}_p1`,
            type: 'PARAGRAPH',
            content: {
              text: 'Start editing this section directly in preview or open the full Custom Page Editor to add more blocks and layouts.',
            },
            styles: {},
          },
        ],
      });

      setTitle('');
      setSlug('');
      setSlugTouched(false);
      if (destination === 'editor') {
        onCreatedForEditor(created);
      } else {
        onCreatedForLivePreview(created);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Could not create page. Check if the slug is already in use.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <FilePlus2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Create New Page
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Saved as Draft — not auto-added to navigation menus
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Page Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g., AI Research Center"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-600"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              URL Slug
            </label>
            <div className="flex items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 overflow-hidden focus-within:border-blue-600">
              <span className="px-3 py-2.5 text-xs font-mono text-slate-500 border-r border-slate-200 dark:border-slate-800 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" />/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="ai-research-center"
                className="flex-1 px-3 py-2.5 bg-transparent text-sm font-mono text-slate-900 dark:text-white outline-none"
              />
            </div>
          </div>
        </div>

        <div className="px-5 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleCreate('preview')}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
            <span>Edit in Live Preview</span>
          </button>
          <button
            type="button"
            onClick={() => handleCreate('editor')}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 cursor-pointer disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
            <span>Design in Page Editor</span>
          </button>
        </div>
      </div>
    </div>
  );
};
