import React from 'react';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_GROUPS = [
  {
    title: 'Global & Top Toolbar',
    items: [
      { keys: 'Ctrl / Cmd + K', desc: 'Open Command Palette' },
      { keys: 'Ctrl / Cmd + S', desc: 'Save Draft immediately' },
      { keys: 'Ctrl / Cmd + Z', desc: 'Undo last change' },
      { keys: 'Ctrl / Cmd + Shift + Z / Y', desc: 'Redo undone change' },
      { keys: 'Ctrl / Cmd + Shift + Alt + M', desc: 'Switch Visual / Code Editor' },
      { keys: 'Ctrl / Cmd + Shift + Alt + F', desc: 'Toggle Fullscreen mode' },
      { keys: 'Ctrl / Cmd + Shift + ,', desc: 'Show or hide Settings sidebar' },
      { keys: 'Ctrl / Cmd + Shift + \\', desc: 'Toggle Distraction-Free mode' },
      { keys: 'Alt + F10', desc: 'Focus nearest top / block toolbar' },
      { keys: 'Shift + Alt + H', desc: 'Open Keyboard Shortcuts' },
    ],
  },
  {
    title: 'Workspace Views & List View',
    items: [
      { keys: 'Alt + Shift + O', desc: 'Toggle Document Overview (List View)' },
      { keys: 'Ctrl / Cmd + Shift + 0', desc: 'Toggle Zoom Out View' },
      { keys: 'Alt + L', desc: 'Collapse all other items in List View' },
      { keys: '↑ / ↓ / ← / →', desc: 'Navigate, expand, or collapse List View tree' },
    ],
  },
  {
    title: 'Selected Block & Tool Mode',
    items: [
      { keys: 'Esc / Double Esc', desc: 'Switch Edit to Select mode / Clear block selection' },
      { keys: 'Enter', desc: 'Edit selected block or insert Paragraph after' },
      { keys: 'Ctrl / Cmd + Shift + Alt + T / Y', desc: 'Move selected block Up / Down' },
      { keys: 'Ctrl / Cmd + Shift + D', desc: 'Duplicate selected block' },
      { keys: 'Ctrl / Cmd + G', desc: 'Wrap selected block in Group' },
      { keys: 'Ctrl / Cmd + Alt + T / Y', desc: 'Insert Paragraph before / after block' },
      { keys: 'Shift + Alt + Z', desc: 'Remove selected block (works inside text fields)' },
      { keys: 'Delete / Backspace', desc: 'Remove selected block (outside text input)' },
      { keys: '/', desc: 'Open quick block & pattern Slash Inserter' },
    ],
  },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Keyboard className="w-4 h-4 text-blue-600" /> Keyboard Shortcuts
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto text-xs">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.title}
              </div>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden">
                {group.items.map((row) => (
                  <div key={row.keys} className="px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <span className="text-slate-700 font-medium">{row.desc}</span>
                    <kbd className="shrink-0 px-2 py-1 rounded-md bg-slate-100 border border-slate-200 font-mono text-[10px] font-semibold text-slate-700">
                      {row.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
