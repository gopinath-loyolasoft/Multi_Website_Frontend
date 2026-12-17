import React, { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  FileImage,
  History,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  CustomPageDetail,
  CustomPageSummary,
  CustomPageTemplate,
  CustomTemplateType,
  PageVisibilityMode,
} from '../../../types/customPageEditor.types';
import { EditorDocumentSnapshot } from '../../../hooks/useUndoRedo';
import { sanitizeSafeUrl, slugifyText } from '../../../utils/safeHtml';
import { buildPublicCustomPageUrl, customPageEditorApi } from '../../../services/customPageEditorApi';
import { RightPanelSectionKey } from '../EditorPreferencesModal';
import { MediaLibraryModal } from '../MediaLibraryModal';

interface PageSummaryAndSettingsPanelProps {
  hiddenPanels?: RightPanelSectionKey[];
  isTemplateMode?: boolean;
  templateType?: CustomTemplateType;
  isDefaultTemplate?: boolean;
  onChangeTemplateType?: (t: CustomTemplateType) => void;
  onChangeDefaultTemplate?: (v: boolean) => void;
  page: CustomPageDetail | null;
  doc: EditorDocumentSnapshot;
  templates: CustomPageTemplate[];
  revisions: { id: string; revisionNumber: number; note?: string | null; createdBy: string; createdAt: string }[];
  onUpdateDocument: (partial: Partial<EditorDocumentSnapshot>) => void;
  onRestoreRevision: (revId: string) => void;
  onOpenTemplateEditor?: (templateId: string) => void;
  onCreateAndOpenTemplate?: (payload: { name: string; templateType: CustomTemplateType }) => Promise<void> | void;
  onPublishWithSchedule?: (scheduledAt?: string | null) => Promise<void> | void;
  onSwitchToDraft?: () => Promise<void> | void;
  onMoveToTrash?: () => Promise<void> | void;
}

