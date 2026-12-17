import React from 'react';
import {
  CustomFieldEntry,
  CustomPageSettings,
  CustomPageStyles,
  EditorBlock,
} from '../types/customPageEditor.types';
import { SiteStylesInjector, buildGlobalCssVariables } from './SiteStylesInjector';
import { filterCustomFields } from '../utils/customFieldsHelper';

export interface CustomPageSurfaceProps {
  title: string;
  excerpt?: string | null;
  pageSettings?: CustomPageSettings | null;
  globalStyles?: CustomPageStyles | null;
  customCss?: string | null;
  blocks?: EditorBlock[];
  customFields?: CustomFieldEntry[];
  showTitle?: boolean;
  editableTitle?: boolean;
  titlePlaceholder?: string;
  onUpdateTitle?: (nextTitle: string) => void;
  onTitleKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  headerExtras?: React.ReactNode;
  footerExtras?: React.ReactNode;
  beforeBlocks?: React.ReactNode;
  afterBlocks?: React.ReactNode;
  children: React.ReactNode;
  scopeClassName?: string;
  showCustomFieldsMeta?: boolean;
}

export const CustomPageSurface: React.FC<CustomPageSurfaceProps> = ({
  title,
  excerpt,
  pageSettings,
  globalStyles,
  customCss,
  blocks,
  customFields = [],
  showTitle = true,
  editableTitle = false,
  titlePlaceholder = 'Add title',
  onUpdateTitle,
  onTitleKeyDown,
  headerExtras,
  footerExtras,
  beforeBlocks,
  afterBlocks,
  children,
  scopeClassName = '',
  showCustomFieldsMeta = false,
}) => {
  const wrapperStyles: React.CSSProperties = {
    ...buildGlobalCssVariables(globalStyles),
    ...(pageSettings?.backgroundColor ? { backgroundColor: pageSettings.backgroundColor } : {}),
  };

  const widthClass =
    pageSettings?.containerWidth === 'narrow'
      ? 'max-w-3xl'
      : pageSettings?.containerWidth === 'full'
        ? 'max-w-none px-0 cpe-sm:px-0'
        : pageSettings?.containerWidth === 'standard'
          ? 'max-w-5xl'
          : 'max-w-7xl';

  const autoMeta =
    showCustomFieldsMeta
      ? filterCustomFields(customFields, { excludeHiddenKeys: true })
      : [];

  // Ensure floating (position: absolute) blocks expand the shared content container so they never overlap the site footer
  const floatingMinHeight = (blocks || []).reduce((maxH, b) => {
    if (b?.styles?.position?.mode !== 'floating') return maxH;
    const top = Number(b.styles.position.posY ?? 40);
    const explicitH = parseInt(String(b.styles.dimensions?.minHeight || ''), 10);
    const estH = Number.isFinite(explicitH) && explicitH > 0 ? explicitH : 220;
    return Math.max(maxH, top + estH + 32);
  }, 0);

  return (
    <div
      style={wrapperStyles}
      className={`cpe-scope @container w-full min-h-[60vh] ${scopeClassName}`}
    >
      <SiteStylesInjector
        globalStyles={globalStyles}
        pageCustomCss={customCss}
        blocks={blocks}
      />

      {headerExtras}

      <div className={`mx-auto px-4 cpe-sm:px-6 py-10 space-y-6 ${widthClass}`}>
        {showTitle && (
          <header className="pb-4 border-b border-slate-200/70">
            {editableTitle && onUpdateTitle ? (
              <input
                type="text"
                value={title}
                onChange={(e) => onUpdateTitle(e.target.value)}
                onKeyDown={onTitleKeyDown}
                placeholder={titlePlaceholder}
                aria-label={titlePlaceholder}
                className="w-full bg-transparent border-0 outline-none p-0 text-3xl cpe-sm:text-4xl font-extrabold tracking-tight focus:ring-0"
                style={{ color: 'inherit', lineHeight: 'inherit' }}
              />
            ) : (
              <h1 className="text-3xl cpe-sm:text-4xl font-extrabold tracking-tight">
                {title}
              </h1>
            )}
            {excerpt && <p className="mt-2 text-base opacity-80">{excerpt}</p>}
          </header>
        )}

        <div
          className="relative space-y-4"
          style={floatingMinHeight > 0 ? { minHeight: `${floatingMinHeight}px` } : undefined}
        >
          {beforeBlocks}
          {children}
          {afterBlocks}
        </div>

        {autoMeta.length > 0 && (
          <aside className="mt-8 pt-6 border-t border-slate-200/70">
            <ul className="post-meta space-y-2 text-sm">
              {autoMeta.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-baseline gap-2 px-4 py-2 rounded-lg bg-slate-50 border border-slate-200/80"
                >
                  <span className="post-meta-key font-bold">{item.key}:</span>
                  <span className="opacity-85 whitespace-pre-wrap">{item.value}</span>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {footerExtras}
    </div>
  );
};
