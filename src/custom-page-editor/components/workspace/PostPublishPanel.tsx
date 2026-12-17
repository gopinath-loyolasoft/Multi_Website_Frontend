import React, { useState } from 'react';
import { Calendar, Check, CheckCircle2, Copy, ExternalLink, FilePlus2, X } from 'lucide-react';
import { buildPublicCustomPageUrl } from '../../services/customPageEditorApi';

interface PostPublishPanelProps {
  open: boolean;
  title: string;
  slug: string;
  scheduledAt?: string | null;
  includePrePublishChecklist: boolean;
  onToggleIncludePrePublish: (enabled: boolean) => void;
  onCreateNewPage: () => Promise<void> | void;
  onClose: () => void;
}

export const PostPublishPanel: React.FC<PostPublishPanelProps> = ({
  open,
  title,
  slug,
  scheduledAt,
  includePrePublishChecklist,
  onToggleIncludePrePublish,
  onCreateNewPage,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const relativePath = buildPublicCustomPageUrl(slug || 'untitled');
  const fullUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}${relativePath}`
      : relativePath;

  const isScheduled = Boolean(scheduledAt);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard?.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <aside
      aria-label="Post-publish panel"
      className="fixed right-0 top-0 bottom-0 w-[320px] max-w-[92vw] bg-white border-l border-[#e0e0e0] shadow-2xl z-50 flex flex-col text-xs"
    >
      {/* Panel Header */}
      <div className="px-4 py-3.5 border-b border-[#e0e0e0] flex items-center justify-between bg-white shrink-0">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1e1e1e]">
          {isScheduled ? (
            <>
              <Calendar className="w-4 h-4 text-[#3858e9]" />
              <span>Scheduled</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Published</span>
            </>
          )}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Post-publish panel"
          className="p-1.5 rounded hover:bg-[#f0f0f0] text-[#757575]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Confirmation Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div className="space-y-1.5">
          <div className="text-sm font-semibold text-[#1e1e1e]">
            {isScheduled
              ? `${title || 'Untitled Page'} is scheduled.`
              : `${title || 'Untitled Page'} is now live.`}
          </div>
          <p className="text-[11px] text-[#757575] leading-relaxed">
            {isScheduled && scheduledAt
              ? `Will be published automatically on ${new Date(scheduledAt).toLocaleString()}.`
              : 'Your page is published and accessible to visitors on this college website.'}
          </p>
        </div>

        {/* Page Address + Copy */}
        <div className="space-y-1.5">
          <label className="font-medium text-[#1e1e1e] block">Page Address</label>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={fullUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 h-8 px-2.5 rounded-[3px] border border-[#cccccc] bg-[#f9f9f9] font-mono text-[11px] text-[#50575e] outline-none"
            />
            <button
              type="button"
              onClick={handleCopyUrl}
              className="h-8 px-2.5 rounded-[3px] border border-[#cccccc] hover:bg-[#f0f0f0] text-[#1e1e1e] font-medium inline-flex items-center gap-1 shrink-0 transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="space-y-2 pt-1">
          {!isScheduled && (
            <a
              href={relativePath}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-9 px-3 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] text-white font-medium inline-flex items-center justify-center gap-1.5 transition"
            >
              <span>View Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          <div className="pt-2 border-t border-[#e0e0e0] space-y-2">
            <div className="text-[11px] font-semibold text-[#1e1e1e]">What&apos;s next?</div>
            <button
              type="button"
              onClick={async () => {
                onClose();
                await onCreateNewPage();
              }}
              className="w-full h-9 px-3 rounded-[3px] border border-[#cccccc] hover:bg-[#f0f0f0] text-[#1e1e1e] font-medium inline-flex items-center justify-center gap-1.5 transition"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-[#3858e9]" />
              <span>Add a new page</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Preference Checkbox */}
      <div className="p-3.5 border-t border-[#e0e0e0] bg-[#f9f9f9] shrink-0">
        <label className="flex items-center gap-2 cursor-pointer text-[11px] text-[#1e1e1e]">
          <input
            type="checkbox"
            checked={includePrePublishChecklist}
            onChange={(e) => onToggleIncludePrePublish(e.target.checked)}
            className="w-3.5 h-3.5 accent-[#3858e9]"
          />
          <span>Always show pre-publish checks.</span>
        </label>
      </div>
    </aside>
  );
};
