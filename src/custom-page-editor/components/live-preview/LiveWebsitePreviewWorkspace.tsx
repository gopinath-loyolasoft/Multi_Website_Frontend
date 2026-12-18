import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  FilePlus2,
  Menu as MenuIcon,
  Save,
  Globe,
  CheckCircle2,
  Loader2,
  Pencil,
  ExternalLink,
  X,
  Sparkles,
  RotateCw,
} from 'lucide-react';
import { useTenant } from '../../../tenant/TenantContext';
import { usePermissions } from '../../../contexts/PermissionContext';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { CustomPageDetail, EditorBlock, ViewportDevice } from '../../types/customPageEditor.types';
import { findBlockById, updateBlockById } from '../../utils/blockTree';
import {
  buildLivePreviewUrl,
  isSameOriginMessage,
  LivePreviewPageInfo,
  postLivePreviewMessage,
} from '../../../utils/livePreviewBridge';
import { CreatePageFromPreviewModal } from './CreatePageFromPreviewModal';
import { LiveMenuManagerDrawer } from './LiveMenuManagerDrawer';

export const LiveWebsitePreviewWorkspace: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSlug = searchParams.get('slug') || 'home';
  const { siteConfig } = useTenant();
  const { hasPermission } = usePermissions();
  const canManagePages = hasPermission('PAGE_MANAGE');
  const canPublishPages = hasPermission('PAGE_PUBLISH');
  const canManageMenus = hasPermission('MENU_MANAGE');

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [iframeSrc, setIframeSrc] = useState<string>(() => buildLivePreviewUrl(initialSlug));
  const [iframeKey, setIframeKey] = useState(0);
  const [device, setDevice] = useState<ViewportDevice>('desktop');

  // Active page state synced from iframe
  const [activePageInfo, setActivePageInfo] = useState<LivePreviewPageInfo | null>(null);
  const [activeCustomPage, setActiveCustomPage] = useState<CustomPageDetail | null>(null);
  const [draftBlocks, setDraftBlocks] = useState<EditorBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Modals / Drawers
  const [showCreatePage, setShowCreatePage] = useState(false);
  const [showMenuManager, setShowMenuManager] = useState(false);

  const token = localStorage.getItem('college_auth_token');
  useEffect(() => {
    if (!token) {
      navigate('/admin/login', { replace: true });
    }
  }, [token, navigate]);

  const showToast = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToastMsg({ type, text });
    window.setTimeout(() => setToastMsg(null), 3500);
  };

  // Load full CustomPageDetail when iframe reports a custom page
  const loadCustomPageDetail = async (pageId: string) => {
    try {
      const detail = await customPageEditorApi.getPageById(pageId);
      setActiveCustomPage(detail);
      const blocks =
        detail.draftBlocks && detail.draftBlocks.length > 0
          ? detail.draftBlocks
          : detail.blocks || [];
      setDraftBlocks(blocks);
      setIsDirty(false);
    } catch {
      setActiveCustomPage(null);
    }
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isSameOriginMessage(event)) return;
      const msg = event.data;
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'CPE_PREVIEW_READY') {
        const info = msg.payload as LivePreviewPageInfo;
        setActivePageInfo(info);
        setSelectedBlockId(null);
        if (info.pageType === 'custom' && info.customPageId) {
          loadCustomPageDetail(info.customPageId);
        } else {
          setActiveCustomPage(null);
          setDraftBlocks([]);
          setIsDirty(false);
        }
      }

      if (msg.type === 'CPE_SELECT_BLOCK') {
        const { pageId, blockId } = msg.payload || {};
        if (blockId) {
          setSelectedBlockId(blockId);
          if (pageId && activeCustomPage?.id !== pageId) {
            loadCustomPageDetail(pageId);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeCustomPage?.id]);

  const selectedBlock = selectedBlockId ? findBlockById(draftBlocks, selectedBlockId) : null;

  const updateSelectedBlock = (updater: (block: EditorBlock) => EditorBlock) => {
    if (!selectedBlockId || !activeCustomPage) return;
    const nextBlocks = updateBlockById(draftBlocks, selectedBlockId, updater);
    setDraftBlocks(nextBlocks);
    setIsDirty(true);
    postLivePreviewMessage(iframeRef.current?.contentWindow, {
      type: 'CPE_SYNC_DRAFT_BLOCKS',
      payload: { pageId: activeCustomPage.id, blocks: nextBlocks },
    });
  };

  const handleSaveDraft = async (): Promise<boolean> => {
    if (!activeCustomPage) return false;
    try {
      setSaving(true);
      const updated = await customPageEditorApi.saveDraft(activeCustomPage.id, {
        title: activeCustomPage.title,
        slug: activeCustomPage.slug,
        excerpt: activeCustomPage.excerpt || undefined,
        featuredImageUrl: activeCustomPage.featuredImageUrl || undefined,
        showHeaderFooter: activeCustomPage.showHeaderFooter,
        overrideLegacyPage: activeCustomPage.overrideLegacyPage,
        blocks: draftBlocks,
        pageSettings: activeCustomPage.pageSettings,
        seoMeta: activeCustomPage.seoMeta,
        customFields: activeCustomPage.customFields,
        customCss: activeCustomPage.customCss || undefined,
      });
      setActiveCustomPage(updated);
      setIsDirty(false);
      showToast('Draft saved. Unpublished changes remain hidden from public visitors.');
      return true;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save draft.', 'err');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!activeCustomPage) return;
    try {
      setPublishing(true);
      if (isDirty) {
        const savedOk = await handleSaveDraft();
        if (!savedOk) return;
      }
      const published = await customPageEditorApi.publishPage(activeCustomPage.id, {
        revisionNote: 'Published from Live Website Preview',
      });
      setActiveCustomPage(published);
      setIsDirty(false);
      showToast(`"${published.title}" published to the live college website!`);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Publish failed.', 'err');
    } finally {
      setPublishing(false);
    }
  };

  const handleConvertLegacyToCustom = async () => {
    if (!activePageInfo) return;
    try {
      setSaving(true);
      const created = await customPageEditorApi.createPage({
        title: activePageInfo.title || activePageInfo.slug,
        slug: activePageInfo.slug,
        showHeaderFooter: true,
        overrideLegacyPage: true,
        starterBlocks: [
          {
            id: `blk_${Date.now().toString(36)}_h1`,
            type: 'HEADING',
            content: { text: activePageInfo.title || activePageInfo.slug, level: 1 },
            styles: {},
          },
          {
            id: `blk_${Date.now().toString(36)}_p1`,
            type: 'PARAGRAPH',
            content: { text: 'Customize this page visually using blocks and sections.' },
            styles: {},
          },
        ],
      });
      navigate(`/admin/custom-page-editor/${created.id}`);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Could not create custom override.', 'err');
    } finally {
      setSaving(false);
    }
  };

  if (!token) return null;

  const siteName = siteConfig?.settings?.siteName || siteConfig?.tenant?.name || 'College Website';
  const activeSlug = activePageInfo?.slug || initialSlug;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100">
      {/* Top WordPress-Style Site Editor Bar */}
      <header className="h-14 px-3 sm:px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
        {/* Left: Exit + Site & Page Info */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/admin/custom-page-editor')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit Preview</span>
          </button>

          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-800 min-w-0">
            <Globe className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="text-xs font-bold text-white truncate max-w-[160px]">{siteName}</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[11px] font-mono text-blue-300 truncate max-w-[160px]">
              /{activeSlug === 'home' ? '' : activeSlug}
            </span>
            {activeCustomPage && (
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                  activeCustomPage.status === 'PUBLISHED' && !isDirty
                    ? 'bg-emerald-900/60 text-emerald-300'
                    : 'bg-amber-900/60 text-amber-300'
                }`}
              >
                {isDirty ? 'Unsaved' : activeCustomPage.status}
              </span>
            )}
          </div>
        </div>

        {/* Center: Viewport Switcher */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {(['desktop', 'tablet', 'mobile'] as ViewportDevice[]).map((d) => {
            const Icon = d === 'desktop' ? Monitor : d === 'tablet' ? Tablet : Smartphone;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  device === d ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="capitalize">{d}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIframeKey((k) => k + 1)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
            title="Reload Live Preview"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Create Page, Menus, Save Draft, Publish */}
        <div className="flex items-center gap-2 shrink-0">
          {canManagePages && (
            <button
              type="button"
              onClick={() => setShowCreatePage(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Create New Page</span>
            </button>
          )}

          {canManageMenus && (
            <button
              type="button"
              onClick={() => setShowMenuManager(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition cursor-pointer"
            >
              <MenuIcon className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Menus</span>
            </button>
          )}

          {activeCustomPage ? (
            <>
              <button
                type="button"
                onClick={() => navigate(`/admin/custom-page-editor/${activeCustomPage.id}`)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Full Editor</span>
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={saving || !isDirty || !canManagePages}
                title={!canManagePages ? 'Requires PAGE_MANAGE permission' : 'Save Draft'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 disabled:opacity-40 cursor-pointer"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing || !canPublishPages}
                title={!canPublishPages ? 'Requires PAGE_PUBLISH permission' : 'Publish Live'}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 cursor-pointer shadow-sm shadow-blue-600/30"
              >
                {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>Publish</span>
              </button>
            </>
          ) : (
            activePageInfo?.pageType === 'legacy' && canManagePages && (
              <button
                type="button"
                onClick={handleConvertLegacyToCustom}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Customize in Page Editor</span>
              </button>
            )
          )}
        </div>
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-[80] px-4 py-2 rounded-xl text-xs font-bold shadow-xl border ${
            toastMsg.type === 'ok'
              ? 'bg-emerald-950/95 border-emerald-700 text-emerald-200'
              : 'bg-red-950/95 border-red-700 text-red-200'
          }`}
        >
          {toastMsg.text}
        </div>
      )}

      {/* Main Split View: Live Website Iframe + Click-to-Edit Inspector */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div className="flex-1 bg-slate-950 p-2 sm:p-4 flex justify-center overflow-auto">
          <div
            className={`h-full bg-white rounded-xl overflow-hidden shadow-2xl border border-slate-800 transition-all duration-300 ${
              device === 'tablet'
                ? 'w-full max-w-[768px]'
                : device === 'mobile'
                ? 'w-full max-w-[375px]'
                : 'w-full'
            }`}
          >
            <iframe
              key={iframeKey}
              ref={iframeRef}
              src={iframeSrc}
              title="Live College Website Preview"
              className="w-full h-full border-0 bg-white"
            />
          </div>
        </div>

        {/* Click-to-Edit Block Inspector Sidebar */}
        {selectedBlock && activeCustomPage && (
          <aside className="w-80 sm:w-96 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white uppercase tracking-wider">
                  Edit {selectedBlock.type.replace(/_/g, ' ')}
                </div>
                <div className="text-[11px] text-slate-400">
                  Changes preview live — save draft or publish when ready
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBlockId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {/* Text / Heading / Paragraph / Quote / Button text */}
              {(selectedBlock.content?.text !== undefined ||
                ['HEADING', 'PARAGRAPH', 'TEXT_BLOCK', 'QUOTE', 'BUTTON'].includes(selectedBlock.type)) && (
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">Text Content</label>
                  <textarea
                    rows={selectedBlock.type === 'PARAGRAPH' || selectedBlock.type === 'TEXT_BLOCK' ? 4 : 2}
                    value={String(selectedBlock.content?.text ?? '')}
                    onChange={(e) =>
                      updateSelectedBlock((blk) => ({
                        ...blk,
                        content: { ...(blk.content || {}), text: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {/* Cover / Hero Banner Title & Subtitle */}
              {selectedBlock.type === 'COVER' && (
                <>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1.5">Banner Title</label>
                    <input
                      type="text"
                      value={String(selectedBlock.content?.title ?? '')}
                      onChange={(e) =>
                        updateSelectedBlock((blk) => ({
                          ...blk,
                          content: { ...(blk.content || {}), title: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1.5">Banner Subtitle</label>
                    <textarea
                      rows={2}
                      value={String(selectedBlock.content?.subtitle ?? '')}
                      onChange={(e) =>
                        updateSelectedBlock((blk) => ({
                          ...blk,
                          content: { ...(blk.content || {}), subtitle: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}

              {/* Image / Cover Background URL */}
              {(selectedBlock.content?.url !== undefined ||
                ['IMAGE', 'COVER', 'VIDEO', 'MEDIA_TEXT'].includes(selectedBlock.type)) && (
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">Media / Image URL</label>
                  <input
                    type="text"
                    value={String(selectedBlock.content?.url ?? selectedBlock.content?.mediaUrl ?? '')}
                    onChange={(e) =>
                      updateSelectedBlock((blk) => ({
                        ...blk,
                        content: {
                          ...(blk.content || {}),
                          ...(blk.type === 'MEDIA_TEXT'
                            ? { mediaUrl: e.target.value }
                            : { url: e.target.value }),
                        },
                      }))
                    }
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {/* Button Link */}
              {(selectedBlock.type === 'BUTTON' || selectedBlock.content?.href !== undefined) && (
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">Button / Link URL</label>
                  <input
                    type="text"
                    value={String(selectedBlock.content?.url ?? selectedBlock.content?.href ?? '')}
                    onChange={(e) =>
                      updateSelectedBlock((blk) => ({
                        ...blk,
                        content: {
                          ...(blk.content || {}),
                          url: e.target.value,
                          href: e.target.value,
                        },
                      }))
                    }
                    placeholder="/admissions"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {/* Layout Alignment & Colors */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">Alignment</label>
                  <select
                    value={selectedBlock.styles?.typography?.textAlign || 'left'}
                    onChange={(e) =>
                      updateSelectedBlock((blk) => ({
                        ...blk,
                        styles: {
                          ...(blk.styles || {}),
                          typography: {
                            ...(blk.styles?.typography || {}),
                            textAlign: e.target.value as 'left' | 'center' | 'right' | 'justify',
                          },
                        },
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Text Color</label>
                    <input
                      type="color"
                      value={selectedBlock.styles?.color?.text || '#0f172a'}
                      onChange={(e) =>
                        updateSelectedBlock((blk) => ({
                          ...blk,
                          styles: {
                            ...(blk.styles || {}),
                            color: { ...(blk.styles?.color || {}), text: e.target.value },
                          },
                        }))
                      }
                      className="w-full h-9 rounded-lg bg-slate-950 border border-slate-700 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-300 mb-1">Background</label>
                    <input
                      type="color"
                      value={selectedBlock.styles?.color?.background || '#ffffff'}
                      onChange={(e) =>
                        updateSelectedBlock((blk) => ({
                          ...blk,
                          styles: {
                            ...(blk.styles || {}),
                            color: { ...(blk.styles?.color || {}), background: e.target.value },
                          },
                        }))
                      }
                      className="w-full h-9 rounded-lg bg-slate-950 border border-slate-700 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/admin/custom-page-editor/${activeCustomPage.id}`)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-300 font-bold border border-slate-700 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Full Block & Layout Editor</span>
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Create New Page Modal */}
      <CreatePageFromPreviewModal
        isOpen={showCreatePage}
        onClose={() => setShowCreatePage(false)}
        onCreatedForEditor={(page) => {
          setShowCreatePage(false);
          navigate(`/admin/custom-page-editor/${page.id}`);
        }}
        onCreatedForLivePreview={(page) => {
          setShowCreatePage(false);
          setIframeSrc(buildLivePreviewUrl(page.slug));
          setIframeKey((k) => k + 1);
          showToast(`Draft page "${page.title}" created at /${page.slug}.`);
        }}
      />

      {/* Menu & Submenu Manager Drawer */}
      <LiveMenuManagerDrawer
        isOpen={showMenuManager}
        onClose={() => setShowMenuManager(false)}
        initialSlug={activeCustomPage?.slug || activeSlug}
        initialTitle={activeCustomPage?.title || activePageInfo?.title}
        onMenusUpdated={() => {
          postLivePreviewMessage(iframeRef.current?.contentWindow, {
            type: 'CPE_REFRESH_SITE_CONFIG',
          });
        }}
      />
    </div>
  );
};
