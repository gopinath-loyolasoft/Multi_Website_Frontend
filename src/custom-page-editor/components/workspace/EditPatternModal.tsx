import React, { useState } from 'react';
import { Layers, X } from 'lucide-react';
import { CustomPagePattern } from '../../types/customPageEditor.types';
import { customPageEditorApi } from '../../services/customPageEditorApi';

interface EditPatternModalProps {
  pattern: CustomPagePattern | null;
  onClose: () => void;
  onSaved: () => void;
}

export const EditPatternModal: React.FC<EditPatternModalProps> = ({
  pattern,
  onClose,
  onSaved,
}) => {
  const [title, setTitle] = useState(pattern?.title || '');
  const [category, setCategory] = useState(pattern?.category || 'General');
  const [isSynced, setIsSynced] = useState(Boolean(pattern?.isSynced));
  const [description, setDescription] = useState(pattern?.description || '');
  const [blocksText, setBlocksText] = useState(JSON.stringify(pattern?.blocks || [], null, 2));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!pattern) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedBlocks = JSON.parse(blocksText);
      if (!Array.isArray(parsedBlocks)) {
        setError('Blocks JSON must be an array.');
        return;
      }
      setSaving(true);
      setError(null);
      await customPageEditorApi.updatePattern(pattern.id, {
        title: title.trim(),
        category: category.trim() || 'General',
        description,
        isSynced,
        blocks: parsedBlocks,
      });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Invalid pattern payload.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <Layers className="w-4 h-4 text-indigo-600" /> Edit Pattern
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-xs max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={isSynced}
              onChange={(e) => setIsSynced(e.target.checked)}
            />
            <span className="font-semibold text-slate-800">Synced Pattern (updates everywhere automatically)</span>
          </label>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">Pattern Blocks JSON</label>
            <textarea
              rows={8}
              value={blocksText}
              onChange={(e) => setBlocksText(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-200 font-mono text-[11px] bg-slate-900 text-emerald-300"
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
            {saving ? 'Saving...' : 'Update Pattern'}
          </button>
        </div>
      </form>
    </div>
  );
};
