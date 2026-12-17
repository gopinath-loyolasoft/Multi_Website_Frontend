import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronRight,
  FileDown,
  FileText,
  GraduationCap,
  Search,
  Tags,
  X,
} from 'lucide-react';
import { CustomFieldEntry, CustomPageStyles, EditorBlock, EditorBlockLayout } from '../types/customPageEditor.types';
import {
  buildBlockInlineStyles,
  buildGridTemplateColumns,
  getDuotoneFilterValue,
  getResponsivePositionClasses,
  getResponsiveVisibilityClasses,
  isVerticalStretchContainer,
} from '../components/blocks/blockStyleMapper';
import { DuotoneSvgFilter, SemanticBlockWrapper } from '../components/blocks/SemanticBlockWrapper';
import { BlockErrorBoundary } from '../components/blocks/BlockErrorBoundary';
import { sanitizeHtml, sanitizeSafeUrl } from '../utils/safeHtml';
import { resolveSafeEmbedUrl } from '../utils/embedUrlHelper';
import { filterCustomFields, resolveShortcodeTokens } from '../utils/customFieldsHelper';
import { renderCustomIcon } from '../components/common/CustomIconPicker';
import { PlaylistPlayer } from '../components/common/PlaylistPlayer';
import { buildListHierarchy, getFocalPoint, type ListNode } from '../utils/mediaHelpers';
import { normalizeVideoTrackKind } from '../utils/mediaHelpers';
import { sortGalleryBlocks } from '../utils/mediaHelpers';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { MathRenderer } from '../components/common/MathRenderer';
import { enhanceRichTextHtml } from '../utils/richTextEnhance';
import { useFootnotes } from './FootnotesContext';
import { useTenant } from '../../tenant/TenantContext';
import { buildPublicCustomPageUrl, customPageEditorApi } from '../services/customPageEditorApi';

export interface PublicRenderPageContext {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  publishedAt?: string | null;
  createdBy?: string | null;
  featuredImageUrl?: string | null;
  allBlocks?: EditorBlock[];
}

interface PublicBlockRendererProps {
  block: EditorBlock;
  pageTitle?: string;
  globalStyles?: CustomPageStyles | null;
  parentLayout?: EditorBlockLayout;
  isRoot?: boolean;
  customFields?: CustomFieldEntry[];
  featuredImageUrl?: string | null;
  pageImageUrls?: string[];
  pageContext?: PublicRenderPageContext;
  renderContentSlot?: () => React.ReactNode;
}

