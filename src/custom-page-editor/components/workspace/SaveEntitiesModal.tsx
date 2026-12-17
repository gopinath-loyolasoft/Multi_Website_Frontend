import React, { useState } from 'react';
import { AlertTriangle, Check, Globe, LayoutTemplate, Loader2, X } from 'lucide-react';
import { CustomTemplateType } from '../../types/customPageEditor.types';

interface SaveEntitiesModalProps {
  open: boolean;
  entityName: string;
  templateType: CustomTemplateType;
  isSaving: boolean;
  onConfirmSave: () => Promise<void> | void;
  onClose: () => void;
}

export const SaveEntitiesModal: React.FC<SaveEntitiesModalProps> = ({
  open,
  entityName,
  templateType,
  isSaving,
  onConfirmSave,
  onClose,
}) => {
  const [selected, setSelected] = useState(true);

  if (!open) return null;

  const isSharedPart = ['HEADER', 'FOOTER', 'PARTIAL'].includes(templateType);

  return (
    <aside
      aria-label="Review changes before saving"
      className="fixed right-0 top-0 bottom-0 w-[320px] max-w-[92vw] bg-white border-l border-[#e0e0e0] shadow-2xl z-50 flex flex-col text-xs"
    >
      {/* Top Action Header */}
      <div className="p-3.5 border-b border-[#e0e0e0] flex items-center gap-2 bg-white shrink-0">
        <button
          type="button"
          disabled={isSaving || !selected}
          onClick={async () => {
            await onConfirmSave();
            onClose();
          }}
          className="flex-1 h-9 px-3 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] disabled:opacity-50 text-white font-medium inline-flex items-center justify-center gap-1.5 transition"
        >
          {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
          <span>Save</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-9 px-3 rounded-[3px] border border-[#cccccc] hover:bg-[#f0f0f0] text-[#1e1e1e] font-medium"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Save Review"
          className="p-1.5 rounded hover:bg-[#f0f0f0] text-[#757575]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Entity Review Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-[#1e1e1e]">Are you ready to save?</div>
          <p className="text-[11px] text-[#757575]">
            Review the modified Site Editor items before saving changes to this college site.
          </p>
        </div>

        <div className="rounded-[3px] border border-[#e0e0e0] divide-y divide-[#e0e0e0]">
          <div className="px-3 py-2 bg-[#f9f9f9] text-[10px] font-bold uppercase tracking-wider text-[#757575]">
            {isSharedPart ? 'Template Parts' : 'Templates'}
          </div>
          <label className="p-3 flex items-start gap-2.5 cursor-pointer hover:bg-[#f9f9f9]">
            <input
              type="checkbox"
              checked={selected}
              onChange={(e) => setSelected(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#3858e9]"
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="font-semibold text-[#1e1e1e] flex items-center gap-1.5 truncate">
                <LayoutTemplate className="w-3.5 h-3.5 text-[#3858e9] shrink-0" />
                <span className="truncate">{entityName || 'Custom Template'}</span>
              </div>
              <div className="text-[11px] text-[#757575]">
                Type: <span className="font-medium text-[#1e1e1e]">{templateType}</span>
              </div>
            </div>
          </label>
        </div>

        {isSharedPart ? (
          <div className="p-3 rounded-[3px] bg-indigo-50 border border-indigo-200 text-indigo-900 flex items-start gap-2 text-[11px] leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              This template part is shared across your college website. Saving updates all pages currently using it.
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-[3px] bg-[#f9f9f9] border border-[#e0e0e0] text-[#50575e] flex items-start gap-2 text-[11px] leading-relaxed">
            <Globe className="w-4 h-4 text-[#3858e9] shrink-0 mt-0.5" />
            <span>
              All custom pages bound to this template will immediately reflect these structural updates.
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
