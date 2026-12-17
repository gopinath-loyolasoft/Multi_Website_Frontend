import React from 'react';
import { EditorBlock, EditorChildWidth } from '../../../types/customPageEditor.types';

interface ChildWidthControlsProps {
  block: EditorBlock;
  onUpdateBlock: (id: string, partial: Partial<EditorBlock>) => void;
}

const MODES: { id: NonNullable<EditorChildWidth['mode']>; label: string }[] = [
  { id: 'fit', label: 'Fit' },
  { id: 'grow', label: 'Grow' },
  { id: 'max', label: 'Max width' },
  { id: 'fixed', label: 'Fixed' },
];

export const ChildWidthControls: React.FC<ChildWidthControlsProps> = ({ block, onUpdateBlock }) => {
  const cw = block.childWidth || {};
  const mode = cw.mode || 'grow';

  const update = (patch: Partial<EditorChildWidth>) => {
    onUpdateBlock(block.id, { childWidth: { ...cw, ...patch } });
  };

  return (
    <div className="pt-3 border-t border-slate-200 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Width of block inside Row
        </span>
        {cw.mode && (
          <button
            type="button"
            onClick={() => onUpdateBlock(block.id, { childWidth: undefined })}
            className="text-[10px] font-semibold text-slate-400 hover:text-red-600"
          >
            Reset
          </button>
        )}
      </div>
      <div className="grid grid-cols-4 gap-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => update({ mode: m.id })}
            className={`py-1.5 rounded-lg border text-[10px] font-semibold ${
              mode === m.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      {(mode === 'max' || mode === 'fixed') && (
        <input
          type="text"
          value={cw.value || ''}
          placeholder={mode === 'max' ? 'e.g. 320px' : 'e.g. 240px or 50%'}
          onChange={(e) => update({ value: e.target.value })}
          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
        />
      )}
      <p className="text-[10px] text-slate-500">
        Fit uses needed space. Grow fills remaining space. Max width caps the size. Fixed sets exact width.
      </p>
    </div>
  );
};
