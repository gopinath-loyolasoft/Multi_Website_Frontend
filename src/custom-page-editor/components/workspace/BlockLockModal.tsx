import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { BlockLockSettings, EditorBlock } from '../../types/customPageEditor.types';

interface BlockLockModalProps {
  open: boolean;
  block: EditorBlock | null;
  onClose: () => void;
  onApply: (blockId: string, lock: BlockLockSettings, applyToChildren: boolean) => void;
}

const CONTAINER_LOCK_TYPES = new Set([
  'GROUP',
  'ROW',
  'STACK',
  'GRID',
  'COLUMNS',
  'COLUMN',
  'BUTTONS',
]);

export const BlockLockModal: React.FC<BlockLockModalProps> = ({
  open,
  block,
  onClose,
  onApply,
}) => {
  const initialMove = Boolean(block?.lock?.move ?? block?.isLocked);
  const initialRemove = Boolean(block?.lock?.remove ?? block?.isLocked);
  const [disableMove, setDisableMove] = useState(initialMove);
  const [preventRemove, setPreventRemove] = useState(initialRemove);
  const [applyToChildren, setApplyToChildren] = useState(false);

  if (!open || !block) return null;

  const lockAll = disableMove && preventRemove;
  const isContainer = CONTAINER_LOCK_TYPES.has(block.type) && Boolean(block.children?.length);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
            <Lock className="w-4 h-4 text-blue-600" />
            <span>Lock {block.type}</span>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs text-slate-700">
          <p className="text-slate-500 leading-relaxed">
            Choose specific attributes to restrict or lock everything. Text content remains editable unless restricted.
          </p>

          <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={lockAll}
              onChange={(e) => {
                setDisableMove(e.target.checked);
                setPreventRemove(e.target.checked);
              }}
            />
            <span>Lock all</span>
          </label>

          <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={disableMove}
              onChange={(e) => setDisableMove(e.target.checked)}
            />
            <div>
              <div className="font-semibold text-slate-800">Disable movement</div>
              <div className="text-[10px] text-slate-500">Prevents dragging or reordering this block</div>
            </div>
          </label>

          <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={preventRemove}
              onChange={(e) => setPreventRemove(e.target.checked)}
            />
            <div>
              <div className="font-semibold text-slate-800">Prevent removal</div>
              <div className="text-[10px] text-slate-500">Prevents deleting or cutting this block</div>
            </div>
          </label>

          {isContainer && (
            <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-blue-200 bg-blue-50/50 cursor-pointer">
              <input
                type="checkbox"
                checked={applyToChildren}
                onChange={(e) => setApplyToChildren(e.target.checked)}
              />
              <div>
                <div className="font-semibold text-blue-900">Apply to all blocks inside</div>
                <div className="text-[10px] text-blue-700">Recursively locks nested child blocks</div>
              </div>
            </label>
          )}
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(block.id, { move: disableMove, remove: preventRemove }, applyToChildren);
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