const CollapsibleCard: React.FC<{
  title: string;
  defaultOpen?: boolean;
  badge?: string;
  children: React.ReactNode;
}> = ({ title, defaultOpen = false, badge, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-slate-200 pt-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-1 text-left group"
      >
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 group-hover:text-slate-900">
          {open ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
          {title}
        </span>
        {badge && (
          <span className="text-[10px] font-medium text-slate-400 truncate max-w-[120px]">{badge}</span>
        )}
      </button>
      {open && <div className="pt-2 space-y-2.5">{children}</div>}
    </div>
  );
};

export const PageSummaryAndSettingsPanel: React.FC<PageSummaryAndSettingsPanelProps> = ({
  hiddenPanels = [],
  isTemplateMode = false,
  templateType = 'PAGE',
  isDefaultTemplate = false,
  onChangeTemplateType,
  onChangeDefaultTemplate,
  page,
  doc,
  templates,
  revisions,
  onUpdateDocument,
  onRestoreRevision,
  onOpenTemplateEditor,
  onCreateAndOpenTemplate,
  onPublishWithSchedule,
  onSwitchToDraft,
  onMoveToTrash,
}) => {
  const [statusPopover, setStatusPopover] = useState(false);
  const [schedulePopover, setSchedulePopover] = useState(false);
  const [slugPopover, setSlugPopover] = useState(false);
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [newTplFormOpen, setNewTplFormOpen] = useState(false);
  const [newTplName, setNewTplName] = useState('');
  const [newTplType, setNewTplType] = useState<CustomTemplateType>('PAGE');
  const [creatingTpl, setCreatingTpl] = useState(false);
  const [scheduleInput, setScheduleInput] = useState('');
  const [busyAction, setBusyAction] = useState(false);
  const [parentPages, setParentPages] = useState<CustomPageSummary[]>([]);

  useEffect(() => {
    if (isTemplateMode) return;
    let active = true;
    customPageEditorApi
      .getPages({ pageSize: 100 })
      .then((res) => {
        if (active) {
          setParentPages((res?.items || []).filter((p) => p.id !== page?.id && p.status !== 'TRASH'));
        }
      })
      .catch(() => {
        if (active) setParentPages([]);
      });
    return () => {
      active = false;
    };
  }, [isTemplateMode, page?.id]);

  useEffect(() => {
    if (page?.scheduledAt) {
      setScheduleInput(new Date(page.scheduledAt).toISOString().slice(0, 16));
    } else {
      setScheduleInput('');
    }
  }, [page?.scheduledAt]);

  const visibility: PageVisibilityMode = doc.pageSettings?.visibility || 'PUBLIC';
  const reviewStatus = doc.pageSettings?.reviewStatus || 'NONE';

  const statusLabel = (() => {
    if (page?.status === 'PUBLISHED') {
      if (visibility === 'PRIVATE') return 'Private';
      if (visibility === 'PASSWORD') return 'Password Protected';
      return 'Published';
    }
    if (page?.status === 'SCHEDULED') return 'Scheduled';
    if (reviewStatus === 'PENDING_REVIEW') return 'Pending Review';
    return 'Draft';
  })();

  const visibilityLabel =
    visibility === 'PRIVATE' ? 'Private' : visibility === 'PASSWORD' ? 'Password protected' : 'Public';

  const selectedTemplateName =
    templates.find((t) => t.id === doc.templateId)?.name || 'Default Site Template';

  const safeFeaturedUrl = sanitizeSafeUrl(doc.featuredImageUrl, true);
  const hasFeaturedImage = Boolean(doc.featuredImageUrl && safeFeaturedUrl !== '#');

  const collectText = (blocks: any[]): string => {
    let out = '';
    const walk = (bs: any[]) => {
      (bs || []).forEach((b) => {
        if (b?.content?.text) out += ' ' + String(b.content.text);
        if (Array.isArray(b?.children)) walk(b.children);
      });
    };
    walk(blocks);
    return out.trim();
  };
  const pageText = collectText(doc.blocks || []);
  const wordCount = pageText ? pageText.split(/\s+/).length : 0;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const headingOutline: { level: number; text: string }[] = [];
  const walkHeadings = (bs: any[]) => {
    (bs || []).forEach((b) => {
      if (b?.type === 'HEADING' && b?.content?.text) {
        headingOutline.push({ level: Number(b.content.level || 2), text: String(b.content.text) });
      }
      if (Array.isArray(b?.children)) walkHeadings(b.children);
    });
  };
  walkHeadings(doc.blocks || []);

  return (
    <div className="p-4 space-y-3 text-xs">
      {/* ── WordPress Summary Section ──────────────────────────────────────── */}
      <div className="space-y-2.5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Summary</div>

        {/* Featured Image Preview Banner (WordPress Page Sidebar Top) */}
        {!isTemplateMode && !hiddenPanels.includes('featuredImage') && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden">
            {hasFeaturedImage ? (
              <div className="space-y-2 p-2">
                <img
                  src={safeFeaturedUrl}
                  alt="Featured"
                  className="w-full h-28 object-cover rounded-lg border border-slate-200 bg-white"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMediaModalOpen(true)}
                    className="py-1.5 px-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateDocument({ featuredImageUrl: '' })}
                    className="py-1.5 px-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-[11px] font-semibold text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-2.5">
                <button
                  type="button"
                  onClick={() => setMediaModalOpen(true)}
                  className="w-full py-2.5 px-3 rounded-lg border border-dashed border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50/40 text-slate-600 font-semibold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <FileImage className="w-3.5 h-3.5 text-blue-600" />
                  Set featured image
                </button>
              </div>
            )}
          </div>
        )}

        {/* Title input */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-600">
            {isTemplateMode ? 'Template Name' : 'Page Title'}
          </label>
          <input
            type="text"
            value={doc.title}
            onChange={(e) => onUpdateDocument({ title: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
          />
        </div>

        {!isTemplateMode && wordCount > 0 && (
          <div className="text-[10px] text-slate-500 flex items-center gap-2">
            <span>{wordCount} words</span>
            <span>·</span>
            <span>{readMinutes} min read</span>
          </div>
        )}
        {!isTemplateMode && headingOutline.length > 0 && (
          <div className="space-y-1 pt-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Outline</div>
            <ul className="space-y-0.5 max-h-28 overflow-y-auto">
              {headingOutline.map((h, idx) => (
                <li
                  key={idx}
                  style={{ paddingLeft: `${(h.level - 1) * 8}px` }}
                  className="text-[11px] text-slate-600 truncate"
                >
                  H{h.level} · {h.text}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Summary Key-Value Metadata Rows (WordPress Post/Page Summary card) */}
        {!isTemplateMode ? (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
            {/* Status & Visibility */}
            <div className="p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Status</span>
                <button
                  type="button"
                  onClick={() => setStatusPopover((v) => !v)}
                  className="font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                >
                  {visibility === 'PASSWORD' && <Lock className="w-3 h-3" />}
                  {visibility === 'PRIVATE' && <Eye className="w-3 h-3" />}
                  {statusLabel}
                </button>
              </div>

              {statusPopover && (
                <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Workflow Status</div>
                    <select
                      disabled={busyAction}
                      value={
                        page?.status === 'PUBLISHED'
                          ? 'PUBLISHED'
                          : page?.status === 'SCHEDULED'
                            ? 'SCHEDULED'
                            : reviewStatus === 'PENDING_REVIEW'
                              ? 'PENDING_REVIEW'
                              : 'DRAFT'
                      }
                      onChange={async (e) => {
                        const next = e.target.value;
                        try {
                          setBusyAction(true);
                          if (next === 'DRAFT') {
                            onUpdateDocument({
                              pageSettings: { ...doc.pageSettings, reviewStatus: 'NONE' },
                            });
                            if (page?.status === 'PUBLISHED' || page?.status === 'SCHEDULED') {
                              await onSwitchToDraft?.();
                            }
                          } else if (next === 'PENDING_REVIEW') {
                            onUpdateDocument({
                              pageSettings: { ...doc.pageSettings, reviewStatus: 'PENDING_REVIEW' },
                            });
                            if (page?.status === 'PUBLISHED' || page?.status === 'SCHEDULED') {
                              await onSwitchToDraft?.();
                            }
                          } else if (next === 'PUBLISHED') {
                            onUpdateDocument({
                              pageSettings: { ...doc.pageSettings, reviewStatus: 'NONE' },
                            });
                            await onPublishWithSchedule?.(null);
                          } else if (next === 'SCHEDULED') {
                            setSchedulePopover(true);
                          }
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="w-full px-2 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="PENDING_REVIEW">Pending Review</option>
                      <option value="PUBLISHED">Published</option>
                      <option value="SCHEDULED">Scheduled</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Visibility ({visibilityLabel})
                    </div>
                    {(
                      [
                        { id: 'PUBLIC', label: 'Public', desc: 'Visible to everyone.' },
                        { id: 'PRIVATE', label: 'Private', desc: 'Visible only to site admins.' },
                        { id: 'PASSWORD', label: 'Password Protected', desc: 'Protected with a password.' },
                      ] as const
                    ).map((opt) => (
                      <label key={opt.id} className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="cpe_page_visibility"
                          checked={visibility === opt.id}
                          onChange={() =>
                            onUpdateDocument({
                              pageSettings: {
                                ...doc.pageSettings,
                                visibility: opt.id,
                                ...(opt.id !== 'PASSWORD' ? { newPassword: '' } : {}),
                              },
                            })
                          }
                          className="mt-0.5"
                        />
                        <div>
                          <div className="font-semibold text-slate-800">{opt.label}</div>
                          <div className="text-[10px] text-slate-500">{opt.desc}</div>
                        </div>
                      </label>
                    ))}

                    {visibility === 'PASSWORD' && (
                      <div className="pt-1 space-y-1">
                        <input
                          type="password"
                          autoComplete="new-password"
                          placeholder={
                            doc.pageSettings?.hasPassword
                              ? 'Enter new password to change'
                              : 'Set page unlock password'
                          }
                          value={doc.pageSettings?.newPassword || ''}
                          onChange={(e) =>
                            onUpdateDocument({
                              pageSettings: { ...doc.pageSettings, newPassword: e.target.value },
                            })
                          }
                          className="w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                        />
                        {doc.pageSettings?.hasPassword && !doc.pageSettings?.newPassword && (
                          <div className="text-[10px] text-emerald-700 font-medium">
                            Password protection is active (hashed on server).
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Publish / Schedule Date */}
            <div className="p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Publish</span>
                <button
                  type="button"
                  onClick={() => setSchedulePopover((v) => !v)}
                  className="font-semibold text-blue-600 hover:underline inline-flex items-center gap-1 text-right"
                >
                  <Calendar className="w-3 h-3 shrink-0" />
                  {page?.scheduledAt
                    ? new Date(page.scheduledAt).toLocaleString()
                    : page?.publishedAt
                      ? new Date(page.publishedAt).toLocaleDateString()
                      : 'Immediately'}
                </button>
              </div>

              {schedulePopover && (
                <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <input
                    type="datetime-local"
                    value={scheduleInput}
                    onChange={(e) => setScheduleInput(e.target.value)}
                    className="w-full px-2 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyAction || !scheduleInput}
                      onClick={async () => {
                        if (!scheduleInput) return;
                        try {
                          setBusyAction(true);
                          await onPublishWithSchedule?.(new Date(scheduleInput).toISOString());
                          setSchedulePopover(false);
                        } finally {
                          setBusyAction(false);
                        }
                      }}
                      className="flex-1 py-1.5 rounded bg-blue-600 text-white font-bold text-[10px] disabled:opacity-50"
                    >
                      Schedule / Apply
                    </button>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={async () => {
                        setScheduleInput('');
                        if (page?.status === 'SCHEDULED') {
                          setBusyAction(true);
                          try {
                            await onPublishWithSchedule?.(null);
                          } finally {
                            setBusyAction(false);
                          }
                        }
                        setSchedulePopover(false);
                      }}
                      className="px-2.5 py-1.5 rounded border border-slate-200 bg-white text-slate-600 font-semibold text-[10px]"
                    >
                      Now
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Permalink / Slug Row */}
            <div className="p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Link</span>
                <button
                  type="button"
                  onClick={() => setSlugPopover((v) => !v)}
                  className="font-mono text-[11px] font-semibold text-blue-600 hover:underline truncate max-w-[175px]"
                >
                  /{doc.slug || 'auto-slug'}
                </button>
              </div>
              {slugPopover && (
                <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Permalink Slug</span>
                    <button
                      type="button"
                      onClick={() => onUpdateDocument({ slug: slugifyText(doc.title) })}
                      className="text-[10px] font-semibold text-blue-600 hover:underline"
                    >
                      Auto-from Title
                    </button>
                  </div>
                  <div className="flex items-center rounded border border-slate-200 overflow-hidden bg-white">
                    <span className="px-2 text-slate-400 font-mono">/</span>
                    <input
                      type="text"
                      value={doc.slug}
                      onChange={(e) => onUpdateDocument({ slug: slugifyText(e.target.value) })}
                      className="flex-1 px-1.5 py-1 outline-none font-mono text-[11px]"
                    />
                  </div>
                  {doc.slug && (
                    <a
                      href={buildPublicCustomPageUrl(doc.slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 hover:underline"
                    >
                      View Page: {buildPublicCustomPageUrl(doc.slug)} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Author */}
            <div className="p-2.5 flex items-center justify-between gap-2">
              <span className="text-slate-500">Author</span>
              <span className="font-semibold text-slate-700 truncate">{page?.createdBy || 'Administrator'}</span>
            </div>

            {/* Template */}
            {!hiddenPanels.includes('template') && (
              <div className="p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Template</span>
                  <div className="flex items-center gap-2 min-w-0">
                    {doc.templateId && onOpenTemplateEditor && (
                      <button
                        type="button"
                        onClick={() => onOpenTemplateEditor(doc.templateId!)}
                        title="Edit template"
                        className="text-slate-500 hover:text-blue-600"
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                    )}
                    {onCreateAndOpenTemplate && (
                      <button
                        type="button"
                        onClick={() => setNewTplFormOpen((v) => !v)}
                        title="Create template"
                        className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" /> New
                      </button>
                    )}
                  </div>
                </div>
                <select
                  aria-label="Page Template"
                  title={selectedTemplateName}
                  value={doc.templateId || ''}
                  onChange={(e) => onUpdateDocument({ templateId: e.target.value || null })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
                >
                  <option value="">Default Site Template</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.templateType})
                    </option>
                  ))}
                </select>

                {newTplFormOpen && onCreateAndOpenTemplate && (
                  <div className="p-2 rounded-lg border border-blue-200 bg-blue-50/50 space-y-2">
                    <input
                      type="text"
                      placeholder="Template name (e.g. Department Layout)"
                      value={newTplName}
                      onChange={(e) => setNewTplName(e.target.value)}
                      className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                    />
                    <div className="flex items-center gap-1.5">
                      <select
                        value={newTplType}
                        onChange={(e) => setNewTplType(e.target.value as CustomTemplateType)}
                        className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                      >
                        <option value="PAGE">PAGE</option>
                        <option value="FRONT_PAGE">FRONT_PAGE</option>
                        <option value="PARTIAL">PARTIAL</option>
                      </select>
                      <button
                        type="button"
                        disabled={creatingTpl || !newTplName.trim()}
                        onClick={async () => {
                          try {
                            setCreatingTpl(true);
                            await onCreateAndOpenTemplate({ name: newTplName.trim(), templateType: newTplType });
                          } finally {
                            setCreatingTpl(false);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-blue-600 text-white font-bold text-[10px] disabled:opacity-50"
                      >
                        {creatingTpl ? '...' : 'Create'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Template Mode Metadata */
          <div className="space-y-2.5">
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Template Slug</label>
              <input
                type="text"
                value={doc.slug}
                onChange={(e) => onUpdateDocument({ slug: slugifyText(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700">Template Type</label>
              <select
                value={templateType}
                onChange={(e) => onChangeTemplateType?.(e.target.value as CustomTemplateType)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
              >
                <option value="PAGE">Standard Page Template (PAGE)</option>
                <option value="FRONT_PAGE">Front Page Override (FRONT_PAGE)</option>
                <option value="HOME">Home / Blog Index (HOME)</option>
                <option value="HEADER">Header Part (HEADER)</option>
                <option value="FOOTER">Footer Part (FOOTER)</option>
                <option value="PARTIAL">Reusable Partial (PARTIAL)</option>
              </select>
            </div>
            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
              <div>
                <div className="font-semibold text-slate-800">Active Default Template</div>
                <div className="text-[10px] text-slate-500">Use automatically when matching {templateType}</div>
              </div>
              <input
                type="checkbox"
                checked={isDefaultTemplate}
                onChange={(e) => onChangeDefaultTemplate?.(e.target.checked)}
              />
            </label>
          </div>
        )}
      </div>

      {/* ── Collapsible WordPress Panels ───────────────────────────────────── */}
      {!isTemplateMode && !hiddenPanels.includes('discussion') && (
        <CollapsibleCard title="Discussion" defaultOpen={Boolean(doc.pageSettings?.discussion)}>
          <label className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <span className="font-semibold text-slate-800">Allow comments</span>
            <input
              type="checkbox"
              checked={Boolean(doc.pageSettings?.discussion?.allowComments)}
              onChange={(e) =>
                onUpdateDocument({
                  pageSettings: {
                    ...doc.pageSettings,
                    discussion: { ...(doc.pageSettings?.discussion || {}), allowComments: e.target.checked },
                  },
                })
              }
            />
          </label>
          <label className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <span className="font-semibold text-slate-800">Allow pingbacks & trackbacks</span>
            <input
              type="checkbox"
              checked={Boolean(doc.pageSettings?.discussion?.allowPingbacks)}
              onChange={(e) =>
                onUpdateDocument({
                  pageSettings: {
                    ...doc.pageSettings,
                    discussion: { ...(doc.pageSettings?.discussion || {}), allowPingbacks: e.target.checked },
                  },
                })
              }
            />
          </label>
        </CollapsibleCard>
      )}

      {!hiddenPanels.includes('excerpt') && (
        <CollapsibleCard title="Excerpt" defaultOpen={Boolean(doc.excerpt)}>
          <textarea
            placeholder="Write an excerpt (optional)..."
            value={doc.excerpt}
            onChange={(e) => onUpdateDocument({ excerpt: e.target.value })}
            rows={2}
            className="w-full px-2.5 py-2 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
        </CollapsibleCard>
      )}

      {!isTemplateMode && !hiddenPanels.includes('pageAttributes') && (
        <CollapsibleCard
          title="Page Attributes"
          defaultOpen={Boolean(doc.pageSettings?.parentPageId || doc.pageSettings?.menuOrder)}
          badge={doc.pageSettings?.menuOrder ? `Order ${doc.pageSettings.menuOrder}` : undefined}
        >
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600">Parent Page</label>
            <select
              value={doc.pageSettings?.parentPageId || ''}
              onChange={(e) =>
                onUpdateDocument({
                  pageSettings: { ...doc.pageSettings, parentPageId: e.target.value || null },
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="">(No parent — top level)</option>
              {parentPages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} (/{p.slug})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600">Order</label>
            <input
              type="number"
              min={0}
              value={doc.pageSettings?.menuOrder ?? 0}
              onChange={(e) =>
                onUpdateDocument({
                  pageSettings: { ...doc.pageSettings, menuOrder: Number(e.target.value || 0) },
                })
              }
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            />
          </div>
        </CollapsibleCard>
      )}

      <CollapsibleCard
        title="Page Layout & Options"
        defaultOpen
        badge={doc.pageSettings?.containerWidth || 'wide'}
      >
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-600">Container Width</label>
          <select
            value={doc.pageSettings?.containerWidth || 'wide'}
            onChange={(e) =>
              onUpdateDocument({
                pageSettings: { ...doc.pageSettings, containerWidth: e.target.value as any },
              })
            }
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
          >
            <option value="narrow">Narrow (768px)</option>
            <option value="standard">Standard (1024px)</option>
            <option value="wide">Wide (1280px)</option>
            <option value="full">Full Bleed (100%)</option>
          </select>
        </div>

        <label className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
          <div>
            <div className="font-semibold text-slate-800">College Header & Footer</div>
            <div className="text-[10px] text-slate-500">Wrap page inside WebsiteLayout</div>
          </div>
          <input
            type="checkbox"
            checked={doc.showHeaderFooter}
            onChange={(e) => onUpdateDocument({ showHeaderFooter: e.target.checked })}
          />
        </label>

        <label className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
          <div>
            <div className="font-semibold text-slate-800">Override Legacy Slug</div>
            <div className="text-[10px] text-slate-500">Replace legacy page if slug matches</div>
          </div>
          <input
            type="checkbox"
            checked={doc.overrideLegacyPage}
            onChange={(e) => onUpdateDocument({ overrideLegacyPage: e.target.checked })}
          />
        </label>

        {!isTemplateMode && (
          <label className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-800">Auto-Show Custom Fields</div>
              <div className="text-[10px] text-slate-500">Render Custom Fields below content</div>
            </div>
            <input
              type="checkbox"
              checked={Boolean(doc.pageSettings?.showCustomFieldsMeta)}
              onChange={(e) =>
                onUpdateDocument({
                  pageSettings: { ...doc.pageSettings, showCustomFieldsMeta: e.target.checked },
                })
              }
            />
          </label>
        )}
      </CollapsibleCard>

      {!isTemplateMode && !hiddenPanels.includes('featuredImage') && (
        <CollapsibleCard
          title="SEO Settings"
          defaultOpen={Boolean(doc.seoMeta?.metaTitle || doc.seoMeta?.metaDescription)}
        >
          <input
            type="text"
            placeholder="SEO Meta Title"
            value={doc.seoMeta?.metaTitle || ''}
            onChange={(e) => onUpdateDocument({ seoMeta: { ...doc.seoMeta, metaTitle: e.target.value } })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
          <textarea
            placeholder="SEO Meta Description"
            rows={2}
            value={doc.seoMeta?.metaDescription || ''}
            onChange={(e) => onUpdateDocument({ seoMeta: { ...doc.seoMeta, metaDescription: e.target.value } })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-blue-500"
          />
          <label className="flex items-center justify-between text-[11px] text-slate-600 cursor-pointer">
            <span>Discourage search engines (noindex)</span>
            <input
              type="checkbox"
              checked={Boolean(doc.seoMeta?.noIndex)}
              onChange={(e) => onUpdateDocument({ seoMeta: { ...doc.seoMeta, noIndex: e.target.checked } })}
            />
          </label>
        </CollapsibleCard>
      )}

      {!hiddenPanels.includes('customCss') && (
        <CollapsibleCard title="Page Custom CSS" defaultOpen={Boolean(doc.customCss)}>
          <textarea
            rows={3}
            placeholder=".hero-title { letter-spacing: -0.02em; }"
            value={doc.customCss}
            onChange={(e) => onUpdateDocument({ customCss: e.target.value })}
            className="w-full p-2.5 rounded-lg border border-slate-200 font-mono text-[11px]"
          />
        </CollapsibleCard>
      )}

      {!hiddenPanels.includes('revisions') && (
        <CollapsibleCard
          title="Revisions"
          badge={`${revisions.length || page?.revisionCount || 1}`}
        >
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {revisions.length === 0 ? (
              <div className="text-[11px] text-slate-400">No revisions saved yet.</div>
            ) : (
              revisions.map((rev) => (
                <div
                  key={rev.id}
                  className="p-2 rounded-lg border border-slate-200 bg-white flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 flex items-center gap-1">
                      <History className="w-3 h-3 text-blue-600" /> v{rev.revisionNumber} · {rev.note || 'Snapshot'}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {rev.createdBy} · {new Date(rev.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestoreRevision(rev.id)}
                    title="Restore to Draft"
                    className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </CollapsibleCard>
      )}

      {/* Move to trash button (WordPress Page Sidebar footer action) */}
      {!isTemplateMode && page?.id && onMoveToTrash && (
        <div className="pt-3 border-t border-slate-200">
          <button
            type="button"
            disabled={busyAction}
            onClick={async () => {
              if (!window.confirm(`Move "${doc.title || 'Untitled page'}" to Trash?`)) return;
              try {
                setBusyAction(true);
                await onMoveToTrash();
              } finally {
                setBusyAction(false);
              }
            }}
            className="w-full py-2 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold text-[11px] inline-flex items-center justify-center gap-1.5 transition"
          >
            <Trash2 className="w-3.5 h-3.5" /> Move to trash
          </button>
        </div>
      )}

      <MediaLibraryModal
        open={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelectMedia={(url) => {
          onUpdateDocument({ featuredImageUrl: url });
          setMediaModalOpen(false);
        }}
      />
    </div>
  );
};
