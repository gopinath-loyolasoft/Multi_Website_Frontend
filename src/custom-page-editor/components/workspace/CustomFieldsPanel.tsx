import React, { useState } from 'react';
import { Check, Plus, Tag, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { CustomFieldEntry } from '../../types/customPageEditor.types';

interface CustomFieldsPanelProps {
  customFields: CustomFieldEntry[];
  availableKeys: string[];
  onChange: (nextFields: CustomFieldEntry[]) => void;
}

export const CustomFieldsPanel: React.FC<CustomFieldsPanelProps> = ({
  customFields,
  availableKeys,
  onChange,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [enterNewKey, setEnterNewKey] = useState(availableKeys.length === 0);
  const [selectedKey, setSelectedKey] = useState(availableKeys[0] || '');
  const [newKeyInput, setNewKeyInput] = useState('');
  const [newValueInput, setNewValueInput] = useState('');
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  // Merge tenant-wide keys + any unsaved keys added on this page
  const mergedKeys = Array.from(
    new Set([
      ...availableKeys,
      ...customFields.map((f) => f.key.trim()).filter(Boolean),
    ])
  ).sort((a, b) => a.localeCompare(b));

  const effectiveUseTextInput = enterNewKey || mergedKeys.length === 0;

  const handleAddField = () => {
    const activeKey = (effectiveUseTextInput ? newKeyInput : selectedKey || mergedKeys[0] || '').trim();
    if (!activeKey) return;

    const entry: CustomFieldEntry = {
      id: `cf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      key: activeKey,
      value: newValueInput.trim(),
    };

    onChange([...customFields, entry]);
    setNewKeyInput('');
    setNewValueInput('');
    setSelectedKey(activeKey);
    setEnterNewKey(false);
  };

  const handleUpdateField = (id: string, patch: Partial<CustomFieldEntry>) => {
    onChange(customFields.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const handleDeleteField = (id: string) => {
    onChange(customFields.filter((f) => f.id !== id));
  };

  return (
    <section
      onClick={(e) => e.stopPropagation()}
      className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden text-xs"
    >
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        className="w-full px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-left hover:bg-slate-100/70 transition"
      >
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-blue-600" />
          <span className="font-bold text-slate-900">Custom Fields</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700 font-semibold text-[10px]">
            {customFields.length} {customFields.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
        {collapsed ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronUp className="w-4 h-4 text-slate-500" />}
      </button>

      {!collapsed && (
        <div className="p-5 space-y-5">
          <p className="text-[11px] text-slate-500">
            Attach extra key/value metadata to this page. A single key can be assigned multiple times on the same page. Output on the public site using the <strong>Custom Fields (the_meta)</strong> block or <code className="font-mono">[custom_field key=&quot;...&quot;]</code>.
          </p>

          {/* Existing Custom Fields Table */}
          {customFields.length > 0 && (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="grid grid-cols-12 bg-slate-50 border-b border-slate-200 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <div className="col-span-4">Name (Key)</div>
                <div className="col-span-8">Value</div>
              </div>
              <div className="divide-y divide-slate-100">
                {customFields.map((field) => (
                  <div key={field.id} className="grid grid-cols-12 gap-3 p-3 items-start">
                    <div className="col-span-4 space-y-2">
                      <input
                        type="text"
                        value={field.key}
                        onChange={(e) => handleUpdateField(field.id, { key: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-800"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSavedNoticeId(field.id);
                            setTimeout(() => setSavedNoticeId(null), 1500);
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                        >
                          {savedNoticeId === field.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" /> Updated
                            </>
                          ) : (
                            'Update'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteField(field.id)}
                          className="px-2.5 py-1 rounded border border-red-200 text-[11px] font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </div>
                    <div className="col-span-8">
                      <textarea
                        rows={2}
                        value={field.value}
                        onChange={(e) => handleUpdateField(field.id, { value: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add New Custom Field Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="font-bold text-slate-800 text-xs">Add New Custom Field:</div>
            <div className="grid grid-cols-12 gap-3 items-start">
              <div className="col-span-12 sm:col-span-4 space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-600 block">Name</label>
                {effectiveUseTextInput ? (
                  <input
                    type="text"
                    placeholder="e.g. Currently Reading"
                    value={newKeyInput}
                    onChange={(e) => setNewKeyInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
                  />
                ) : (
                  <select
                    value={selectedKey || mergedKeys[0] || ''}
                    onChange={(e) => setSelectedKey(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
                  >
                    {mergedKeys.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                )}

                {mergedKeys.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setEnterNewKey((v) => !v)}
                    className="text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    {effectiveUseTextInput ? 'Select from existing keys' : 'Enter new'}
                  </button>
                )}
              </div>

              <div className="col-span-12 sm:col-span-8 space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-600 block">Value</label>
                <textarea
                  rows={2}
                  placeholder="Enter metadata value..."
                  value={newValueInput}
                  onChange={(e) => setNewValueInput(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddField}
                disabled={effectiveUseTextInput ? !newKeyInput.trim() : !(selectedKey || mergedKeys[0])}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" /> Add Custom Field
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
