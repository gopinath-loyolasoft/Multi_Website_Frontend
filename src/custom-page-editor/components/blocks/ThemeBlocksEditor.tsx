import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  FileText,
  GraduationCap,
  Home,
  Image as ImageIcon,
  LayoutTemplate,
  LogIn,
  MessageSquare,
  Pencil,
  Tag,
  Timer,
  User,
} from 'lucide-react';
import {
  CustomFieldEntry,
  CustomPageStyles,
  CustomPageTemplate,
  EditorBlock,
} from '../../types/customPageEditor.types';
import { useTenant } from '../../../tenant/TenantContext';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { sanitizeSafeUrl } from '../../utils/safeHtml';
import { filterCustomFields } from '../../utils/customFieldsHelper';
import { buildGridTemplateColumns } from './blockStyleMapper';

interface ThemeBlocksEditorProps {
  block: EditorBlock;
  pageTitle?: string;
  globalStyles?: CustomPageStyles | null;
  customFields?: CustomFieldEntry[];
  templates?: CustomPageTemplate[];
  onUpdateContent?: (id: string, partial: Record<string, any>) => void;
  onOpenTemplateEditor?: (templateId: string) => void;
  renderChildBlocks?: (children: EditorBlock[]) => React.ReactNode;
}

export const ThemeBlocksEditor: React.FC<ThemeBlocksEditorProps> = ({
  block,
  pageTitle = 'Current Page',
  globalStyles,
  customFields = [],
  templates = [],
  onUpdateContent,
  onOpenTemplateEditor,
  renderChildBlocks,
}) => {
  const { siteConfig } = useTenant();
  const c = block.content || {};
  const [navPages, setNavPages] = useState<{ id: string; slug: string; title: string; excerpt?: string }[]>([]);
  const [queryPage, setQueryPage] = useState(1);

  useEffect(() => {
    const needsNavPages =
      block.type === 'PAGE_LIST' ||
      (block.type === 'QUERY_LOOP' && c.sourceMode === 'pages');
    if (!needsNavPages) return;
    let active = true;
    customPageEditorApi
      .getPublishedNavList()
      .then((list) => {
        if (active) setNavPages(list);
      })
      .catch(() => {
        if (active) setNavPages([]);
      });
    return () => {
      active = false;
    };
  }, [block.type, c.sourceMode]);

  const resolvedSiteName =
    globalStyles?.siteIdentity?.siteTitle?.trim() ||
    siteConfig?.settings?.siteName ||
    siteConfig?.tenant?.name ||
    'College Portal';

  switch (block.type) {
    case 'SITE_LOGO': {
      const logoUrl = sanitizeSafeUrl(
        c.customLogoUrl || globalStyles?.siteIdentity?.logoUrl || siteConfig?.settings?.logoUrl
      );
      const justifyCls =
        c.align === 'center' ? 'justify-center' : c.align === 'right' ? 'justify-end' : 'justify-start';
      const shapeCls = c.styleVariant === 'rounded' ? 'rounded-full object-cover' : 'rounded-lg object-contain';
      return (
        <div className={`flex items-center gap-3 ${justifyCls}`}>
          {logoUrl && logoUrl !== '#' ? (
            <img
              src={logoUrl}
              alt={resolvedSiteName}
              style={{ width: c.width || '56px', height: c.width || '56px' }}
              className={shapeCls}
            />
          ) : (
            <div className={`w-12 h-12 bg-blue-600 text-white flex items-center justify-center ${c.styleVariant === 'rounded' ? 'rounded-full' : 'rounded-xl'}`}>
              <GraduationCap className="w-6 h-6" />
            </div>
          )}
          {c.showTitle !== false && (
            <div>
              <span className="font-extrabold text-base text-slate-900 block">{resolvedSiteName}</span>
              {globalStyles?.siteIdentity?.siteTagline && (
                <span className="text-[11px] text-slate-500 block">{globalStyles.siteIdentity.siteTagline}</span>
              )}
            </div>
          )}
        </div>
      );
    }

    case 'SITE_TITLE':
      return (
        <div className="font-extrabold text-xl tracking-tight text-slate-900">
          {c.customTitle || resolvedSiteName}
        </div>
      );

    case 'SITE_TAGLINE':
      return (
        <p
          style={{ textAlign: c.align }}
          className="text-sm text-slate-500 font-medium"
        >
          {c.customTagline || globalStyles?.siteIdentity?.siteTagline || 'Inspiring Academic Excellence & Discovery'}
        </p>
      );

    case 'NAVIGATION': {
      const items: { label: string; url: string }[] = Array.isArray(c.items) ? c.items : [];
      const isVertical = c.orientation === 'vertical';
      return (
        <nav className={`flex ${isVertical ? 'flex-col gap-2' : 'flex-wrap items-center gap-4'}`}>
          {items.map((item, idx) => (
            <span
              key={idx}
              className="text-xs font-semibold text-slate-700 hover:text-blue-600 cursor-pointer px-2 py-1 rounded hover:bg-slate-100"
            >
              {item.label}
            </span>
          ))}
        </nav>
      );
    }

    case 'BREADCRUMBS': {
      const sep = c.separator || '/';
      return (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="font-semibold text-blue-600">{c.rootLabel || 'Home'}</span>
          <span>{sep === '>' ? <ChevronRight className="w-3.5 h-3.5 inline" /> : sep}</span>
          <span className="font-semibold text-slate-800">{pageTitle}</span>
        </div>
      );
    }

    case 'PAGE_LIST': {
      const isHorizontal = c.layout === 'horizontal';
      return (
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Published Custom Pages ({navPages.length})
          </div>
          {navPages.length === 0 ? (
            <div className="p-3 rounded-lg border border-dashed border-slate-200 text-xs text-slate-400">
              No published custom pages yet — published pages will appear here automatically.
            </div>
          ) : (
            <ul className={`flex ${isHorizontal ? 'flex-wrap gap-3' : 'flex-col gap-1.5'}`}>
              {navPages.map((p) => (
                <li
                  key={p.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  <span>{p.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">/{p.slug}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }

    case 'QUERY_LOOP': {
      const allCards: { title: string; date?: string; excerpt?: string; imageUrl?: string; linkUrl?: string }[] =
        c.sourceMode === 'pages'
          ? navPages.map((p) => ({
              title: p.title,
              excerpt: p.excerpt,
              linkUrl: `/${p.slug}`,
              date: 'Published Page',
            }))
          : Array.isArray(c.items)
            ? c.items
            : [];

      const perPage = Math.max(1, Math.min(12, Number(c.perPage || 6)));
      const totalPages = Math.max(1, Math.ceil(allCards.length / perPage));
      const safePage = Math.min(queryPage, totalPages);
      const visibleCards =
        c.showPagination === false
          ? allCards.slice(0, perPage)
          : allCards.slice((safePage - 1) * perPage, safePage * perPage);

      const cols = Math.min(4, Math.max(1, Number(c.columns || 3)));
      const isList = c.layoutMode === 'list';

      if (visibleCards.length === 0) {
        return (
          <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500">
            {c.noResultsText || 'No matching items found.'}
          </div>
        );
      }

      return (
        <div className="space-y-4">
          <div
            style={
              isList
                ? { display: 'flex', flexDirection: 'column', gap: '14px' }
                : {
                    display: 'grid',
                    gridTemplateColumns: buildGridTemplateColumns({
                      gridMode: c.gridMode,
                      columns: cols,
                      maxColumns: c.maxColumns,
                      minColumnWidth: c.minColumnWidth,
                      fillAvailableSpace: c.fillAvailableSpace,
                      gap: '20px',
                    }),
                    gap: '20px',
                  }
            }
          >
            {visibleCards.map((card, idx) => {
              const safeImg = sanitizeSafeUrl(card.imageUrl);
              return (
                <div
                  key={idx}
                  className={`rounded-xl border border-slate-200 bg-white overflow-hidden flex ${
                    isList ? 'flex-row items-stretch' : 'flex-col justify-between'
                  }`}
                >
                  {c.showImage !== false && (
                    safeImg && safeImg !== '#' ? (
                      <img
                        src={safeImg}
                        alt={card.title}
                        className={isList ? 'w-36 h-auto object-cover shrink-0' : 'w-full h-36 object-cover'}
                      />
                    ) : (
                      <div
                        className={`${
                          isList ? 'w-32 shrink-0' : 'w-full h-32'
                        } bg-slate-100 flex items-center justify-center text-slate-400`}
                      >
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )
                  )}
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="p-4 space-y-1.5">
                      {c.showDate !== false && card.date && (
                        <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                          {card.date}
                        </div>
                      )}
                      <h4
                        className={`text-sm font-bold text-slate-900 ${
                          c.linkTitle !== false && card.linkUrl ? 'underline decoration-slate-300' : ''
                        }`}
                      >
                        {card.title}
                      </h4>
                      {card.excerpt && <p className="text-xs text-slate-600 leading-relaxed">{card.excerpt}</p>}
                    </div>
                    <div className="px-4 pb-3">
                      <span
                        style={{ color: globalStyles?.palette?.primary || '#1d4ed8' }}
                        className="text-xs font-bold"
                      >
                        Read More →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {c.showPagination !== false && totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setQueryPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setQueryPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-slate-200 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    case 'CUSTOM_FIELDS': {
      const items = filterCustomFields(customFields, {
        mode: c.mode === 'key' ? 'key' : 'all',
        keyFilter: c.keyFilter,
        excludeHiddenKeys: c.excludeHiddenKeys !== false,
      });
      const layoutStyle = c.layoutStyle || 'list';

      if (items.length === 0) {
        return (
          <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 flex items-center gap-2">
            <Tag className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{c.emptyText || 'No custom fields assigned to this page yet.'}</span>
          </div>
        );
      }

      if (layoutStyle === 'cards') {
        return (
          <div className="grid cpe-sm:grid-cols-2 cpe-lg:grid-cols-3 gap-3">
            {items.map((item) => (
              <div key={item.id} className="p-3 rounded-xl border border-slate-200 bg-white space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600">{item.key}</div>
                <div className="text-xs font-semibold text-slate-800 whitespace-pre-wrap">{item.value}</div>
              </div>
            ))}
          </div>
        );
      }

      if (layoutStyle === 'table') {
        return (
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-xs">
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="bg-white">
                    <th className="px-3.5 py-2 font-bold text-slate-700 bg-slate-50 w-1/3">{item.key}</th>
                    <td className="px-3.5 py-2 text-slate-600 whitespace-pre-wrap">{item.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      return (
        <ul className="space-y-1.5 text-xs">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-baseline gap-1.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80">
              <span className="font-bold text-slate-800">{item.key}:</span>
              <span className="text-slate-600 whitespace-pre-wrap">{item.value}</span>
            </li>
          ))}
        </ul>
      );
    }

    case 'TEMPLATE_PART': {
      const areaUpper = String(c.area || 'header').toUpperCase();
      const matchingParts = templates.filter((t) => t.templateType === areaUpper || ['HEADER', 'FOOTER', 'PARTIAL'].includes(t.templateType));
      const chosenPart = templates.find((t) => t.id === c.templatePartId);

      if (!chosenPart) {
        return (
          <div className="rounded-xl border-2 border-dashed border-teal-300 bg-teal-50/40 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-teal-800">
                <LayoutTemplate className="w-4 h-4" /> Template Part ({areaUpper})
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-100 text-teal-700 font-semibold">
                Site Structure
              </span>
            </div>
            {onUpdateContent && matchingParts.length > 0 ? (
              <div className="flex items-center gap-2">
                <select
                  value=""
                  onChange={(e) => {
                    const picked = templates.find((t) => t.id === e.target.value);
                    if (picked) {
                      onUpdateContent(block.id, {
                        templatePartId: picked.id,
                        title: picked.name,
                        area: picked.templateType.toLowerCase(),
                      });
                    }
                  }}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-teal-200 bg-white font-semibold text-slate-700"
                >
                  <option value="">-- Choose an existing Template Part --</option>
                  {matchingParts.map((tp) => (
                    <option key={tp.id} value={tp.id}>
                      {tp.name} ({tp.templateType})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-[11px] text-teal-700">
                Select an existing part or click Start Blank in the Block Inspector sidebar.
              </p>
            )}
          </div>
        );
      }

      const partBlocks = chosenPart.blocks || block.resolvedBlocks || [];
      return (
        <div className="rounded-xl border-2 border-teal-300 bg-teal-50/30 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-teal-800">
              <LayoutTemplate className="w-4 h-4" /> {c.title || chosenPart.name}
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-100 text-teal-700">
                {chosenPart.templateType}
              </span>
            </span>
            {onOpenTemplateEditor && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenTemplateEditor(chosenPart.id);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-teal-200 hover:border-teal-400 text-[11px] font-bold text-teal-800"
              >
                <Pencil className="w-3 h-3" /> Edit original
              </button>
            )}
          </div>
          {partBlocks.length > 0 && renderChildBlocks ? (
            <div className="space-y-2 opacity-90 pointer-events-none">
              {renderChildBlocks(partBlocks)}
            </div>
          ) : (
            <div className="text-[11px] text-teal-700 italic">
              This Template Part currently has no blocks — click &quot;Edit original&quot; to design it.
            </div>
          )}
        </div>
      );
    }

    case 'HOME_LINK':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline px-2 py-1 rounded-md hover:bg-blue-50/70">
          <Home className="w-3.5 h-3.5" />
          <span>{c.label || 'Home'}</span>
        </span>
      );

    case 'NAVIGATION_LINK':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200/80">
          <span>{c.label || 'Page Link'}</span>
          {c.description && <span className="text-[11px] font-normal text-slate-400">· {c.description}</span>}
        </span>
      );

    case 'NAVIGATION_SUBMENU': {
      const subItems = block.children || [];
      return (
        <div className="inline-flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200">
            <span>{c.label || 'Submenu'}</span>
            <ChevronRight className="w-3.5 h-3.5 rotate-90 text-slate-400" />
          </span>
          {subItems.length > 0 && renderChildBlocks && (
            <div className="pl-3 border-l-2 border-slate-200 space-y-1">{renderChildBlocks(subItems)}</div>
          )}
        </div>
      );
    }

    case 'POST_TITLE': {
      const level = Math.min(6, Math.max(1, Number(c.level || 2)));
      const TagEl = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      const titleText = c.customTitle || pageTitle || 'Page Title';
      return (
        <TagEl className={`font-bold text-slate-900 tracking-tight ${c.isLink ? 'text-blue-700 underline decoration-blue-300' : ''}`}>
          {titleText}
        </TagEl>
      );
    }

    case 'POST_CONTENT': {
      const children = block.children || [];
      return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Page Content Slot
          </div>
          {children.length > 0 && renderChildBlocks ? (
            <div className="space-y-2">{renderChildBlocks(children)}</div>
          ) : (
            <p className="text-xs text-slate-500">
              Dynamic post/page body content renders here inside a template.
            </p>
          )}
        </div>
      );
    }

    case 'POST_EXCERPT':
      return (
        <div className="space-y-1.5 text-sm text-slate-600">
          <p>{c.excerpt || 'Short editorial summary or introduction automatically pulled from the page excerpt.'}</p>
          {c.showMoreLink !== false && (
            <span className="inline-block text-xs font-semibold text-blue-700 underline">
              {c.moreText || 'Read more'}
            </span>
          )}
        </div>
      );

    case 'POST_DATE':
    case 'COMMENT_DATE': {
      const now = new Date();
      const label =
        c.format === 'time'
          ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : c.format === 'datetime'
            ? now.toLocaleString()
            : now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
      return (
        <time className="inline-block text-xs font-medium text-slate-500">
          {block.type === 'COMMENT_DATE' ? `Commented on ${label}` : label}
        </time>
      );
    }

    case 'POST_FEATURED_IMAGE': {
      const safeImg = sanitizeSafeUrl(c.url);
      if (safeImg && safeImg !== '#') {
        return (
          <img
            src={safeImg}
            alt={c.alt || pageTitle}
            className="w-full rounded-xl border border-slate-200"
            style={{
              aspectRatio: c.aspectRatio && c.aspectRatio !== 'auto' ? String(c.aspectRatio).replace(':', ' / ') : '16 / 9',
              objectFit: c.objectFit || 'cover',
            }}
          />
        );
      }
      return (
        <div
          className="w-full rounded-xl border-2 border-dashed border-slate-300 bg-slate-100/80 flex flex-col items-center justify-center gap-1.5 py-8 text-slate-500"
          style={{
            aspectRatio: c.aspectRatio && c.aspectRatio !== 'auto' ? String(c.aspectRatio).replace(':', ' / ') : '16 / 9',
          }}
        >
          <ImageIcon className="w-6 h-6 text-slate-400" />
          <span className="text-xs font-semibold">Featured Image Placeholder</span>
        </div>
      );
    }

    case 'AVATAR': {
      const size = Math.min(128, Math.max(24, Number(c.size || 48)));
      return (
        <div className="inline-flex items-center gap-2.5">
          <div
            style={{ width: size, height: size }}
            className="rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 shrink-0"
          >
            <User className="w-5 h-5" />
          </div>
          {c.showLabel !== false && (
            <span className="text-xs font-semibold text-slate-600">Author Avatar</span>
          )}
        </div>
      );
    }

    case 'AUTHOR_NAME':
    case 'COMMENT_AUTHOR_NAME':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          {c.prefix ? <span className="text-slate-400 font-normal">{c.prefix}</span> : null}
          <span>{c.authorName || (block.type === 'COMMENT_AUTHOR_NAME' ? 'Campus Visitor' : 'Administrator')}</span>
        </span>
      );

    case 'AUTHOR_BIOGRAPHY':
      return (
        <p className="text-xs text-slate-600 leading-relaxed">
          {c.bio || 'Official institutional author biography displayed dynamically on single-page and archive templates.'}
        </p>
      );

    case 'POST_TERMS':
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <Tag className="w-3.5 h-3.5 text-slate-400" />
          {['Academics', 'Campus Updates', 'Circulars'].map((term, i) => (
            <React.Fragment key={term}>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">{term}</span>
              {i < 2 && c.separator && <span className="text-slate-400">{c.separator}</span>}
            </React.Fragment>
          ))}
        </div>
      );

    case 'POST_NAVIGATION_LINK':
      return (
        <div className={`text-xs font-semibold text-blue-700 flex items-center gap-1 ${c.linkType === 'prev' ? 'justify-start' : 'justify-end'}`}>
          {c.linkType === 'prev' && <span>←</span>}
          <span>{c.label || (c.linkType === 'prev' ? 'Previous Page' : 'Next Page')}</span>
          {c.linkType !== 'prev' && <span>→</span>}
        </div>
      );

    case 'READ_MORE':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline">
          <span>{c.content || 'Read more'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </span>
      );

    case 'TIME_TO_READ':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Timer className="w-3.5 h-3.5 text-slate-400" />
          <span>{c.displayMode === 'range' ? '~2–3 min read' : '~2 min read'}</span>
        </span>
      );

    case 'LOGIN_OUT':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
          <LogIn className="w-3.5 h-3.5 text-blue-600" />
          <span>Log in / Dashboard</span>
        </span>
      );

    case 'QUERY_TITLE': {
      const level = Math.min(6, Math.max(1, Number(c.level || 2)));
      const TagEl = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      return <TagEl className="font-bold text-slate-900">{c.title || 'Archive: Campus Notices & Pages'}</TagEl>;
    }

    case 'QUERY_TOTAL':
      return (
        <div className="text-xs font-medium text-slate-500">
          {c.displayType === 'range' ? 'Showing 1–6 of 12 results' : '12 results found'}
        </div>
      );

    case 'POST_TEMPLATE':
    case 'PAGINATION':
    case 'NO_RESULTS':
    case 'TERMS_QUERY':
    case 'TERM_TEMPLATE':
    case 'COMMENTS':
    case 'COMMENT_TEMPLATE':
    case 'COMMENTS_PAGINATION': {
      const children = block.children || [];
      if (children.length > 0 && renderChildBlocks) {
        return <div className="space-y-2">{renderChildBlocks(children)}</div>;
      }
      if (block.type === 'PAGINATION' || block.type === 'COMMENTS_PAGINATION') {
        return (
          <div className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <span>← Previous</span>
            <span className="text-slate-400">1 · 2 · 3</span>
            <span className="text-blue-700">Next →</span>
          </div>
        );
      }
      if (block.type === 'NO_RESULTS') {
        return (
          <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 text-center">
            {c.text || 'No matching results found.'}
          </div>
        );
      }
      if (block.type === 'COMMENTS') {
        return (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span>Discussion &amp; Comments</span>
            </div>
            <p className="text-[11px] text-slate-500">
              Insert Comments Title, Comment Template, Pagination, or Comments Form inside this container.
            </p>
          </div>
        );
      }
      return (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-3 text-xs text-slate-500">
          <span className="font-bold text-slate-700">{block.type.replace(/_/g, ' ')}</span> — template container ready for inner child blocks.
        </div>
      );
    }

    case 'QUERY_PAGINATION_PREVIOUS':
    case 'COMMENTS_PREVIOUS_PAGE':
      return <span className="text-xs font-semibold text-slate-600 px-2 py-1 rounded border border-slate-200 bg-white">← {c.label || 'Previous Page'}</span>;

    case 'QUERY_PAGINATION_NEXT':
    case 'COMMENTS_NEXT_PAGE':
      return <span className="text-xs font-semibold text-blue-700 px-2 py-1 rounded border border-slate-200 bg-white">{c.label || 'Next Page'} →</span>;

    case 'QUERY_PAGINATION_PAGE_NUMBERS':
    case 'COMMENTS_PAGE_NUMBERS':
      return (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
          <span className="px-2 py-0.5 rounded bg-blue-600 text-white">1</span>
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">2</span>
          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">3</span>
        </div>
      );

    case 'TERM_NAME':
      return <span className="text-sm font-bold text-slate-800">{c.name || 'Academic Programs'}</span>;

    case 'TERM_COUNT':
      return <span className="text-xs font-semibold text-slate-500">{c.showBrackets !== false ? '(14)' : '14'}</span>;

    case 'TERM_DESCRIPTION':
      return <p className="text-xs text-slate-600">{c.description || 'Description for the selected college taxonomy term.'}</p>;

    case 'COMMENTS_TITLE':
      return <h3 className="text-base font-bold text-slate-900">Responses to &ldquo;{pageTitle}&rdquo;</h3>;

    case 'COMMENTS_COUNT':
      return <span className="text-xs font-semibold text-slate-600">0 Comments</span>;

    case 'COMMENTS_LINK':
      return <span className="text-xs font-semibold text-blue-700 underline">Leave a comment</span>;

    case 'COMMENTS_FORM':
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
          <div className="text-xs font-bold text-slate-800">Leave a Reply</div>
          <div className="h-16 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-400">
            Write a comment (form preview in editor)...
          </div>
          <span className="inline-block px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold">
            Post Comment
          </span>
        </div>
      );

    case 'COMMENT_CONTENT':
      return <p className="text-xs text-slate-700">Sample visitor comment body rendered inside the Comment Template loop.</p>;

    case 'COMMENT_EDIT_LINK':
      return <span className="text-[11px] font-semibold text-slate-500 underline">Edit</span>;

    case 'COMMENT_REPLY_LINK':
      return <span className="text-[11px] font-semibold text-blue-700 underline">Reply</span>;

    default:
      return null;
  }
};
