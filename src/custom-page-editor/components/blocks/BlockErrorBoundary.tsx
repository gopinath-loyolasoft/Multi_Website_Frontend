import React from 'react';
import {
  AlertTriangle,
  RotateCcw,
  Code2,
  Trash2,
  MoreVertical,
  Copy,
  FileText,
  Download,
  GitCompare,
} from 'lucide-react';
import { EditorBlock } from '../../types/customPageEditor.types';
import { BlockValidationIssue } from '../../utils/blockValidation';
import { BlockResolveModal } from '../workspace/BlockResolveModal';

interface BlockErrorBoundaryProps {
  block: EditorBlock;
  isEditor?: boolean;
  validationIssue?: BlockValidationIssue | null;
  onAttemptRecovery?: () => void;
  onConvertToHtml?: () => void;
  onConvertToClassic?: () => void;
  onCopyBlock?: () => void;
  onInstallDirectoryBlock?: (pluginId: string) => void;
  onDeleteBlock?: () => void;
  children: React.ReactNode;
}

interface BlockErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  menuOpen: boolean;
  resolveOpen: boolean;
}

export class BlockErrorBoundary extends React.Component<
  BlockErrorBoundaryProps,
  BlockErrorBoundaryState
> {
  constructor(props: BlockErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '', menuOpen: false, resolveOpen: false };
  }

  static getDerivedStateFromError(error: Error): Partial<BlockErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected or invalid block content.',
    };
  }

  render() {
    const validation = this.props.validationIssue || null;
    const isInvalid = this.state.hasError || Boolean(validation);

    if (!isInvalid) {
      return this.props.children;
    }

    if (!this.props.isEditor) {
      return (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/70 text-xs text-amber-900">
          This content section could not be displayed cleanly.
        </div>
      );
    }

    // Missing single-block plugin installed via Block Directory (WP "Install [Block] / Keep as HTML")
    if (!this.state.hasError && validation?.kind === 'missing-directory-plugin') {
      return (
        <div
          onClick={(e) => e.stopPropagation()}
          className="p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 space-y-3 text-xs text-slate-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-bold">Missing Block: {validation.pluginName}</div>
              <div className="text-[11px] text-slate-600">{validation.message}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {validation.pluginId && this.props.onInstallDirectoryBlock && (
              <button
                type="button"
                onClick={() => this.props.onInstallDirectoryBlock?.(validation.pluginId!)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Install {validation.pluginName}
              </button>
            )}
            {this.props.onConvertToHtml && (
              <button
                type="button"
                onClick={() => this.props.onConvertToHtml?.()}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-semibold inline-flex items-center gap-1"
              >
                <Code2 className="w-3.5 h-3.5" /> Keep as HTML
              </button>
            )}
            {this.props.onDeleteBlock && (
              <button
                type="button"
                onClick={this.props.onDeleteBlock}
                className="px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 font-semibold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove Block
              </button>
            )}
          </div>
        </div>
      );
    }

    const displayMessage = this.state.hasError
      ? this.state.errorMessage
      : validation?.message || 'Unexpected or invalid block content.';

    const effectiveIssue: BlockValidationIssue = validation || {
      kind: 'invalid-content',
      message: displayMessage,
      currentMarkup: JSON.stringify(this.props.block.content || {}, null, 2),
      recoveredContent: this.props.block.content || {},
      recoveredPreviewText: 'Restore last clean schema structure.',
    };

    return (
      <>
        <div
          onClick={(e) => e.stopPropagation()}
          className="p-4 rounded-xl border-2 border-amber-300 bg-amber-50 space-y-3 text-xs text-amber-950 relative"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold">
                  This block ({this.props.block.type}) contains unexpected or invalid content.
                </div>
                <div className="text-[11px] text-amber-800">{displayMessage}</div>
              </div>
            </div>

            {/* WordPress Error Block Toolbar More Options (`⋮`) */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => this.setState((s) => ({ menuOpen: !s.menuOpen }))}
                title="More Options"
                className="p-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900"
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {this.state.menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => this.setState({ menuOpen: false })}
                  />
                  <div className="absolute right-0 top-full mt-1 w-48 rounded-xl bg-white border border-slate-200 shadow-xl py-1 text-xs text-slate-800 z-50 flex flex-col whitespace-normal">
                    {this.props.onCopyBlock && (
                      <button
                        type="button"
                        onClick={() => {
                          this.props.onCopyBlock?.();
                          this.setState({ menuOpen: false });
                        }}
                        className="block w-full px-3 py-1.5 text-left hover:bg-blue-50 hover:text-blue-700 font-medium inline-flex items-center gap-2"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy Block
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => this.setState({ menuOpen: false, resolveOpen: true })}
                      className="block w-full px-3 py-1.5 text-left hover:bg-blue-50 hover:text-blue-700 font-medium inline-flex items-center gap-2"
                    >
                      <GitCompare className="w-3.5 h-3.5" /> Resolve
                    </button>
                    {this.props.onConvertToHtml && (
                      <button
                        type="button"
                        onClick={() => {
                          this.setState({ hasError: false, errorMessage: '', menuOpen: false });
                          this.props.onConvertToHtml?.();
                        }}
                        className="block w-full px-3 py-1.5 text-left hover:bg-blue-50 hover:text-blue-700 font-medium inline-flex items-center gap-2"
                      >
                        <Code2 className="w-3.5 h-3.5" /> Convert to HTML
                      </button>
                    )}
                    {this.props.onConvertToClassic && (
                      <button
                        type="button"
                        onClick={() => {
                          this.setState({ hasError: false, errorMessage: '', menuOpen: false });
                          this.props.onConvertToClassic?.();
                        }}
                        className="block w-full px-3 py-1.5 text-left hover:bg-blue-50 hover:text-blue-700 font-medium inline-flex items-center gap-2"
                      >
                        <FileText className="w-3.5 h-3.5" /> Convert to Classic Block
                      </button>
                    )}
                    {this.props.onDeleteBlock && (
                      <button
                        type="button"
                        onClick={() => {
                          this.setState({ menuOpen: false });
                          this.props.onDeleteBlock?.();
                        }}
                        className="block w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 font-medium inline-flex items-center gap-2 border-t border-slate-100 mt-1 pt-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove Block
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                this.props.onAttemptRecovery?.();
              }}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Attempt Block Recovery
            </button>
            <button
              type="button"
              onClick={() => this.setState({ resolveOpen: true })}
              className="px-3 py-1.5 rounded-lg border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 font-semibold inline-flex items-center gap-1"
            >
              <GitCompare className="w-3.5 h-3.5" /> Resolve
            </button>
          </div>
        </div>

        <BlockResolveModal
          open={this.state.resolveOpen}
          blockType={this.props.block.type}
          issue={effectiveIssue}
          onAttemptRecovery={() => {
            this.setState({ hasError: false, errorMessage: '', resolveOpen: false });
            this.props.onAttemptRecovery?.();
          }}
          onConvertToHtml={() => {
            this.setState({ hasError: false, errorMessage: '', resolveOpen: false });
            this.props.onConvertToHtml?.();
          }}
          onConvertToClassic={
            this.props.onConvertToClassic
              ? () => {
                  this.setState({ hasError: false, errorMessage: '', resolveOpen: false });
                  this.props.onConvertToClassic?.();
                }
              : undefined
          }
          onClose={() => this.setState({ resolveOpen: false })}
        />
      </>
    );
  }
}
