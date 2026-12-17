import React, { useEffect } from 'react';
import { CustomPageStyles, EditorBlock, GlobalElementStyle } from '../types/customPageEditor.types';

interface SiteStylesInjectorProps {
  globalStyles?: CustomPageStyles | null;
  pageCustomCss?: string | null;
  blocks?: EditorBlock[];
}

const collectPerBlockCss = (blocks?: EditorBlock[]): string => {
  if (!blocks || blocks.length === 0) return '';
  const rules: string[] = [];
  const walk = (items: EditorBlock[]) => {
    for (const blk of items) {
      const rule = scopePerBlockCss(blk.id, blk.styles?.customBlockCss);
      if (rule) rules.push(rule);
      if (Array.isArray(blk.children)) walk(blk.children);
      if (Array.isArray(blk.resolvedBlocks)) walk(blk.resolvedBlocks);
    }
  };
  walk(blocks);
  return rules.join('\n');
};

export const stripUnsafeCss = (css?: string | null): string => {
  if (!css) return '';
  return css
    .replace(/<\/style/gi, '')
    .replace(/(expression\s*\(|javascript\s*:|vbscript\s*:|@import\b|-moz-binding\s*:|behavior\s*:)/gi, '/* blocked */')
    .trim();
};

export const scopePerBlockCss = (blockId: string, rawCss?: string | null): string => {
  const clean = stripUnsafeCss(rawCss);
  if (!clean) return '';
  const safeId = blockId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) return '';
  // If declarations only (no braces), scope directly to the block wrapper attribute selector
  if (!clean.includes('{')) {
    return `.cpe-scope [data-cpe-block-id="${safeId}"] { ${clean} }`;
  }
  return clean.replace(/selector\b/gi, `[data-cpe-block-id="${safeId}"]`);
};

const safeCssValue = (val?: string): string => {
  if (!val) return '';
  return val.replace(/[;{}<>]/g, '').trim();
};

const buildRule = (selector: string, style?: GlobalElementStyle): string => {
  if (!style) return '';
  const decls: string[] = [];
  if (style.color) decls.push(`color: ${safeCssValue(style.color)};`);
  if (style.backgroundColor) decls.push(`background-color: ${safeCssValue(style.backgroundColor)};`);
  if (style.gradient) decls.push(`background-image: ${safeCssValue(style.gradient)};`);
  if (style.fontFamily) decls.push(`font-family: ${safeCssValue(style.fontFamily)};`);
  if (style.fontSize) decls.push(`font-size: ${safeCssValue(style.fontSize)};`);
  if (style.fontWeight) decls.push(`font-weight: ${safeCssValue(style.fontWeight)};`);
  if (style.fontStyle) decls.push(`font-style: ${safeCssValue(style.fontStyle)};`);
  if (style.letterSpacing) decls.push(`letter-spacing: ${safeCssValue(style.letterSpacing)};`);
  if (style.writingMode) decls.push(`writing-mode: ${safeCssValue(style.writingMode)};`);
  if (style.lineHeight) decls.push(`line-height: ${safeCssValue(style.lineHeight)};`);
  if (style.textTransform) decls.push(`text-transform: ${safeCssValue(style.textTransform)};`);
  if (style.textDecoration) decls.push(`text-decoration: ${safeCssValue(style.textDecoration)};`);
  if (style.borderRadius) decls.push(`border-radius: ${safeCssValue(style.borderRadius)};`);
  if (decls.length === 0) return '';
  return `${selector} { ${decls.join(' ')} }`;
};

const buildElementsCss = (globalStyles?: CustomPageStyles | null): string => {
  const el = globalStyles?.typography?.elements;
  if (!el) return '';
  const linkHoverRule = el.links?.linkHoverColor
    ? `.cpe-scope a:hover { color: ${safeCssValue(el.links.linkHoverColor)}; }`
    : '';
  const rules = [
    buildRule('.cpe-scope', el.text),
    buildRule('.cpe-scope a', el.links),
    linkHoverRule,
    buildRule('.cpe-scope h1, .cpe-scope h2, .cpe-scope h3, .cpe-scope h4, .cpe-scope h5, .cpe-scope h6', el.headings),
    buildRule('.cpe-scope h1', el.h1),
    buildRule('.cpe-scope h2', el.h2),
    buildRule('.cpe-scope h3', el.h3),
    buildRule('.cpe-scope h4', el.h4),
    buildRule('.cpe-scope h5', el.h5),
    buildRule('.cpe-scope h6', el.h6),
    buildRule('.cpe-scope .cpe-element-button, .cpe-scope button[data-cpe-button="true"]', el.buttons),
    buildRule('.cpe-scope figcaption', el.captions),
  ].filter(Boolean);

  return rules.join('\n');
};

