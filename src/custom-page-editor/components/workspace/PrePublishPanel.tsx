import React, { useState } from 'react';
import { Calendar, CheckCircle2, Globe, Loader2, X } from 'lucide-react';
import { CustomPageStatus } from '../../types/customPageEditor.types';

interface PrePublishPanelProps {
  open: boolean;
  title: string;
  slug: string;
  excerpt: string;
  status: CustomPageStatus;
  isPublishing: boolean;
  alwaysShowPrePublish: boolean;
  visibility?: string;
  onUpdateVisibility?: (v: string) => void;
  onToggleAlwaysShow: (v: boolean) => void;
  onUpdateExcerpt: (excerpt: string) => void;
  onConfirmPublish: (scheduledAt: string | null, revisionNote?: string) => Promise<void> | void;
  onClose: () => void;
}

export const PrePublishPanel: React.FC<PrePublishPanelProps> = ({
  open,
  title,
  slug,
  excerpt,
  status,
  isPublishing,
  alwaysShowPrePublish,
  visibility = 'PUBLIC',
  onUpdateVisibility,
  onToggleAlwaysShow,
  onUpdateExcerpt,
  onConfirmPublish,
  onClose,
}) => {
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>('now');
  const [scheduledDate, setScheduledDate] = useState('');
  const [revisionNote, setRevisionNote] = useState('');
  const [vis, setVis] = useState(visibility);
  const [password, setPassword] = useState('');

  if (!open) return null;

  const isScheduledPublish = publishMode === 'schedule' && Boolean(scheduledDate);

  return (
    <aside className="fixed right-0 top-0 bottom-0 w-[320px] max-w-[92vw] bg-white border-l border-[#e0e0e0] shadow-2xl z-50 flex flex-col text-xs">
      {/* Top Action Header */}
      <div className="p-3.5 border-b border-[#e0e0e0] flex items-center gap-2 bg-white shrink-0">
        <button
          type="button"
          disabled={isPublishing || (publishMode === 'schedule' && !scheduledDate)}
          onClick={async () => {
            const iso =
              isScheduledPublish && scheduledDate
                ? new Date(scheduledDate).toISOString()
                : null;
            await onConfirmPublish(iso, revisionNote.trim() || undefined);
            onClose();
          }}
          className="flex-1 h-9 px-3 rounded-[3px] bg-[#3858e9] hover:bg-[#2c47c6] disabled:opacity-50 text-white font-medium inline-flex items-center justify-center gap-1.5 transition"
        >
          {isPublishing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{isScheduledPublish ? 'Schedule' : status === 'PUBLISHED' ? 'Update' : 'Publish'}</span>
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
          aria-label="Close Pre-publish panel"
          className="p-1.5 rounded hover:bg-[#f0f0f0] text-[#757575]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Checklist Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-[#1e1e1e]">Are you ready to publish?</div>
          <p className="text-[11px] text-[#757575]">
            Double-check your settings before making <strong>{title || 'Untitled Page'}</strong> live.
          </p>
        </div>

        <div className="divide-y divide-[#e0e0e0] border-y border-[#e0e0e0]">
          {/* Visibility */}
          <div className="py-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#1e1e1e] inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#3858e9]" /> Visibility:
              </span>
              <select
                value={vis}
                onChange={(e) => {
                  setVis(e.target.value);
                  onUpdateVisibility?.(e.target.value);
                }}
                className="px-2 py-1 rounded border border-[#cccccc] text-[11px] font-semibold"
              >
                <option value="PUBLIC">Public</option>
                <option value="PRIVATE">Private</option>
                <option value="PASSWORD">Password protected</option>
              </select>
            </div>
            {vis === 'password' && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-2.5 py-1.5 rounded-[3px] border border-[#cccccc] focus:border-[#3858e9] outline-none text-[11px]"
              />
            )}
          </div>

          {/* Publish Timing */}
          <div className="py-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#1e1e1e] inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#3858e9]" /> Publish:
              </span>
              <span className="font-semibold text-[#3858e9]">
                {isScheduledPublish ? 'Scheduled' : 'Immediately'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-[3px] bg-[#f0f0f0] text-[11px]">
              <button
                type="button"
                onClick={() => setPublishMode('now')}
                className={`py-1 rounded-[2px] font-medium transition ${
                  publishMode === 'now' ? 'bg-white text-[#1e1e1e] shadow-xs' : 'text-[#757575]'
                }`}
              >
                Immediately
              </button>
              <button
                type="button"
                onClick={() => setPublishMode('schedule')}
                className={`py-1 rounded-[2px] font-medium transition ${
                  publishMode === 'schedule' ? 'bg-white text-[#1e1e1e] shadow-xs' : 'text-[#757575]'
                }`}
              >
                Schedule
              </button>
            </div>
            {publishMode === 'schedule' && (
              <input
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-[3px] border border-[#8c8f94] focus:border-[#3858e9] outline-none"
              />
            )}
          </div>

          {/* URL Address */}
          <div className="py-3 space-y-1">
            <div className="font-medium text-[#1e1e1e]">Page Address</div>
            <div className="px-2.5 py-1.5 rounded-[3px] bg-[#f9f9f9] border border-[#e0e0e0] font-mono text-[11px] text-[#50575e] truncate">
              /{slug || 'untitled'}
            </div>
          </div>

          {/* Summary / Excerpt Check */}
          <div className="py-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-medium text-[#1e1e1e]">Excerpt / SEO Summary</span>
              {excerpt.trim() ? (
                <span className="text-[10px] font-medium text-emerald-700 inline-flex items-center gap-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Ready
                </span>
              ) : (
                <span className="text-[10px] text-amber-700 font-medium">Optional</span>
              )}
            </div>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => onUpdateExcerpt(e.target.value)}
              placeholder="Write a brief summary for college search & navigation..."
              className="w-full px-2.5 py-1.5 rounded-[3px] border border-[#cccccc] focus:border-[#3858e9] outline-none resize-none text-[11px]"
            />
          </div>

          {/* Revision Note */}
          <div className="py-3 space-y-1.5">
            <label className="font-medium text-[#1e1e1e] block">Revision Note (Optional)</label>
            <input
              type="text"
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              placeholder="e.g. Updated admissions dates"
              className="w-full px-2.5 py-1.5 rounded-[3px] border border-[#cccccc] focus:border-[#3858e9] outline-none text-[11px]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Sticky Preference Checkbox */}
      <div className="p-3.5 border-t border-[#e0e0e0] bg-[#f9f9f9] shrink-0">
        <label className="flex items-center gap-2 cursor-pointer text-[11px] text-[#1e1e1e]">
          <input
            type="checkbox"
            checked={alwaysShowPrePublish}
            onChange={(e) => onToggleAlwaysShow(e.target.checked)}
            className="w-3.5 h-3.5 accent-[#3858e9]"
          />
          <span>Always show pre-publish checks.</span>
        </label>
      </div>
    </aside>
  );
};
