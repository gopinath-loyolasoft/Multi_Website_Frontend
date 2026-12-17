import React, { useState } from 'react';
import { Layers, X } from 'lucide-react';

interface SavePatternModalProps {
  open: boolean;
  defaultTitle?: string;
  onClose: () => void;
  onConfirm: (payload: { title: string; category: string; isSynced: boolean; description?: string }) => Promise<void>;
}

export const SavePatternModal: React.FC<SavePatternModalProps> = ({
  open,
  defaultTitle = 'Reusable Section',
  onClose,
  onConfirm,
}) => {
  const [title, setTitle] = useState(defaultTitle);
  const [category, setCategory] = useState('General');
  const [isSynced, setIsSynced] = useState(true);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      setSaving(true);
      await onConfirm({ title: title.trim(), category, isSynced, description });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Layers className="w-4 h-4 text-indigo-600" /> Save Selection as Pattern
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Pattern Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
            >
              <option value="General">General</option>
              <option value="Hero">Hero / Banner</option>
              <option value="CTA">Call to Action</option>
              <option value="Admissions">Admissions</option>
              <option value="Academics">Academics</option>
            </select>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={isSynced}
              onChange={(e) => setIsSynced(e.target.checked)}
              className="mt-0.5"
            />
            <div>
              <div className="font-bold text-slate-800">Sync across all pages (Synced Pattern)</div>
              <div className="text-[11px] text-slate-500">
                Future updates to this pattern automatically reflect everywhere it is placed. Uncheck for an editable one-off copy.
              </div>
            </div>
          </label>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Create Pattern'}
          </button>
        </div>
      </form>
    </div>
  );
};