export const SiteStylesInjector: React.FC<SiteStylesInjectorProps> = ({
  globalStyles,
  pageCustomCss,
  blocks,
}) => {
  useEffect(() => {
    const customFonts = globalStyles?.typography?.customFonts || [];
    const safeFontFaceCss = customFonts
      .filter((f) => f.name && f.url && !f.url.includes('fonts.googleapis.com'))
      .map((f) => {
        const cleanName = f.name.replace(/['"\\<>]/g, '');
        const cleanUrl = f.url.replace(/['"<>]/g, '');
        return `@font-face { font-family: '${cleanName}'; src: url('${cleanUrl}'); font-weight: ${safeCssValue(f.weight) || '400'}; font-display: swap; }`;
      })
      .join('\n');

    const blockLinkScopeCss = [
      `.cpe-scope .cpe-blk-scope a { color: var(--cpe-blk-link); }`,
      `.cpe-scope .cpe-blk-scope a:hover { color: var(--cpe-blk-link-hover, var(--cpe-blk-link)); }`,
      `.cpe-scope .cpe-blk-scope[style*="--cpe-blk-heading-text"] :is(h1,h2,h3,h4,h5,h6) { color: var(--cpe-blk-heading-text); }`,
      `.cpe-scope .cpe-blk-scope[style*="--cpe-blk-heading-bg"] :is(h1,h2,h3,h4,h5,h6) { background-color: var(--cpe-blk-heading-bg); padding: 0.25rem 0.5rem; border-radius: 0.375rem; }`,
      `.cpe-scope .cpe-blk-scope[style*="--cpe-blk-btn-text"] :is(.cpe-element-button, button[data-cpe-button="true"]) { color: var(--cpe-blk-btn-text); }`,
      `.cpe-scope .cpe-blk-scope[style*="--cpe-blk-btn-bg"] :is(.cpe-element-button, button[data-cpe-button="true"]) { background-color: var(--cpe-blk-btn-bg); }`,
      `.cpe-scope .cpe-blk-scope.is-style-rounded img { border-radius: 9999px !important; }`,
      `.cpe-scope .cpe-blk-scope.is-style-outline :is(a, button, .cpe-element-button) { background-color: transparent !important; border: 2px solid currentColor; }`,
      `.cpe-scope .cpe-blk-scope.is-style-plain blockquote { border-left: none !important; border-top: none !important; border-bottom: none !important; padding-left: 0; font-style: normal; }`,
      `.cpe-scope .cpe-blk-scope.is-style-stripes tbody tr:nth-child(odd) { background-color: rgba(15, 23, 42, 0.04); }`,
      `.cpe-scope .cpe-blk-scope.is-style-dots hr { background: none !important; border: none !important; height: auto; text-align: center; }`,
      `.cpe-scope .cpe-blk-scope.is-style-dots hr::before { content: "···"; letter-spacing: 2em; padding-left: 2em; font-size: 1.5em; font-family: serif; color: currentColor; }`,
      `.cpe-scope .cpe-blk-scope.is-style-wide hr { width: 100% !important; max-width: none !important; }`,
      `.cpe-scope .cpe-blk-scope.is-style-pill-shape :is(a, span) { border-radius: 9999px; }`,
      `.cpe-scope .cpe-blk-scope.is-style-display :is(p, h1, h2, h3, h4, h5, h6) { font-size: clamp(1.75rem, 3.2vw, 2.75rem); line-height: 1.15; letter-spacing: -0.02em; font-weight: 700; }`,
      `.cpe-reduce-motion *, .cpe-reduce-motion *::before, .cpe-reduce-motion *::after { transition-duration: 0.001ms !important; animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; }`,
      `.cpe-focus-rings :is(button, a, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #3858e9 !important; outline-offset: 2px !important; box-shadow: 0 0 0 4px rgba(56, 88, 233, 0.18) !important; }`,
      `.cpe-distinguish-groups .cpe-container-blk { outline: 1px dashed rgba(56, 88, 233, 0.55) !important; outline-offset: 2px; background-color: rgba(56, 88, 233, 0.025); }`,
      `.cpe-editor-dark { background-color: #18181b !important; color: #e4e4e7; }`,
      `.cpe-editor-dark :is(header, aside) { background-color: #1e1e22 !important; border-color: #2e2e36 !important; color: #e4e4e7; }`,
      `.cpe-editor-dark :is(header, aside) :is(h1, h2, h3, h4, label, span, p, button:not(.bg-blue-600)) { color: #e4e4e7; }`,
      `.cpe-editor-dark :is(header, aside) :is(input, select, textarea) { background-color: #27272f !important; border-color: #3f3f46 !important; color: #f4f4f5 !important; }`,
    ].join('\n');

    const combinedCss = [
      safeFontFaceCss,
      blockLinkScopeCss,
      buildElementsCss(globalStyles),
      stripUnsafeCss(globalStyles?.customCss),
      stripUnsafeCss(pageCustomCss),
      collectPerBlockCss(blocks),
    ]
      .filter(Boolean)
      .join('\n');

    // Safely attach Google Fonts <link> stylesheets for installed Google Fonts
    document.querySelectorAll('link[data-cpe-font="true"]').forEach((el) => el.remove());
    customFonts
      .filter((f) => f.url?.startsWith('https://fonts.googleapis.com/'))
      .forEach((f) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = f.url;
        link.setAttribute('data-cpe-font', 'true');
        document.head.appendChild(link);
      });

    const styleId = 'cpe-runtime-custom-styles';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;

    if (!combinedCss) {
      styleEl?.remove();
      return;
    }

    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    // Use textContent (never innerHTML) to safely apply CSS text without HTML parsing
    styleEl.textContent = combinedCss;

    return () => {
      styleEl?.remove();
      document.querySelectorAll('link[data-cpe-font="true"]').forEach((el) => el.remove());
    };
  }, [globalStyles, pageCustomCss, blocks]);

  return null;
};

export const buildGlobalCssVariables = (globalStyles?: CustomPageStyles | null): React.CSSProperties => {
  const palette = globalStyles?.palette || {};
  const typography = globalStyles?.typography || {};
  const layout = globalStyles?.layout || {};
  const pad = layout.padding;
  const bgImg = layout.backgroundImage?.url;

  return {
    ['--cpe-primary' as any]: palette.primary || '#1d4ed8',
    ['--cpe-secondary' as any]: palette.secondary || '#0f172a',
    ['--cpe-accent' as any]: palette.accent || '#f59e0b',
    ['--cpe-bg' as any]: palette.background || '#ffffff',
    ['--cpe-surface' as any]: palette.surface || '#f8fafc',
    ['--cpe-text' as any]: palette.text || '#0f172a',
    ['--cpe-muted' as any]: palette.mutedText || '#475569',
    ['--cpe-heading-font' as any]: typography.headingFont || 'Inter, system-ui, sans-serif',
    ['--cpe-body-font' as any]: typography.bodyFont || 'Inter, system-ui, sans-serif',
    ['--cpe-content-size' as any]: layout.contentSize || '840px',
    ['--cpe-wide-size' as any]: layout.wideSize || '1240px',
    ['--cpe-block-gap' as any]: layout.blockGap || '24px',
    backgroundColor: palette.background || '#ffffff',
    color: palette.text || '#0f172a',
    fontFamily: typography.bodyFont || 'Inter, system-ui, sans-serif',
    fontSize: typography.baseFontSize || '16px',
    lineHeight: typography.lineHeight || '1.6',
    ...(pad?.top ? { paddingTop: pad.top } : {}),
    ...(pad?.right ? { paddingRight: pad.right } : {}),
    ...(pad?.bottom ? { paddingBottom: pad.bottom } : {}),
    ...(pad?.left ? { paddingLeft: pad.left } : {}),
    ...(bgImg
      ? {
          backgroundImage: `url("${bgImg.replace(/["<>]/g, '')}")`,
          backgroundSize: layout.backgroundImage?.size || 'cover',
          backgroundAttachment: layout.backgroundImage?.attachment || 'scroll',
          backgroundPosition: layout.backgroundImage?.position || 'center center',
          backgroundRepeat: layout.backgroundImage?.repeat || 'no-repeat',
        }
      : {}),
  };
};