const SmartLink: React.FC<{
  href: string;
  openInNewTab?: boolean;
  rel?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ href, openInNewTab, rel, className, style, children }) => {
  const safeHref = sanitizeSafeUrl(href);
  const isInternal = safeHref.startsWith('/') || safeHref.startsWith('#');
  const resolvedTarget = openInNewTab || !isInternal ? '_blank' : undefined;
  const resolvedRel = rel || (resolvedTarget === '_blank' ? 'noopener noreferrer' : undefined);

  if (isInternal && !resolvedTarget) {
    return (
      <Link to={safeHref} rel={resolvedRel} className={className} style={style}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={safeHref || '#'}
      target={resolvedTarget}
      rel={resolvedRel}
      className={className}
      style={style}
    >
      {children}
    </a>
  );
};

const safeCssValue = (value?: string): string =>
  String(value || '')
    .replace(/[;{}<>]/g, '')
    .trim();

const buildButtonStateCss = (block: EditorBlock): React.ReactNode => {
  const states = block.buttonStates || {};
  const entries: [keyof typeof states, string][] = [
    ['hover', ':hover'],
    ['focus', ':focus'],
    ['focus-visible', ':focus-visible'],
    ['active', ':active'],
  ];
  const safeId = String(block.id).replace(/[^a-zA-Z0-9_-]/g, '');
  const selectorBase = `[data-cpe-block-id="${safeId}"] a`;
  const rules: string[] = [];

  for (const [state, pseudo] of entries) {
    const s = states[state];
    if (!s) continue;
    const decls: string[] = [];
    const add = (prop: string, value?: string, important = true) => {
      const safe = safeCssValue(value);
      if (safe) decls.push(`${prop}: ${safe}${important ? ' !important' : ''};`);
    };
    if (s.color?.text) {
      add('color', s.color.text);
      if (!s.border?.color) add('border-color', s.color.text);
    }
    if (s.color?.background) add('background-color', s.color.background);
    if (s.color?.gradient) add('background-image', s.color.gradient);
    if (s.typography) {
      add('font-family', s.typography.fontFamily);
      add('font-size', s.typography.fontSize);
      add('font-weight', s.typography.fontWeight);
      add('font-style', s.typography.fontStyle);
      add('line-height', s.typography.lineHeight);
      add('letter-spacing', s.typography.letterSpacing);
      add('text-decoration', s.typography.textDecoration);
      add('text-transform', s.typography.textTransform);
    }
    if (s.border) {
      add('border-radius', s.border.radius);
      add('border-width', s.border.width);
      add('border-style', s.border.style);
      add('border-color', s.border.color);
      if (s.border.shadow === 'custom' && s.border.customShadow) {
        add('box-shadow', s.border.customShadow);
      }
    }
    if (s.dimensions?.padding) {
      const p = s.dimensions.padding;
      if (p.top) add('padding-top', p.top);
      if (p.right) add('padding-right', p.right);
      if (p.bottom) add('padding-bottom', p.bottom);
      if (p.left) add('padding-left', p.left);
    }
    if (decls.length > 0) {
      rules.push(`${selectorBase}${pseudo} { ${decls.join(' ')} }`);
    }
  }

  if (rules.length === 0) return null;
  return <style>{rules.join('\n')}</style>;
};

export const PublicBlockRenderer: React.FC<PublicBlockRendererProps> = ({
  block,
  pageTitle,
  globalStyles,
  parentLayout,
  isRoot = true,
  customFields = [],
  featuredImageUrl,
  pageImageUrls,
  pageContext,
  renderContentSlot,
}) => {
  const { siteConfig } = useTenant();
  const { refs: footnoteRefs, numbers: footnoteNumbers } = useFootnotes();
  const [accordionOpen, setAccordionOpen] = useState<Record<number, boolean>>(() => {
    const items = (block.children || []).filter((ch) => ch.type === 'ACCORDION_ITEM');
    if (items.length > 0) {
      const init: Record<number, boolean> = {};
      items.forEach((it, idx) => {
        if (it.content?.initiallyOpen) init[idx] = true;
      });
      return init;
    }
    return { 0: true };
  });
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [navPages, setNavPages] = useState<{ id: string; slug: string; title: string; excerpt?: string }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [queryPage, setQueryPage] = useState(1);

  const c = block.content || {};

  useEffect(() => {
    const needsNav =
      block.type === 'PAGE_LIST' ||
      block.type === 'SEARCH' ||
      (block.type === 'QUERY_LOOP' && c.sourceMode === 'pages');
    if (!needsNav) return;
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

  const inlineStyles = buildBlockInlineStyles(block, globalStyles, parentLayout);
  const visibilityCls = getResponsiveVisibilityClasses(block);
  const customCls = block.styles?.customClass || '';
  const resolvedSiteName =
    globalStyles?.siteIdentity?.siteTitle?.trim() ||
    siteConfig?.settings?.siteName ||
    siteConfig?.tenant?.name ||
    'College Official Portal';

  const renderChildren = (children?: EditorBlock[]) =>
    (children || []).map((child) => (
      <PublicBlockRenderer
        key={child.id}
        block={child}
        pageTitle={pageTitle}
        globalStyles={globalStyles}
        parentLayout={block.layout}
        isRoot={false}
        customFields={customFields}
        featuredImageUrl={featuredImageUrl}
        pageImageUrls={pageImageUrls}
        pageContext={pageContext}
        renderContentSlot={renderContentSlot}
      />
    ));

  const renderBody = () => {
    switch (block.type) {
      case 'HEADING': {
        const level = Math.min(6, Math.max(1, Number(c.level || 2)));
        const Tag = (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6');
        const defaultSizes: Record<number, string> = {
          1: '2.25rem',
          2: '1.75rem',
          3: '1.375rem',
          4: '1.125rem',
          5: '1rem',
          6: '0.875rem',
        };
        const headingStyle: React.CSSProperties = {
          fontSize: inlineStyles.fontSize || defaultSizes[level],
          fontWeight: inlineStyles.fontWeight || '700',
          fontStyle: inlineStyles.fontStyle,
          textDecoration: inlineStyles.textDecoration,
          textTransform: inlineStyles.textTransform,
          letterSpacing: inlineStyles.letterSpacing,
          writingMode: inlineStyles.writingMode,
          lineHeight: inlineStyles.lineHeight,
          fontFamily: inlineStyles.fontFamily || globalStyles?.typography?.headingFont,
          textIndent: inlineStyles.textIndent,
          textShadow: inlineStyles.textShadow,
          textWrap: (inlineStyles as any).textWrap,
          color: inlineStyles.color || 'inherit',
          textAlign: inlineStyles.textAlign,
        };
        return c.richText ? (
          <Tag
            style={headingStyle}
            className="tracking-tight leading-tight"
            dangerouslySetInnerHTML={{
              __html: enhanceRichTextHtml(c.richText, { footnoteNumbers }),
            }}
          />
        ) : (
          <Tag style={headingStyle} className="tracking-tight leading-tight">
            {c.text || ''}
          </Tag>
        );
      }

      case 'TEXT_BLOCK':
      case 'PARAGRAPH': {
        const hasDropCap = Boolean(block.styles?.typography?.dropCap);
        const pStyle: React.CSSProperties = {
          textIndent: inlineStyles.textIndent,
          textShadow: inlineStyles.textShadow,
          textWrap: (inlineStyles as any).textWrap,
          columnCount: inlineStyles.columnCount as any,
          columnGap: inlineStyles.columnGap,
          textAlign: inlineStyles.textAlign,
        };
        const pClass = `whitespace-pre-line ${
          hasDropCap
            ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:leading-none'
            : ''
        }`;
        return c.richText ? (
          <p
            style={pStyle}
            className={pClass}
            dangerouslySetInnerHTML={{
              __html: enhanceRichTextHtml(c.richText, { footnoteNumbers }),
            }}
          />
        ) : (
          <p style={pStyle} className={pClass}>
            {c.text || ''}
          </p>
        );
      }

      case 'LIST': {
        const childItems = (block.children || []).filter((ch) => ch.type === 'LIST_ITEM');
        const ordered = Boolean(c.ordered);
        const styleType = String(c.listStyleType || (ordered ? 'decimal' : 'disc'));
        if (childItems.length === 0) {
          const legacyItems: string[] = Array.isArray(c.items) ? c.items : [];
          const ListTag = ordered ? 'ol' : 'ul';
          return (
            <ListTag className={`${ordered ? 'list-decimal' : 'list-disc'} pl-6 space-y-1.5`}>
              {legacyItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ListTag>
          );
        }
        const hierarchy = buildListHierarchy(childItems);
        const isCheckmark = styleType === 'checkmark';
        const renderLevel = (nodes: ListNode[], depth: number, isRootLevel: boolean) => {
          const Tag = ordered ? 'ol' : 'ul';
          const startNum = Number(c.start || 1);
          const extraProps: Record<string, any> = {};
          if (ordered && isRootLevel) {
            if (Number.isFinite(startNum) && startNum > 1) extraProps.start = startNum;
            if (c.reversed) extraProps.reversed = true;
          }
          return (
            <Tag
              {...extraProps}
              className={`${isCheckmark ? 'list-none' : 'pl-6'} space-y-1.5 my-1`}
              style={{
                listStyleType: isCheckmark ? 'none' : styleType,
                paddingLeft: isCheckmark ? '0' : undefined,
              }}
            >
              {nodes.map((node) => {
                const item = node.item;
                const itemStyle = buildBlockInlineStyles(item, globalStyles, block.layout);
                const itemContent = item.content?.richText ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: enhanceRichTextHtml(item.content.richText, { footnoteNumbers }),
                    }}
                  />
                ) : (
                  <>{item.content?.text || ''}</>
                );
                return (
                  <li key={item.id} style={itemStyle}>
                    {isCheckmark ? (
                      <div className="flex items-start gap-2">
                        <span className="select-none shrink-0 text-emerald-600 font-bold">✓</span>
                        <div className="min-w-0 flex-1">{itemContent}</div>
                      </div>
                    ) : (
                      itemContent
                    )}
                    {node.children.length > 0 && renderLevel(node.children, depth + 1, false)}
                  </li>
                );
              })}
            </Tag>
          );
        };
        return renderLevel(hierarchy, 0, true);
      }

      case 'QUOTE':
        return (
          <blockquote className="border-l-4 pl-5 py-2 italic space-y-2" style={{ borderColor: globalStyles?.palette?.primary || '#1d4ed8' }}>
            {c.richText ? (
              <p
                className="text-lg"
                dangerouslySetInnerHTML={{
                  __html: enhanceRichTextHtml(c.richText, { footnoteNumbers }),
                }}
              />
            ) : (
              <p className="text-lg">{c.text || ''}</p>
            )}
            {c.citation && <cite className="block text-sm not-italic opacity-75">— {c.citation}</cite>}
          </blockquote>
        );

      case 'PULLQUOTE':
        return (
          <blockquote
            className="border-y-2 py-6 px-4 text-center italic space-y-2 my-4"
            style={{ borderColor: globalStyles?.palette?.primary || '#1d4ed8' }}
          >
            {c.richText ? (
              <p
                className="text-xl font-medium leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: enhanceRichTextHtml(c.richText, { footnoteNumbers }),
                }}
              />
            ) : (
              <p className="text-xl font-medium leading-relaxed">{c.text || ''}</p>
            )}
            {c.citation && <cite className="block text-xs not-italic uppercase tracking-wider opacity-75">{c.citation}</cite>}
          </blockquote>
        );

      case 'CLASSIC':
        return (
          <div
            className="whitespace-pre-line"
            dangerouslySetInnerHTML={{
              __html: enhanceRichTextHtml(c.html || c.text || '', { footnoteNumbers }),
            }}
          />
        );

      case 'FOOTNOTES': {
        if (footnoteRefs.length > 0) {
          return (
            <section className="cpe-footnotes border-t border-slate-200 pt-4 mt-4 text-sm opacity-85">
              <ol className="list-decimal pl-6 space-y-1.5">
                {footnoteRefs.map((ref, idx) => {
                  const safeAnchor = ref.id.replace(/[^a-zA-Z0-9_-]/g, '');
                  return (
                    <li key={ref.id} id={`fn-${ref.id}`}>
                      <span>{ref.text || ''}</span>{' '}
                      <a
                        href={`#fnref-${safeAnchor}`}
                        className="cpe-footnote-backref ml-1 text-blue-600 underline no-underline hover:underline"
                        aria-label={`Back to footnote reference ${idx + 1}`}
                      >
                        ↩
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        }
        const notes: string[] = Array.isArray(c.items) ? c.items : [];
        if (notes.length === 0) return null;
        return (
          <ol className="list-decimal pl-6 space-y-1.5 text-sm opacity-85 border-t border-slate-200 pt-4">
            {notes.map((n, idx) => (
              <li key={idx}>{n}</li>
            ))}
          </ol>
        );
      }

      case 'DETAILS': {
        const detailsNameProp = c.name ? { name: String(c.name) } : {};
        return (
          <details
            open={Boolean(c.openByDefault)}
            {...detailsNameProp}
            className="rounded-xl border border-slate-200 p-4 bg-white"
          >
            <summary className="font-bold cursor-pointer select-none">
              {c.summary || 'Details'}
            </summary>
            <div className="pt-2.5 space-y-2">
              {block.children && block.children.length > 0 ? (
                renderChildren(block.children)
              ) : (
                <div className="text-sm opacity-85">{c.body || ''}</div>
              )}
            </div>
          </details>
        );
      }

      case 'CODE': {
        const customLook = Boolean(
          block.styles?.color?.background || block.styles?.color?.gradient || block.styles?.color?.text
        );
        return (
          <pre
            style={{
              fontFamily: inlineStyles.fontFamily || 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: inlineStyles.fontSize,
              lineHeight: inlineStyles.lineHeight,
              letterSpacing: inlineStyles.letterSpacing,
              color: inlineStyles.color,
              textAlign: inlineStyles.textAlign,
              whiteSpace: 'pre-wrap',
              tabSize: 2,
            }}
            className={`rounded-xl p-4 overflow-x-auto text-sm ${
              customLook ? 'bg-transparent' : 'bg-slate-900 text-emerald-300'
            }`}
          >
            {c.richText ? (
              <code
                dangerouslySetInnerHTML={{
                  __html: enhanceRichTextHtml(c.richText, { footnoteNumbers }),
                }}
              />
            ) : (
              <code>{c.code || c.text || ''}</code>
            )}
          </pre>
        );
      }

      case 'PREFORMATTED':
      case 'POETRY': {
        const isPoetry = block.type === 'POETRY';
        return (
          <pre
            style={{
              fontFamily:
                inlineStyles.fontFamily ||
                (isPoetry ? 'Georgia, Cambria, "Times New Roman", serif' : 'ui-monospace, SFMono-Regular, Menlo, monospace'),
              fontSize: inlineStyles.fontSize,
              lineHeight: inlineStyles.lineHeight,
              letterSpacing: inlineStyles.letterSpacing,
              color: inlineStyles.color,
              textAlign: inlineStyles.textAlign,
              textShadow: inlineStyles.textShadow,
              columnCount: inlineStyles.columnCount as any,
              columnGap: inlineStyles.columnGap,
              whiteSpace: 'pre-wrap',
              tabSize: 2,
            }}
            className="text-base leading-relaxed"
          >
            {c.richText ? (
              <span
                dangerouslySetInnerHTML={{
                  __html: enhanceRichTextHtml(c.richText, { footnoteNumbers }),
                }}
              />
            ) : (
              c.text || ''
            )}
          </pre>
        );
      }

      case 'MATH': {
        const fmt = c.format === 'mathml' ? 'mathml' : 'latex';
        return (
          <div className="py-1 overflow-x-auto">
            <MathRenderer expression={c.expression || ''} format={fmt} displayMode />
          </div>
        );
      }

      case 'BUTTON': {
        const isOutline = c.variant === 'outline';
        const btnBg = isOutline ? 'transparent' : block.styles?.color?.background || globalStyles?.palette?.primary || '#1d4ed8';
        const btnText = isOutline ? globalStyles?.palette?.primary || '#1d4ed8' : block.styles?.color?.text || '#ffffff';
        return (
          <>
            {buildButtonStateCss(block)}
            <SmartLink
              href={c.url || '#'}
              openInNewTab={Boolean(c.openInNewTab)}
              rel={c.linkRel || undefined}
              style={{
                backgroundColor: btnBg,
                color: btnText,
                borderRadius: block.styles?.border?.radius || '10px',
                border: isOutline ? `2px solid ${btnText}` : undefined,
                width: block.styles?.dimensions?.width || undefined,
                minHeight: block.styles?.dimensions?.minHeight || undefined,
              }}
              className="inline-flex items-center justify-center px-6 py-3 text-sm font-bold transition hover:opacity-90 shadow-xs"
            >
              {c.richText ? (
                <span dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.richText) }} />
              ) : (
                c.text || 'Learn More'
              )}
            </SmartLink>
          </>
        );
      }

      case 'SEPARATOR': {
        const variant = c.styleVariant || 'default';
        const align = c.align || 'left';
        const sepColor = block.styles?.color?.text || '#e2e8f0';
        const width = align === 'center' ? '60%' : '100%';
        return (
          <hr
            className={`my-4 ${
              variant === 'dots'
                ? 'border-t-4 border-dotted'
                : variant === 'wide'
                  ? 'border-t-4'
                  : 'border-t-2'
            }`}
            style={{
              borderColor: sepColor,
              width,
              marginLeft: align === 'center' ? 'auto' : align === 'right' ? 'auto' : '0',
              marginRight: align === 'center' ? 'auto' : '0',
            }}
          />
        );
      }

      case 'SPACER':
        return <div style={{ height: c.height || '48px' }} aria-hidden="true" />;

      case 'MORE':
      case 'PAGE_BREAK':
        return null;

      case 'IMAGE': {
        const safeImg = sanitizeSafeUrl(c.url);
        if (!safeImg || safeImg === '#') return null;
        const focal = c.focalPoint || { x: 50, y: 50 };
        const aspect = c.aspectRatio && c.aspectRatio !== 'auto' ? c.aspectRatio : undefined;
        const decorative = Boolean(c.decorative);
        const imgAlign = block.styles?.align || 'none';
        const figureAlignCls =
          imgAlign === 'center'
            ? 'mx-auto text-center flex flex-col items-center'
            : imgAlign === 'right'
              ? 'ml-auto text-right flex flex-col items-end'
              : imgAlign === 'left'
                ? 'mr-auto text-left flex flex-col items-start'
                : 'w-full';
        const openInNewTab = Boolean(
          c.openInNewTab || c.linkTarget === '_blank' || c.linkType === 'media' || c.linkType === 'attachment'
        );
        const dimWidth = block.styles?.dimensions?.width;
        const dimHeight = block.styles?.dimensions?.minHeight;
        const resolvedWidth = dimWidth ? '100%' : (c.width && c.width !== 'auto' ? c.width : '100%');
        const resolvedHeight = dimHeight || c.height || (aspect ? 'auto' : undefined);
        const imgEl = (
          <img
            src={safeImg}
            alt={decorative ? '' : c.alt || ''}
            title={c.titleAttr || c.title || undefined}
            aria-hidden={decorative ? 'true' : undefined}
            style={{
              borderRadius: block.styles?.border?.radius || '8px',
              objectFit: resolvedHeight && !c.scale ? 'cover' : (c.objectFit || 'cover'),
              objectPosition: `${focal.x || 50}% ${focal.y || 50}%`,
              width: resolvedWidth,
              height: resolvedHeight,
              maxWidth: '100%',
              maxHeight: c.height || dimHeight ? undefined : '520px',
              display: 'block',
              ...(aspect && !dimHeight ? { aspectRatio: aspect.replace(':', ' / ') } : {}),
            }}
          />
        );
        const wrapped =
          c.linkType === 'lightbox' ? (
            <button type="button" onClick={() => setLightboxUrl(safeImg)} className="inline-block max-w-full">
              {imgEl}
            </button>
          ) : c.linkType && c.linkType !== 'none' ? (
            <SmartLink
              href={
                c.linkType === 'media' || c.linkType === 'attachment'
                  ? safeImg
                  : c.linkUrl || '#'
              }
              openInNewTab={openInNewTab}
            >
              {imgEl}
            </SmartLink>
          ) : (
            imgEl
          );
        return (
          <>
            <figure className={`space-y-2 ${figureAlignCls}`}>
              {wrapped}
              {c.captionHtml || c.caption ? (
                <figcaption
                  className="text-xs text-center opacity-75"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.captionHtml || c.caption || '') }}
                />
              ) : null}
            </figure>
            {lightboxUrl && (
              <div
                onClick={() => setLightboxUrl(null)}
                className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6"
              >
                <button type="button" onClick={() => setLightboxUrl(null)} className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20">
                  <X className="w-6 h-6" />
                </button>
                <img src={lightboxUrl} alt="Enlarged preview" className="max-h-[88vh] max-w-full rounded-xl shadow-2xl" />
              </div>
            )}
          </>
        );
      }

      case 'COVER': {
        const bgImg = sanitizeSafeUrl(c.backgroundImage);
        const bgVideo = sanitizeSafeUrl(c.backgroundVideo);
        const useFeatured = c.useFeaturedImage && featuredImageUrl;
        const finalBgImg = useFeatured ? sanitizeSafeUrl(featuredImageUrl) : bgImg;
        const focal = getFocalPoint ? getFocalPoint(c.focalPoint) : { x: 50, y: 50 };
        const overlayOpacity = Math.min(95, Math.max(0, Number(c.overlayOpacity ?? 55))) / 100;
        const overlayColor = c.overlayColor || '#0f172a';
        const contentPosition = c.contentPosition || 'center center';
        const [posY, posX] = String(contentPosition).split(' ');
        const justify =
          posY === 'top' ? 'justify-start' : posY === 'bottom' ? 'justify-end' : 'justify-center';
        const items =
          posX === 'left' ? 'items-start text-left' : posX === 'right' ? 'items-end text-right' : 'items-center text-center';
        const reduced = prefersReducedMotion;
        const fixed = c.fixedBackground && !reduced;
        const repeated = c.backgroundRepeat === 'repeat';
        const fullHeight = Boolean(c.fullHeight);
        return (
          <div
            style={{
              minHeight: fullHeight ? '100vh' : block.styles?.dimensions?.minHeight || '360px',
              borderRadius: block.styles?.border?.radius || '16px',
              backgroundAttachment: fixed ? 'fixed' : 'scroll',
              backgroundRepeat: repeated ? 'repeat' : 'no-repeat',
              backgroundSize: repeated ? 'auto' : 'cover',
              backgroundPosition: `${focal.x || 50}% ${focal.y || 50}%`,
            }}
            className={`relative overflow-hidden flex flex-col ${justify} ${fullHeight ? 'min-h-screen' : ''}`}
          >
            {finalBgImg && finalBgImg !== '#' && (
              <img
                src={finalBgImg}
                alt={c.alt || ''}
                style={{
                  objectFit: 'cover',
                  objectPosition: `${focal.x || 50}% ${focal.y || 50}%`,
                }}
                className={`absolute inset-0 w-full h-full ${fixed ? 'fixed' : ''}`}
              />
            )}
            {bgVideo && bgVideo !== '#' && !reduced && (
              <video
                src={bgVideo}
                poster={sanitizeSafeUrl(c.posterUrl) || undefined}
                autoPlay={Boolean(c.autoplay)}
                loop={Boolean(c.loop)}
                muted={c.muted !== false}
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            {bgVideo && reduced && finalBgImg && finalBgImg !== '#' && null}
            <div style={{ backgroundColor: overlayColor, opacity: overlayOpacity }} className="absolute inset-0" />
            <div className={`relative z-10 p-8 cpe-sm:p-14 space-y-4 flex flex-col ${items}`}>
              {renderChildren(block.children)}
            </div>
            {reduced && bgVideo && (
              <span className="sr-only">Reduced motion enabled; video background paused.</span>
            )}
          </div>
        );
      }

      case 'GALLERY': {
        const variationGrid = c.variation === 'grid';
        const realChildren = (block.children || []).filter((ch) => ch.type === 'IMAGE');
        const dynamic = Boolean(c.dynamicSource);
        const sourceImages = dynamic
          ? (pageImageUrls || []).map((url, idx) => ({
              id: `dyn-${idx}`,
              type: 'IMAGE' as const,
              content: { url, alt: '', caption: '', captionHtml: '' },
              styles: {},
            }))
          : sortGalleryBlocks(realChildren, c.orderBy || 'custom');
        const cols = Math.min(8, Math.max(1, Number(c.columns || 3)));
        const gridStyle = variationGrid
          ? {
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fit, minmax(${c.gridMinColumnWidth || '180px'}, 1fr))`,
              gap: c.gap || '16px',
            }
          : {
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: c.gap || '16px',
            };
        const ratio = c.aspectRatio && c.aspectRatio !== 'auto' ? c.aspectRatio : undefined;
        const crop = c.cropImages !== false;
        const linkType = c.linkType || 'none';
        const openInNewTab = Boolean(c.openInNewTab);
        const navType = c.lightboxNavType || 'both';

        const renderImage = (imgBlock: EditorBlock, idx: number) => {
          const ic = imgBlock.content || {};
          const safeImg = sanitizeSafeUrl(ic.url);
          if (!safeImg || safeImg === '#') return null;
          const imgFocal = getFocalPoint(ic.focalPoint || c.focalPoint);
          const imgRatio = ratio || (ic.aspectRatio && ic.aspectRatio !== 'auto' ? ic.aspectRatio : undefined);
          const spanCols = Math.max(1, Number(ic.gridSpanColumns || 1));
          const spanRows = Math.max(1, Number(ic.gridSpanRows || 1));
          const imgEl = (
            <img
              src={safeImg}
              alt={ic.alt || ''}
              title={ic.title || undefined}
              style={{
                width: '100%',
                height: imgRatio ? 'auto' : '12rem',
                aspectRatio: imgRatio ? imgRatio.replace(':', ' / ') : undefined,
                objectFit: crop ? ic.objectFit || 'cover' : 'contain',
                objectPosition: `${imgFocal.x}% ${imgFocal.y}%`,
                display: 'block',
              }}
            />
          );
          const clickable =
            linkType === 'lightbox' ? (
              <button type="button" onClick={() => setLightboxUrl(safeImg)} className="block w-full">
                {imgEl}
              </button>
            ) : linkType === 'media' || linkType === 'attachment' ? (
              <SmartLink href={safeImg} openInNewTab={openInNewTab || linkType !== 'none'}>
                {imgEl}
              </SmartLink>
            ) : linkType === 'custom' && ic.linkUrl ? (
              <SmartLink href={ic.linkUrl} openInNewTab={ic.linkTarget === '_blank' || openInNewTab}>
                {imgEl}
              </SmartLink>
            ) : (
              imgEl
            );
          return (
            <figure
              key={imgBlock.id || idx}
              style={
                variationGrid
                  ? { gridColumn: `span ${spanCols}`, gridRow: `span ${spanRows}` }
                  : undefined
              }
              className="overflow-hidden rounded-xl border border-slate-200 bg-white group"
            >
              {clickable}
              {(ic.captionHtml || ic.caption) && (
                <figcaption
                  className="px-3 py-2 text-xs opacity-80"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(ic.captionHtml || ic.caption || '') }}
                />
              )}
            </figure>
          );
        };

        return (
          <>
            <div style={gridStyle}>
              {sourceImages.map(renderImage)}
            </div>

            {lightboxUrl && (
              <div
                onClick={() => setLightboxUrl(null)}
                className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6"
              >
                <button
                  type="button"
                  onClick={() => setLightboxUrl(null)}
                  className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="w-6 h-6" />
                </button>
                {navType !== 'icon' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      // simple close-only navigation placeholder
                    }}
                    className="absolute left-6 top-1/2 -translate-y-1/2 px-3 py-2 rounded-full bg-white/10 text-white text-xs"
                  >
                    Prev
                  </button>
                )}
                <img src={lightboxUrl} alt="Enlarged preview" className="max-h-[88vh] max-w-full rounded-xl shadow-2xl" />
              </div>
            )}
          </>
        );
      }

      case 'MEDIA_TEXT': {
        const mediaType = c.mediaType === 'video' ? 'video' : 'image';
        const mediaUrl = sanitizeSafeUrl(c.mediaUrl);
        const mediaWidth = Math.min(85, Math.max(15, Number(c.mediaWidth || 48)));
        const mediaRight = c.mediaPosition === 'right';
        const stackOnMobile = c.stackOnMobile !== false;
        const verticalAlign = c.verticalAlign || 'center';
        const justify =
          verticalAlign === 'top' ? 'justify-start' : verticalAlign === 'bottom' ? 'justify-end' : 'justify-center';
        const mediaPane =
          mediaUrl && mediaUrl !== '#' ? (
            <div style={{ flex: `0 0 ${mediaWidth}%` }} className="min-w-0">
              {mediaType === 'video' ? (
                <video
                  src={mediaUrl}
                  poster={sanitizeSafeUrl(c.mediaPoster) || undefined}
                  controls
                  className="w-full rounded-xl bg-black"
                />
              ) : (
                <img
                  src={mediaUrl}
                  alt={c.mediaAlt || ''}
                  style={{
                    width: '100%',
                    objectFit: c.cropToFill ? 'cover' : 'contain',
                    objectPosition: `${getFocalPoint(c.focalPoint).x}% ${getFocalPoint(c.focalPoint).y}%`,
                    borderRadius: '0.75rem',
                  }}
                  className="w-full"
                />
              )}
            </div>
          ) : null;
        const mediaWrapped =
          (c.mediaLinkType === 'media' || c.mediaLinkType === 'custom') && mediaUrl && mediaUrl !== '#' ? (
            <SmartLink
              href={c.mediaLinkType === 'media' ? mediaUrl : c.mediaLinkUrl || '#'}
              openInNewTab={Boolean(c.mediaOpenInNewTab)}
            >
              {mediaPane}
            </SmartLink>
          ) : (
            mediaPane
          );
        const textPane = (
          <div className={`flex-1 min-w-0 space-y-3 flex flex-col ${justify}`}>
            {renderChildren(block.children)}
          </div>
        );
        return (
          <div className={`gap-8 ${stackOnMobile ? 'flex flex-col cpe-md:flex-row' : 'flex flex-row'} items-${verticalAlign === 'top' ? 'start' : verticalAlign === 'bottom' ? 'end' : 'center'}`}>
            {mediaRight ? (
              <>
                {textPane}
                {mediaWrapped}
              </>
            ) : (
              <>
                {mediaWrapped}
                {textPane}
              </>
            )}
          </div>
        );
      }

      case 'VIDEO': {
        const safeVideo = sanitizeSafeUrl(c.url);
        if (!safeVideo || safeVideo === '#') return null;
        const tracks: { src?: string; label?: string; srcLang?: string; kind?: string }[] =
          Array.isArray(c.tracks) ? c.tracks : [];
        const autoplay = Boolean(c.autoplay) && !prefersReducedMotion;
        const dimWidth = block.styles?.dimensions?.width;
        const dimHeight = block.styles?.dimensions?.minHeight;
        const resolvedVidWidth = c.width || dimWidth || '100%';
        const resolvedVidHeight = c.height || dimHeight || undefined;
        return (
          <figure className="space-y-2 w-full">
            <video
              src={safeVideo}
              poster={sanitizeSafeUrl(c.posterUrl) || undefined}
              controls={c.controls !== false}
              autoPlay={autoplay}
              loop={Boolean(c.loop)}
              muted={Boolean(c.muted) || Boolean(c.autoplay)}
              playsInline={c.playsInline !== false}
              preload={c.preload || 'metadata'}
              style={{
                width: resolvedVidWidth,
                height: resolvedVidHeight,
                maxHeight: resolvedVidHeight ? 'none' : '420px',
              }}
              className="max-w-full rounded-xl bg-black object-cover"
            >
              {tracks.map((track, idx) => {
                const safeTrack = sanitizeSafeUrl(track.src);
                if (!safeTrack || safeTrack === '#') return null;
                const kind = normalizeVideoTrackKind(track.kind, track.srcLang);
                return (
                  <track
                    key={idx}
                    src={safeTrack}
                    label={track.label || ''}
                    srcLang={track.srcLang || undefined}
                    kind={kind}
                    default={idx === 0}
                  />
                );
              })}
            </video>
            {(c.captionHtml || c.caption) && (
              <figcaption
                className="text-xs opacity-75"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.captionHtml || c.caption || '') }}
              />
            )}
          </figure>
        );
      }

      case 'AUDIO': {
        const safeAudio = sanitizeSafeUrl(c.url);
        if (!safeAudio || safeAudio === '#') return null;
        return (
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50 space-y-2">
            {(c.captionHtml || c.caption) && (
              <div
                className="text-sm font-semibold"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.captionHtml || c.caption || '') }}
              />
            )}
            <audio
              src={safeAudio}
              controls
              autoPlay={Boolean(c.autoplay) && !prefersReducedMotion}
              loop={Boolean(c.loop)}
              preload={c.preload || 'metadata'}
              className="w-full"
            />
          </div>
        );
      }

      case 'FILE': {
        const safeFile = sanitizeSafeUrl(c.url);
        if (!safeFile || safeFile === '#') return null;
        const linkTo = c.linkTo || 'media';
        const href = linkTo === 'attachment' ? safeFile : safeFile;
        const showDownload = c.showDownloadButton !== false;
        const pdf = /\.pdf($|\?)/i.test(safeFile);
        const pdfEmbed = Boolean(c.pdfEmbed) && pdf;
        return (
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <FileDown className="w-6 h-6 shrink-0" style={{ color: globalStyles?.palette?.primary || '#1d4ed8' }} />
                <span className="font-bold text-sm truncate">{c.label || 'Download File'}</span>
              </div>
              {showDownload && (
                <SmartLink
                  href={href}
                  openInNewTab={Boolean(c.openInNewTab)}
                  className="px-4 py-2 rounded-lg text-xs font-bold shrink-0"
                  style={{ backgroundColor: globalStyles?.palette?.primary || '#1d4ed8', color: '#ffffff' }}
                >
                  Download
                </SmartLink>
              )}
            </div>
            {pdfEmbed && (
              <iframe
                src={safeFile}
                title={c.label || 'PDF preview'}
                style={{ width: '100%', height: `${Number(c.pdfHeight || 600)}px`, border: 'none' }}
                className="rounded-lg border border-slate-200"
              />
            )}
          </div>
        );
      }

      case 'ICON': {
        const align = block.styles?.typography?.textAlign || 'left';
        const justify = align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';
        const iconColor = block.styles?.color?.text || globalStyles?.palette?.primary || '#1d4ed8';
        const size = Number(c.size || 36);
        const label = c.label || '';
        const decorative = !label;
        const transform = `rotate(${Number(c.rotate || 0)}deg) scaleX(${c.flipHorizontal ? -1 : 1}) scaleY(${c.flipVertical ? -1 : 1})`;
        return (
          <div className={`flex ${justify}`}>
            <span
              role={decorative ? 'img' : undefined}
              aria-hidden={decorative ? 'true' : undefined}
              aria-label={label || undefined}
              style={{ display: 'inline-flex', transform }}
            >
              {renderCustomIcon(c.iconName || 'Sparkles', size, iconColor)}
            </span>
            {label && <span className="sr-only">{label}</span>}
          </div>
        );
      }

      case 'ACCORDION': {
        const itemChildren = (block.children || []).filter((ch) => ch.type === 'ACCORDION_ITEM');
        if (itemChildren.length === 0 && Array.isArray(c.items)) {
          const items: { title: string; body: string }[] = c.items;
          return (
            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const isOpen = Boolean(accordionOpen[idx]);
                return (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setAccordionOpen((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className="w-full px-5 py-3.5 text-left flex items-center justify-between gap-3 font-bold text-sm hover:bg-slate-50"
                    >
                      <span>{item.title}</span>
                      {isOpen ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
                    </button>
                    {isOpen && <div className="px-5 pb-4 pt-1 text-sm opacity-85 border-t border-slate-100">{item.body}</div>}
                  </div>
                );
              })}
            </div>
          );
        }

        const headingLevel = Math.min(6, Math.max(1, Number(c.headingLevel || 3)));
        const HeadingTag = (`h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6');
        const autoClose = c.autoClose !== false;
        const showIcon = c.showIcon !== false;
        const iconLeft = c.iconPosition === 'left';
        const safeBase = String(block.id).replace(/[^a-zA-Z0-9_-]/g, '');
        return (
          <div className="space-y-2.5">
            {itemChildren.map((item, idx) => {
              const isOpen = Boolean(accordionOpen[idx]);
              const iconNode = showIcon ? (
                isOpen ? (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 shrink-0" />
                )
              ) : null;
              const panelId = `cpe-acc-${safeBase}-${idx}`;
              return (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <HeadingTag className="m-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setAccordionOpen((prev) => {
                          if (prev[idx]) return { ...prev, [idx]: false };
                          if (autoClose) return { [idx]: true };
                          return { ...prev, [idx]: true };
                        })
                      }
                      className={`w-full px-5 py-3.5 text-left flex items-center gap-3 font-bold text-sm hover:bg-slate-50 ${
                        iconLeft ? 'justify-start' : 'justify-between'
                      }`}
                    >
                      {iconLeft && iconNode}
                      <span className="font-bold">{item.content?.title || 'Accordion Item'}</span>
                      {!iconLeft && iconNode}
                    </button>
                  </HeadingTag>
                  {isOpen && (
                    <div id={panelId} className="px-5 pb-4 pt-2 text-sm border-t border-slate-100 space-y-2">
                      {(item.children || []).map((child) => (
                        <PublicBlockRenderer
                          key={child.id}
                          block={child}
                          pageTitle={pageTitle}
                          globalStyles={globalStyles}
                          parentLayout={item.layout}
                          isRoot={false}
                          customFields={customFields}
                          featuredImageUrl={featuredImageUrl}
                          pageImageUrls={pageImageUrls}
                          pageContext={pageContext}
                          renderContentSlot={renderContentSlot}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'COLUMNS': {
        const cols = block.children || [];
        const rawWidths: number[] = Array.isArray(c.columnWidths) ? c.columnWidths : [];
        const widths = rawWidths.length === cols.length ? rawWidths : [];
        const columnTracks = cols.map((col, idx) => {
          const customWidth = col.content?.width;
          if (typeof customWidth === 'string' && customWidth.trim()) return customWidth.trim();
          const w = widths[idx] ?? (col.content?.widthPercent as number | undefined);
          return typeof w === 'number' && w > 0 ? `${w}fr` : 'minmax(0, 1fr)';
        });
        const templateCols =
          cols.length > 0 ? columnTracks.join(' ') : 'repeat(1, minmax(0, 1fr))';
        const stackOnMobile = c.stackOnMobile !== false;
        const safeClass = `cpe-cols-${String(block.id).replace(/[^a-zA-Z0-9_-]/g, '')}`;

        return (
          <>
            {stackOnMobile && (
              <style>{`@media (max-width: 767px) { .${safeClass} { grid-template-columns: 1fr !important; } }`}</style>
            )}
            <div
              className={safeClass}
              style={{
                display: 'grid',
                gridTemplateColumns: templateCols,
                gap: block.styles?.dimensions?.blockGap || '24px',
              }}
            >
              {renderChildren(cols)}
            </div>
          </>
        );
      }

      case 'GROUP':
      case 'ROW':
      case 'STACK':
      case 'GRID':
      case 'COLUMN':
      case 'BUTTONS':
        return renderChildren(block.children);

      case 'SYNCED_PATTERN':
        return <div className="space-y-4">{renderChildren(block.resolvedBlocks)}</div>;

      case 'TABLE': {
        const headers: string[] = Array.isArray(c.headers) ? c.headers : [];
        const rows: string[][] = Array.isArray(c.rows) ? c.rows : [];
        const colWidths: number[] | null =
          Array.isArray(c.columnWidths) && c.columnWidths.length === headers.length
            ? c.columnWidths
            : null;
        return (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table
              className="w-full text-left text-sm"
              style={colWidths ? { tableLayout: 'fixed' } : undefined}
            >
              {colWidths && (
                <colgroup>
                  {colWidths.map((w, i) => (
                    <col key={i} style={{ width: `${w}%` }} />
                  ))}
                </colgroup>
              )}
              <thead className="bg-slate-100 border-b border-slate-200 font-bold">
                <tr>
                  {headers.map((h, i) => (
                    <th key={i} className="px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, ri) => (
                  <tr key={ri} className={c.striped && ri % 2 === 1 ? 'bg-slate-50' : ''}>
                    {headers.map((_, ci) => (
                      <td key={ci} className="px-4 py-3">{row[ci] ?? ''}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      case 'EMBED': {
        const resolved = resolveSafeEmbedUrl(c.url);
        if (!resolved.isValid || !resolved.embedUrl) return null;
        const ratioPad = c.aspectRatio === '4:3' ? '75%' : c.aspectRatio === '1:1' ? '100%' : '56.25%';
        return (
          <figure className="space-y-2">
            <div
              style={c.customHeight ? { height: c.customHeight } : { paddingBottom: ratioPad }}
              className="relative w-full overflow-hidden rounded-xl bg-black"
            >
              <iframe
                src={resolved.embedUrl}
                title={c.caption || `${resolved.provider} Embed`}
                sandbox="allow-scripts allow-same-origin allow-presentation"
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 w-full h-full border-0"
                allowFullScreen
              />
            </div>
            {c.caption && <figcaption className="text-xs text-center opacity-75">{c.caption}</figcaption>}
          </figure>
        );
      }

      case 'CUSTOM_HTML':
        return (
          <div
            // Verified sanitized via DOMPurify in utils/safeHtml.ts and backend HtmlSanitizerService
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.html) }}
          />
        );

      case 'SEARCH': {
        const matching = searchTerm.trim()
          ? navPages.filter((p) => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
          : [];
        return (
          <div className="max-w-md space-y-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={c.placeholder || 'Search custom pages...'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-blue-500"
                />
              </div>
              {c.buttonPosition !== 'none' && (
                <span
                  style={{ backgroundColor: globalStyles?.palette?.primary || '#1d4ed8', color: '#ffffff' }}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold shrink-0"
                >
                  {c.buttonText || 'Search'}
                </span>
              )}
            </div>
            {matching.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100">
                {matching.map((m) => (
                  <Link
                    key={m.id}
                    to={buildPublicCustomPageUrl(m.slug)}
                    className="block px-4 py-2 text-sm font-medium hover:bg-slate-50"
                  >
                    {m.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      }

      case 'CALENDAR': {
        const now = new Date();
        const highlight = Number(c.highlightDay || now.getDate());
        const days = Array.from({ length: 30 }, (_, i) => i + 1);
        return (
          <div className="max-w-xs rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="font-bold text-sm flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" style={{ color: globalStyles?.palette?.primary || '#1d4ed8' }} />
              <span>{c.caption || now.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {days.map((d) => (
                <span
                  key={d}
                  style={d === highlight ? { backgroundColor: globalStyles?.palette?.primary || '#1d4ed8', color: '#fff' } : undefined}
                  className="py-1 rounded font-medium"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
        );
      }

      case 'CATEGORIES_LIST': {
        const items: { name: string; count?: number; url?: string }[] = Array.isArray(c.items) ? c.items : [];
        return (
          <ul className="space-y-1.5 text-sm">
            {items.map((it, i) => (
              <li key={i} className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/70">
                <SmartLink href={it.url || '#'} className="flex items-center gap-2 font-semibold hover:underline">
                  <Tags className="w-3.5 h-3.5" /> {it.name}
                </SmartLink>
                {c.showCounts && it.count !== undefined && <span className="text-xs opacity-75">{it.count}</span>}
              </li>
            ))}
          </ul>
        );
      }

      case 'ARCHIVES': {
        const items: string[] = Array.isArray(c.items) ? c.items : [];
        return (
          <ul className="space-y-1.5 text-sm">
            {items.map((label, i) => (
              <li key={i} className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200/70">
                <Archive className="w-3.5 h-3.5 opacity-60" /> <span>{label}</span>
              </li>
            ))}
          </ul>
        );
      }

      case 'SHORTCODE': {
        const resolved = resolveShortcodeTokens(String(c.code || ''), resolvedSiteName, customFields);
        return <div className="text-sm font-medium">{resolved}</div>;
      }

      case 'RSS': {
        const items: { title: string; date?: string; url?: string }[] = Array.isArray(c.items) ? c.items : [];
        return (
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
            {c.feedTitle && <div className="text-sm font-bold">{c.feedTitle}</div>}
            <ul className="space-y-1.5 text-sm">
              {items.map((it, idx) => (
                <li key={idx} className="flex items-center justify-between gap-3">
                  <SmartLink href={it.url || '#'} className="font-medium hover:underline">
                    {it.title}
                  </SmartLink>
                  {c.showDate !== false && it.date && <span className="text-xs opacity-60 shrink-0">{it.date}</span>}
                </li>
              ))}
              {items.length === 0 && <li className="text-sm text-slate-500 italic">No feed items available.</li>}
            </ul>
          </div>
        );
      }

      case 'SOCIAL_ICONS': {
        const links: { network: string; url: string }[] = Array.isArray(c.links) ? c.links : [];
        return (
          <div className="flex flex-wrap items-center gap-2">
            {links.map((lk, idx) => (
              <SmartLink
                key={idx}
                href={lk.url || '#'}
                openInNewTab={Boolean(lk.url?.startsWith('http'))}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-white transition hover:opacity-85"
                style={{ backgroundColor: globalStyles?.palette?.primary || '#1e1e1e' }}
              >
                {lk.network}
              </SmartLink>
            ))}
          </div>
        );
      }

      case 'TAG_CLOUD': {
        const items: { name: string; count?: number; url?: string }[] = Array.isArray(c.items) ? c.items : [];
        const smallest = Number(c.smallest || 12);
        const largest = Number(c.largest || 24);
        const maxCount = Math.max(1, ...items.map((it) => Number(it.count || 1)));
        if (items.length === 0) return null;
        return (
          <div className="flex flex-wrap items-center gap-2">
            {items.map((it, idx) => {
              const weight = Number(it.count || 1) / maxCount;
              const size = smallest + (largest - smallest) * weight;
              return (
                <SmartLink
                  key={idx}
                  href={it.url || '#'}
                  className="font-semibold text-blue-700 hover:underline"
                  style={{ fontSize: `${size}px` }}
                >
                  {it.name}
                  {c.showCounts && it.count !== undefined ? ` (${it.count})` : ''}
                </SmartLink>
              );
            })}
          </div>
        );
      }

      case 'LATEST_POSTS': {
        const items: { title: string; date?: string; excerpt?: string; imageUrl?: string; author?: string; url?: string }[] =
          Array.isArray(c.items) ? c.items : [];
        if (items.length === 0) {
          return (
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 text-center text-sm text-slate-600">
              No posts found.
            </div>
          );
        }
        const layout = c.displayLayout === 'grid' ? 'grid' : 'list';
        const cols = Math.min(4, Math.max(1, Number(c.columns || 2)));
        return (
          <div
            className={layout === 'grid' ? 'grid gap-4' : 'space-y-4'}
            style={layout === 'grid' ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}
          >
            {items.map((it, idx) => (
              <article key={idx} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                {c.showFeaturedImage !== false && (
                  <div className="h-32 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                    {it.imageUrl ? (
                      <img src={sanitizeSafeUrl(it.imageUrl)} alt={it.title} className="w-full h-full object-cover" />
                    ) : (
                      'Featured image'
                    )}
                  </div>
                )}
                <div className="p-4 space-y-1.5">
                  <h4 className="text-sm font-bold text-slate-900">
                    <SmartLink href={it.url || '#'} className="hover:underline">
                      {it.title}
                    </SmartLink>
                  </h4>
                  {c.showDate !== false && it.date && <div className="text-xs text-slate-500">{it.date}</div>}
                  {c.showAuthor !== false && it.author && <div className="text-xs text-slate-500">{it.author}</div>}
                  {c.content !== 'none' && it.excerpt && (
                    <p className="text-sm text-slate-600 leading-relaxed">{it.excerpt}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        );
      }

      case 'LATEST_COMMENTS': {
        const items: { author: string; date?: string; excerpt?: string; url?: string; avatarUrl?: string }[] =
          Array.isArray(c.items) ? c.items : [];
        if (items.length === 0) {
          return (
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 text-center text-sm text-slate-600">
              No comments yet.
            </div>
          );
        }
        return (
          <ul className="space-y-3">
            {items.map((it, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                {c.showAvatar !== false && (
                  <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {(it.author || '?').charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-800">
                    <SmartLink href={it.url || '#'} className="hover:underline">
                      {it.author}
                    </SmartLink>
                  </div>
                  {c.showDate !== false && it.date && <div className="text-xs text-slate-500">{it.date}</div>}
                  {c.showExcerpt !== false && it.excerpt && (
                    <p className="text-sm text-slate-600 leading-relaxed mt-1">{it.excerpt}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        );
      }

      case 'CUSTOM_FIELDS': {
        const items = filterCustomFields(customFields, {
          mode: c.mode === 'key' ? 'key' : 'all',
          keyFilter: c.keyFilter,
          excludeHiddenKeys: c.excludeHiddenKeys !== false,
        });
        if (items.length === 0) return null;

        const layoutStyle = c.layoutStyle || 'list';
        if (layoutStyle === 'cards') {
          return (
            <div className="grid cpe-sm:grid-cols-2 cpe-lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-1">
                  <div
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: globalStyles?.palette?.primary || '#1d4ed8' }}
                  >
                    {item.key}
                  </div>
                  <div className="text-sm font-semibold whitespace-pre-wrap">{item.value}</div>
                </div>
              ))}
            </div>
          );
        }

        if (layoutStyle === 'table') {
          return (
            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id} className="bg-white">
                      <th className="px-4 py-2.5 font-bold bg-slate-50 w-1/3">{item.key}</th>
                      <td className="px-4 py-2.5 opacity-85 whitespace-pre-wrap">{item.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <ul className="post-meta space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-baseline gap-2 px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="post-meta-key font-bold">{item.key}:</span>
                <span className="opacity-85 whitespace-pre-wrap">{item.value}</span>
              </li>
            ))}
          </ul>
        );
      }

      case 'SITE_LOGO': {
        const logoUrl = sanitizeSafeUrl(
          c.customLogoUrl || globalStyles?.siteIdentity?.logoUrl || siteConfig?.settings?.logoUrl
        );
        const justifyCls =
          c.align === 'center' ? 'justify-center' : c.align === 'right' ? 'justify-end' : 'justify-start';
        const shapeCls = c.styleVariant === 'rounded' ? 'rounded-full object-cover' : 'rounded-lg object-contain';
        const logoEl =
          logoUrl && logoUrl !== '#' ? (
            <img
              src={logoUrl}
              alt={resolvedSiteName}
              style={{ width: c.width || '56px', height: c.width || '56px' }}
              className={shapeCls}
            />
          ) : (
            <GraduationCap className="w-9 h-9" />
          );

        return (
          <div className={`flex items-center gap-3 ${justifyCls}`}>
            {c.linkHome !== false ? (
              <Link to={buildPublicCustomPageUrl('')} aria-label={resolvedSiteName} className="shrink-0">
                {logoEl}
              </Link>
            ) : (
              logoEl
            )}
            {c.showTitle !== false && (
              <div>
                <span className="font-extrabold text-lg block">{resolvedSiteName}</span>
                {globalStyles?.siteIdentity?.siteTagline && (
                  <span className="text-xs opacity-75 block">{globalStyles.siteIdentity.siteTagline}</span>
                )}
              </div>
            )}
          </div>
        );
      }

      case 'SITE_TITLE':
        return <div className="font-extrabold text-2xl">{c.customTitle || resolvedSiteName}</div>;

      case 'SITE_TAGLINE': {
        const tagline = c.customTagline || globalStyles?.siteIdentity?.siteTagline || '';
        return tagline ? (
          <p style={{ textAlign: c.align }} className="text-sm opacity-75 font-medium">
            {tagline}
          </p>
        ) : null;
      }

      case 'TEMPLATE_PART':
        return <div className="space-y-3">{renderChildren(block.resolvedBlocks)}</div>;

      case 'NAVIGATION': {
        const items: {
          label: string;
          url: string;
          description?: string;
          rel?: string;
          target?: string;
          isSubmenu?: boolean;
        }[] = Array.isArray(c.items) ? c.items : [];
        return (
          <nav className={`flex ${c.orientation === 'vertical' ? 'flex-col gap-2' : 'flex-wrap items-center gap-5'}`}>
            {items.map((it, i) => (
              <div key={i} className={it.isSubmenu ? 'pl-3' : undefined}>
                <SmartLink
                  href={it.url}
                  openInNewTab={it.target === '_blank'}
                  rel={it.rel || undefined}
                  className="text-sm font-semibold hover:underline"
                >
                  {it.label}
                </SmartLink>
                {it.description && (
                  <span className="block text-[11px] opacity-70 font-normal leading-snug">
                    {it.description}
                  </span>
                )}
              </div>
            ))}
          </nav>
        );
      }

      case 'POST_CONTENT':
        return <>{renderContentSlot ? renderContentSlot() : null}</>;

      case 'POST_TITLE': {
        const level = Math.min(6, Math.max(1, Number(c.level || 2)));
        const Tag = (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6');
        const title = pageContext?.title || pageTitle || '';
        return (
          <Tag>
            {c.isLink && pageContext?.slug ? (
              <Link to={buildPublicCustomPageUrl(pageContext.slug)} className="hover:underline">
                {title}
              </Link>
            ) : (
              title
            )}
          </Tag>
        );
      }

      case 'POST_EXCERPT': {
        const excerpt = pageContext?.excerpt || '';
        if (!excerpt) return null;
        return (
          <div className="space-y-2">
            <p className="opacity-85 whitespace-pre-line">{excerpt}</p>
            {c.showMoreLink !== false && pageContext?.slug && (
              <Link to={buildPublicCustomPageUrl(pageContext.slug)} className="text-sm font-bold hover:underline">
                {c.moreText || 'Read more'}
              </Link>
            )}
          </div>
        );
      }

      case 'POST_DATE':
      case 'COMMENT_DATE': {
        const raw = pageContext?.publishedAt;
        if (!raw) return null;
        const d = new Date(raw);
        const formatted = Number.isNaN(d.getTime())
          ? raw
          : c.format === 'time'
            ? d.toLocaleTimeString()
            : c.format === 'datetime'
              ? d.toLocaleString()
              : d.toLocaleDateString();
        return <time dateTime={raw} className="text-xs opacity-75">{formatted}</time>;
      }

      case 'AUTHOR_NAME':
        return <span className="font-semibold">{pageContext?.createdBy || 'Administrator'}</span>;

      case 'AUTHOR_BIOGRAPHY':
        return <div className="text-sm opacity-80" />;

      case 'TIME_TO_READ': {
        const blocks = pageContext?.allBlocks || [];
        let text = '';
        const walk = (bs: EditorBlock[]) => {
          (bs || []).forEach((b) => {
            if (b.content?.text) text += ' ' + String(b.content.text);
            if (Array.isArray(b.children)) walk(b.children);
          });
        };
        walk(blocks);
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const wpm = Math.max(1, Number(c.wpm || 200));
        const minutes = Math.max(1, Math.ceil(words / wpm));
        return (
          <span className="text-xs opacity-75">
            {c.displayMode === 'range' ? `~${minutes}-${minutes + 1} min read` : `~${minutes} min read`}
          </span>
        );
      }

      case 'POST_FEATURED_IMAGE': {
        const img = pageContext?.featuredImageUrl || featuredImageUrl || c.url;
        const safeImg = sanitizeSafeUrl(img);
        if (!safeImg || safeImg === '#') return null;
        return (
          <img
            src={safeImg}
            alt={c.alt || pageContext?.title || ''}
            className="w-full rounded-xl border border-slate-200"
            style={{
              aspectRatio: c.aspectRatio && c.aspectRatio !== 'auto' ? c.aspectRatio.replace(':', ' / ') : undefined,
              objectFit: c.objectFit || 'cover',
              width: c.width || '100%',
              height: c.height || undefined,
            }}
          />
        );
      }

      case 'POST_TERMS':
        return null;

      case 'LOGIN_OUT': {
        const loggedIn = typeof window !== 'undefined' && Boolean(window.localStorage.getItem('token'));
        return (
          <SmartLink
            href={loggedIn ? '/admin/custom-page-editor' : '/login'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
          >
            {loggedIn ? 'Dashboard' : 'Log in'}
          </SmartLink>
        );
      }

      case 'BREADCRUMBS':
        return (
          <nav className="flex items-center gap-1.5 text-xs opacity-75">
            <Link to={buildPublicCustomPageUrl('')} className="hover:underline font-semibold">
              {c.rootLabel || 'Home'}
            </Link>
            <span>{c.separator || '/'}</span>
            <span className="font-semibold">{pageContext?.title || pageTitle || ''}</span>
          </nav>
        );

      case 'PAGE_LIST':
        if (navPages.length === 0) {
          return (
            <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-600">
              No published pages yet.
            </div>
          );
        }
        return (
          <ul className={`flex ${c.layout === 'horizontal' ? 'flex-wrap gap-3' : 'flex-col gap-2'}`}>
            {navPages.map((p) => (
              <li key={p.id}>
                <Link
                  to={buildPublicCustomPageUrl(p.slug)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-sm font-semibold"
                >
                  <FileText className="w-4 h-4 opacity-70" /> {p.title}
                </Link>
              </li>
            ))}
          </ul>
        );

      case 'QUERY_LOOP': {
        const allCards: { title: string; date?: string; excerpt?: string; imageUrl?: string; linkUrl?: string }[] =
          c.sourceMode === 'pages'
            ? navPages.map((p) => ({
                title: p.title,
                excerpt: p.excerpt,
                linkUrl: buildPublicCustomPageUrl(p.slug),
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
            <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 text-center text-sm text-slate-600">
              {c.noResultsText || 'No matching items found.'}
            </div>
          );
        }

        return (
          <div className="space-y-6">
            <div
              style={
                isList
                  ? { display: 'flex', flexDirection: 'column', gap: '16px' }
                  : {
                      display: 'grid',
                      gridTemplateColumns: buildGridTemplateColumns({
                        gridMode: c.gridMode,
                        columns: cols,
                        maxColumns: c.maxColumns,
                        minColumnWidth: c.minColumnWidth,
                        fillAvailableSpace: c.fillAvailableSpace,
                        gap: '24px',
                      }),
                      gap: '24px',
                    }
              }
              className={isList ? '' : 'grid-cols-1 cpe-md:grid-cols-none'}
            >
              {visibleCards.map((card, i) => {
                const safeImg = sanitizeSafeUrl(card.imageUrl);
                const imgNode =
                  c.showImage !== false && safeImg && safeImg !== '#' ? (
                    <img
                      src={safeImg}
                      alt={card.title}
                      className={isList ? 'w-full cpe-sm:w-48 h-44 object-cover shrink-0' : 'w-full h-44 object-cover'}
                    />
                  ) : null;

                return (
                  <div
                    key={i}
                    className={`rounded-xl border border-slate-200 bg-white overflow-hidden flex shadow-xs ${
                      isList ? 'flex-col cpe-sm:flex-row items-stretch' : 'flex-col justify-between'
                    }`}
                  >
                    {imgNode &&
                      (c.linkImage !== false && card.linkUrl ? (
                        <SmartLink href={card.linkUrl} className="shrink-0">
                          {imgNode}
                        </SmartLink>
                      ) : (
                        imgNode
                      ))}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="p-5 space-y-2">
                        {c.showDate !== false && card.date && (
                          <div
                            className="text-xs font-bold uppercase tracking-wider"
                            style={{ color: globalStyles?.palette?.primary || '#1d4ed8' }}
                          >
                            {card.date}
                          </div>
                        )}
                        <h4 className="text-base font-bold">
                          {c.linkTitle !== false && card.linkUrl ? (
                            <SmartLink href={card.linkUrl} className="hover:underline">
                              {card.title}
                            </SmartLink>
                          ) : (
                            card.title
                          )}
                        </h4>
                        {card.excerpt && <p className="text-sm opacity-80">{card.excerpt}</p>}
                      </div>
                      {card.linkUrl && (
                        <div className="px-5 pb-4">
                          <SmartLink
                            href={card.linkUrl}
                            className="text-xs font-bold hover:underline"
                            style={{ color: globalStyles?.palette?.primary || '#1d4ed8' }}
                          >
                            Read More →
                          </SmartLink>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {c.showPagination !== false && totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs font-semibold text-slate-600">
                <span>
                  Page {safePage} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setQueryPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setQueryPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      }

      case 'PLAYLIST': {
        return (
          <PlaylistPlayer
            tracks={Array.isArray(c.tracks) ? c.tracks : []}
            playOrder={c.playOrder === 'shuffle' ? 'shuffle' : 'sequential'}
            showImages={c.showImages !== false}
            showArtist={c.showArtist !== false}
            showTrackNumbers={c.showTrackNumbers !== false}
            showTrackLength={c.showTrackLength !== false}
            waveformStyle={c.waveformStyle || 'bars'}
            waveformColor={c.waveformColor || '#2563eb'}
            waveformBg={c.waveformBg}
          />
        );
      }

      default:
        return null;
    }
  };

  const stretchItemsCls = isVerticalStretchContainer(block) ? '[&>*]:w-full [&_a]:w-full' : '';
  const positionCls = getResponsivePositionClasses(block, isRoot);
  const duotoneFilter =
    block.type === 'IMAGE' || block.type === 'COVER' || block.type === 'GALLERY' || block.type === 'VIDEO'
      ? getDuotoneFilterValue(block.id, block.styles?.duotonePreset, block.styles?.duotoneColors)
      : undefined;

  return (
    <SemanticBlockWrapper
      element={block.styles?.htmlElement}
      id={block.styles?.anchorId || undefined}
      blockId={block.id}
      aria-label={block.styles?.ariaLabel || undefined}
      style={duotoneFilter ? { ...inlineStyles, filter: duotoneFilter } : inlineStyles}
      className={`cpe-blk-scope ${
        block.styles?.styleVariation ? `is-style-${block.styles.styleVariation.replace(/[^a-z0-9-]/gi, '')}` : ''
      } ${visibilityCls} ${stretchItemsCls} ${positionCls} ${customCls}`}
    >
      <DuotoneSvgFilter blockId={block.id} duotoneColors={block.styles?.duotoneColors} />
      <BlockErrorBoundary block={block}>
        {renderBody()}
      </BlockErrorBoundary>
    </SemanticBlockWrapper>
  );
};
