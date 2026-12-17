import React from 'react';
import { AlertTriangle, CheckCircle2, Code2, X } from 'lucide-react';
import { BlockValidationIssue } from '../../utils/blockValidation';

interface BlockResolveModalProps {
  open: boolean;
  blockType: string;
  issue: BlockValidationIssue | null;
  onConvertToHtml: () => void;
  onConvertToClassic?: () => void;
  onAttemptRecovery: () => void;
  onClose: () => void;
}

/**
 * WordPress-style "Resolve Block" side-by-side comparison modal:
 * Left: Current unexpected markup (`Convert to HTML`) vs. Right: Normalized safe block (`Convert to Block`).
 */
export const BlockResolveModal: React.FC<BlockResolveModalProps> = ({
  open,
  blockType,
  issue,
  onConvertToHtml,
  onConvertToClassic,
  onAttemptRecovery,
  onClose,
}) => {
  if (!open || !issue) return null;

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[86vh]"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Resolve Block ({blockType})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Detected Issue:</strong> {issue.message}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Side: Current -> Convert to HTML */}
            <div className="rounded-xl border border-slate-200 flex flex-col overflow-hidden">
              <div className="px-3.5 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Current (Keep Custom Markup)</span>
                <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  HTML Source
                </span>
              </div>
              <pre className="p-3.5 text-[11px] font-mono text-slate-700 bg-slate-50/70 overflow-auto max-h-52 whitespace-pre-wrap break-all flex-1">
                {issue.currentMarkup || '(Empty)'}
              </pre>
              <div className="p-3 border-t border-slate-200 bg-white flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onConvertToHtml();
                    onClose();
                  }}
                  className="flex-1 py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Code2 className="w-3.5 h-3.5" /> Convert to HTML
                </button>
                {onConvertToClassic && (
                  <button
                    type="button"
                    onClick={() => {
                      onConvertToClassic();
                      onClose();
                    }}
                    className="py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    Classic Block
                  </button>
                )}
              </div>
            </div>

            {/* Right Side: After Conversion -> Convert to Block */}
            <div className="rounded-xl border border-blue-200 flex flex-col overflow-hidden">
              <div className="px-3.5 py-2.5 bg-blue-50 border-b border-blue-200 flex items-center justify-between">
                <span className="text-xs font-bold text-blue-950">After Conversion</span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Safe Schema
                </span>
              </div>
              <div className="p-3.5 text-xs text-slate-700 bg-white overflow-auto max-h-52 flex-1 space-y-2">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  Normalized Text / Structure Preview
                </div>
                <p className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 whitespace-pre-wrap break-words">
                  {issue.recoveredPreviewText}
                </p>
              </div>
              <div className="p-3 border-t border-blue-100 bg-white">
                <button
                  type="button"
                  onClick={() => {
                    onAttemptRecovery();
                    onClose();
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  Convert to Block
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
