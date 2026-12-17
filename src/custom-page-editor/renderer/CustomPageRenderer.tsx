import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Lock, Pencil } from 'lucide-react';
import { PublicCustomPageData } from '../types/customPageEditor.types';
import { PublicBlockRenderer } from './PublicBlockRenderer';
import { CustomPageSurface } from './CustomPageSurface';
import { sanitizeSafeUrl } from '../utils/safeHtml';
import { collectPageImageUrls } from '../utils/mediaHelpers';
import { customPageEditorApi } from '../services/customPageEditorApi';
import { FootnotesProvider } from './FootnotesContext';
import { extractFootnoteRefs } from '../utils/richTextEnhance';
import { isLivePreviewFrame, postLivePreviewMessage } from '../../utils/livePreviewBridge';

interface CustomPageRendererProps {
  page: PublicCustomPageData;
}

export const CustomPageRenderer: React.FC<CustomPageRendererProps> = ({ page: initialPage }) => {
  const [unlockedPage, setUnlockedPage] = useState<PublicCustomPageData | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [contentPage, setContentPage] = useState(1);
  const [selectedLiveBlockId, setSelectedLiveBlockId] = useState<string | null>(null);
  const livePreviewActive = isLivePreviewFrame();

  const page = unlockedPage && unlockedPage.id === initialPage.id ? unlockedPage : initialPage;

  const readContentPageParam = () => {
    try {
      const n = Number(new URLSearchParams(window.location.search).get('cpe_page') || '1');
      return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
    } catch {
      return 1;
    }
  };

  const allBlocks = Array.isArray(page.blocks) ? page.blocks : [];
  const pageImageUrls = collectPageImageUrls(allBlocks);
  const footnoteRefs = extractFootnoteRefs(allBlocks);

  // Split top-level blocks by Page Break blocks
  const rawContentPages: typeof allBlocks[] = [];
  let currentPageBlocks: typeof allBlocks = [];
  for (const block of allBlocks) {
    if (block.type === 'PAGE_BREAK') {
      rawContentPages.push(currentPageBlocks);
      currentPageBlocks = [];
    } else {
      currentPageBlocks.push(block);
    }
  }
  rawContentPages.push(currentPageBlocks);
  const nonEmptyPages = rawContentPages.filter((p) => p.length > 0);
  const contentPages = nonEmptyPages.length > 0 ? nonEmptyPages : [[]];
  const totalContentPages = contentPages.length;
  const safeContentPage = Math.min(Math.max(1, contentPage), totalContentPages);
  const activePageBlocks = contentPages[safeContentPage - 1] || [];
  const moreIndex = allBlocks.findIndex(
    (b) => b.type === 'MORE' && Boolean(b.content?.hideTeaser)
  );
  const visiblePageBlocks =
    moreIndex >= 0
      ? activePageBlocks.filter((block) => {
          const globalIndex = allBlocks.indexOf(block);
          return globalIndex < 0 || globalIndex > moreIndex;
        })
      : activePageBlocks;

  const goToContentPage = (nextPage: number) => {
    const target = Math.min(Math.max(1, nextPage), totalContentPages);
    setContentPage(target);
    try {
      const url = new URL(window.location.href);
      if (target > 1) url.searchParams.set('cpe_page', String(target));
      else url.searchParams.delete('cpe_page');
      window.history.replaceState(null, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Ignore history failures
    }
  };

  useEffect(() => {
    setContentPage(readContentPageParam());
  }, [initialPage.id]);

  useEffect(() => {
    setUnlockedPage(null);
    setPasswordInput('');
    setUnlockError(null);
  }, [initialPage.id]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    try {
      setUnlocking(true);
      setUnlockError(null);
      const data = await customPageEditorApi.unlockPublicPage(page.slug, passwordInput);
      setUnlockedPage(data);
    } catch (err: any) {
      setUnlockError(err?.response?.data?.message || 'Incorrect password. Please try again.');
    } finally {
      setUnlocking(false);
    }
  };
  // Update SEO document title and meta description safely
  useEffect(() => {
    const prevTitle = document.title;
    const seoTitle = page.seoMeta?.metaTitle?.trim() || page.title;
    if (seoTitle) {
      document.title = seoTitle;
    }

    let metaDescEl = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    const prevDesc = metaDescEl?.getAttribute('content') || '';
    if (page.seoMeta?.metaDescription) {
      if (!metaDescEl) {
        metaDescEl = document.createElement('meta');
        metaDescEl.name = 'description';
        document.head.appendChild(metaDescEl);
      }
      metaDescEl.content = page.seoMeta.metaDescription;
    }

    let robotsMeta: HTMLMetaElement | null = null;
    if (page.seoMeta?.noIndex) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      robotsMeta.content = 'noindex, nofollow';
      document.head.appendChild(robotsMeta);
    }

    // Apply Site Identity favicon ("Use as site icon" or dedicated siteIconUrl) + apple-touch-icon
    const identity = page.globalStyles?.siteIdentity;
    const rawIcon = identity?.siteIconUrl || (identity?.useLogoAsIcon ? identity?.logoUrl : undefined);
    const safeIcon = sanitizeSafeUrl(rawIcon, true);
    let iconLink = document.querySelector('link[rel~="icon"]') as HTMLLinkElement | null;
    const prevIconHref = iconLink?.getAttribute('href') || '';
    const createdIconLink = !iconLink && Boolean(safeIcon && safeIcon !== '#');
    let appleIconLink = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement | null;
    const prevAppleHref = appleIconLink?.getAttribute('href') || '';
    const createdAppleLink = !appleIconLink && Boolean(safeIcon && safeIcon !== '#');

    if (safeIcon && safeIcon !== '#') {
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.href = safeIcon;

      if (!appleIconLink) {
        appleIconLink = document.createElement('link');
        appleIconLink.rel = 'apple-touch-icon';
        document.head.appendChild(appleIconLink);
      }
      appleIconLink.href = safeIcon;
    }

    return () => {
      document.title = prevTitle;
      if (metaDescEl && page.seoMeta?.metaDescription) {
        metaDescEl.content = prevDesc;
      }
      robotsMeta?.remove();
      if (iconLink && safeIcon && safeIcon !== '#') {
        if (createdIconLink) {
          iconLink.remove();
        } else {
          iconLink.href = prevIconHref;
        }
      }
      if (appleIconLink && safeIcon && safeIcon !== '#') {
        if (createdAppleLink) {
          appleIconLink.remove();
        } else {
          appleIconLink.href = prevAppleHref;
        }
      }
    };
  }, [page]);

  const wrapperTemplateBlocks =
    page.template && page.template.id !== page.id ? page.template.blocks || [] : [];
  const containsBlockType = (blocks: any[], type: string): boolean =>
    (blocks || []).some(
      (b) => b?.type === type || containsBlockType(b?.children || [], type)
    );
  const templateHasContentSlot = containsBlockType(wrapperTemplateBlocks, 'POST_CONTENT');
  const templateFooterBlocks = wrapperTemplateBlocks.filter(
    (b) => b.content?.slot === 'footer'
  );
  const templateHeaderBlocks = templateHasContentSlot
    ? []
    : wrapperTemplateBlocks.filter((b) => b.content?.slot !== 'footer');
  const templateBodyBlocks = templateHasContentSlot
    ? wrapperTemplateBlocks.filter((b) => b.content?.slot !== 'footer')
    : [];

  const pageContext = {
    id: page.id,
    slug: page.slug,
    title: page.title,
    excerpt: page.excerpt,
    publishedAt: page.publishedAt,
    createdBy: (page as any).createdBy as string | undefined,
    featuredImageUrl: page.featuredImageUrl,
    allBlocks,
  };

  const paginationNode = totalContentPages > 1 ? (
    <nav
      aria-label="Page Break pagination"
      className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 text-sm font-semibold"
    >
      <span className="opacity-75">
        Page {safeContentPage} of {totalContentPages}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safeContentPage <= 1}
          onClick={() => goToContentPage(safeContentPage - 1)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
        >
          Previous
        </button>
        {contentPages.map((_, idx) => {
          const n = idx + 1;
          return (
            <button
              key={n}
              type="button"
              onClick={() => goToContentPage(n)}
              aria-current={n === safeContentPage ? 'page' : undefined}
              className={`w-8 h-8 rounded-lg border text-xs font-bold ${
                n === safeContentPage
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              {n}
            </button>
          );
        })}
        <button
          type="button"
          disabled={safeContentPage >= totalContentPages}
          onClick={() => goToContentPage(safeContentPage + 1)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </nav>
  ) : null;

  const renderPageBlocks = () => (
    <>
      {visiblePageBlocks.map((block) => {
        const rendered = (
          <PublicBlockRenderer
            key={block.id}
            block={block}
            pageTitle={page.title}
            globalStyles={page.globalStyles}
            customFields={page.customFields}
            featuredImageUrl={page.featuredImageUrl}
            pageImageUrls={pageImageUrls}
            pageContext={pageContext}
          />
        );

        if (!livePreviewActive) return rendered;

        const isSelected = selectedLiveBlockId === block.id;
        return (
          <div
            key={block.id}
            data-cpe-block-id={block.id}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelectedLiveBlockId(block.id);
              postLivePreviewMessage(window.parent, {
                type: 'CPE_SELECT_BLOCK',
                payload: { pageId: page.id, blockId: block.id, blockType: block.type },
              });
            }}
            className={`group relative cursor-pointer transition-all ${
              isSelected
                ? 'ring-2 ring-blue-600 ring-offset-2 rounded-sm'
                : 'hover:outline-2 hover:outline-dashed hover:outline-blue-500/80 rounded-sm'
            }`}
          >
            <span
              className={`pointer-events-none absolute -top-3 left-2 z-20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shadow-xs transition-opacity ${
                isSelected
                  ? 'bg-blue-600 text-white opacity-100'
                  : 'bg-slate-900 text-white opacity-0 group-hover:opacity-100'
              }`}
            >
              {block.type.replace(/_/g, ' ')} — Click to Edit
            </span>
            {rendered}
          </div>
        );
      })}
      {paginationNode}
    </>
  );

  const isEditorPreviewOpen = (() => {
    try {
      return new URLSearchParams(window.location.search).get('editor_preview') === '1';
    } catch {
      return false;
    }
  })();

  const showPreviewBanner = page.isPreview && !isEditorPreviewOpen;

  const headerExtras = (
    <>
      {templateHeaderBlocks.length > 0 && (
        <div className="space-y-4">
          {templateHeaderBlocks.map((block) => (
            <PublicBlockRenderer
              key={`tpl-h-${block.id}`}
              block={block}
              pageTitle={page.title}
              globalStyles={page.globalStyles}
              featuredImageUrl={page.featuredImageUrl}
              pageImageUrls={pageImageUrls}
              pageContext={pageContext}
            />
          ))}
        </div>
      )}

      {showPreviewBanner && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <Eye className="w-4 h-4 text-amber-600" />
            Draft Preview Mode — Unsaved changes may not be published yet.
          </span>
          <Link
            to={`/admin/custom-page-editor/${page.id}`}
            className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline"
          >
            <Pencil className="w-3.5 h-3.5" /> Back to Editor
          </Link>
        </div>
      )}
    </>
  );

  const footerExtras =
    templateFooterBlocks.length > 0 ? (
      <div className="space-y-4">
        {templateFooterBlocks.map((block) => (
          <PublicBlockRenderer
            key={`tpl-f-${block.id}`}
            block={block}
            pageTitle={page.title}
            globalStyles={page.globalStyles}
            featuredImageUrl={page.featuredImageUrl}
            pageImageUrls={pageImageUrls}
            pageContext={pageContext}
          />
        ))}
      </div>
    ) : null;

  const innerContent = (
    <CustomPageSurface
      title={page.title}
      excerpt={page.excerpt}
      pageSettings={page.pageSettings}
      globalStyles={page.globalStyles}
      customCss={page.customCss}
      blocks={page.blocks}
      customFields={page.customFields}
      showTitle={
        page.pageSettings?.showPageTitle !== false &&
        page.template?.settings?.showPageTitle !== false
      }
      showCustomFieldsMeta={Boolean(page.pageSettings?.showCustomFieldsMeta)}
      headerExtras={headerExtras}
      footerExtras={footerExtras}
    >
      {page.isPasswordLocked ? (
        <form
          onSubmit={handleUnlockSubmit}
          className="max-w-md mx-auto my-8 p-6 rounded-2xl border border-slate-200 bg-slate-50 shadow-xs space-y-4 text-center"
        >
          <div className="w-11 h-11 rounded-full bg-slate-900 text-white mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">Protected Content</h2>
            <p className="text-sm text-slate-600">
              This page is password protected. Enter the password below to view its content.
            </p>
          </div>
          {unlockError && (
            <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {unlockError}
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              type="password"
              required
              placeholder="Enter page password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={unlocking}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold disabled:opacity-50"
            >
              {unlocking ? '...' : 'Enter'}
            </button>
          </div>
        </form>
      ) : templateHasContentSlot ? (
        templateBodyBlocks.map((tplBlock) => (
          <PublicBlockRenderer
            key={`tpl-b-${tplBlock.id}`}
            block={tplBlock}
            pageTitle={page.title}
            globalStyles={page.globalStyles}
            customFields={page.customFields}
            featuredImageUrl={page.featuredImageUrl}
            pageImageUrls={pageImageUrls}
            pageContext={pageContext}
            renderContentSlot={renderPageBlocks}
          />
        ))
      ) : (
        renderPageBlocks()
      )}
    </CustomPageSurface>
  );

  const contentWithFootnotes = (
    <FootnotesProvider refs={footnoteRefs}>{innerContent}</FootnotesProvider>
  );

  // Blank Canvas Mode: full-viewport clean wrapper without header/footer distraction
  if (!page.showHeaderFooter) {
    return <div className="fixed inset-0 z-40 overflow-y-auto bg-white">{contentWithFootnotes}</div>;
  }

  return contentWithFootnotes;
};
