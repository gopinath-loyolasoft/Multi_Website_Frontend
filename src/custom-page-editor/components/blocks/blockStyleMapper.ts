import React from 'react';
import {
  CustomDuotoneColors,
  CustomPageStyles,
  EditorBlock,
  EditorBlockStyles,
  ViewportDevice,
} from '../../types/customPageEditor.types';
import { sanitizeSafeUrl } from '../../utils/safeHtml';
import { getBlockSupports } from '../../constants/blockCatalog';

const SHADOW_MAP: Record<string, string> = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(15, 23, 42, 0.06)',
  md: '0 4px 12px -2px rgba(15, 23, 42, 0.1)',
  lg: '0 12px 24px -4px rgba(15, 23, 42, 0.14)',
  xl: '0 20px 40px -8px rgba(15, 23, 42, 0.2)',
  natural: '6px 6px 9px rgba(0, 0, 0, 0.2)',
  deep: '12px 12px 50px rgba(0, 0, 0, 0.4)',
  sharp: '6px 6px 0px rgba(0, 0, 0, 1)',
  outlined: '6px 6px 0px -3px rgba(255, 255, 255, 1), 6px 6px rgba(0, 0, 0, 1)',
  crisp: '6px 6px 0px rgba(0, 0, 0, 1)',
  soft: '0 8px 24px -6px rgba(15, 23, 42, 0.14)',
};

export const DUOTONE_PRESETS: { id: string; label: string; cssFilter: string; swatch: [string, string] }[] = [
  { id: '', label: 'None', cssFilter: 'none', swatch: ['#ffffff', '#0f172a'] },
  { id: 'grayscale', label: 'Grayscale', cssFilter: 'grayscale(100%) contrast(1.1)', swatch: ['#1e293b', '#f8fafc'] },
  { id: 'midnight', label: 'Midnight Blue', cssFilter: 'grayscale(100%) sepia(35%) hue-rotate(190deg) saturate(2.1) contrast(1.08)', swatch: ['#0f172a', '#60a5fa'] },
  { id: 'sepia', label: 'Warm Sepia', cssFilter: 'sepia(85%) contrast(1.05)', swatch: ['#78350f', '#fde68a'] },
  { id: 'emerald', label: 'Campus Emerald', cssFilter: 'grayscale(100%) sepia(40%) hue-rotate(105deg) saturate(1.8)', swatch: ['#064e3b', '#6ee7b7'] },
  { id: 'crimson', label: 'Royal Crimson', cssFilter: 'grayscale(100%) sepia(55%) hue-rotate(315deg) saturate(2.4)', swatch: ['#7f1d1d', '#fecdd3'] },
];

export const getDuotoneCssFilter = (presetId?: string): string | undefined => {
  if (!presetId) return undefined;
  return DUOTONE_PRESETS.find((d) => d.id === presetId)?.cssFilter;
};

export const hexToUnitRgb = (hex: string): [number, number, number] => {
  const clean = (hex || '').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const getDuotoneFilterValue = (
  blockId: string,
  duotonePreset?: string,
  duotoneColors?: CustomDuotoneColors
): string | undefined => {
  if (duotoneColors?.shadow && duotoneColors?.highlight) {
    return `url(#cpe-duotone-${blockId.replace(/[^a-zA-Z0-9_-]/g, '')})`;
  }
  return getDuotoneCssFilter(duotonePreset);
};

export const mergeEditorBlockStyles = (
  globalDefaults?: EditorBlockStyles,
  blockOverrides?: EditorBlockStyles
): EditorBlockStyles => {
  const g = globalDefaults || {};
  const b = blockOverrides || {};
  return {
    ...g,
    ...b,
    typography: { ...(g.typography || {}), ...(b.typography || {}) },
    color: { ...(g.color || {}), ...(b.color || {}) },
    backgroundImage: b.backgroundImage ?? g.backgroundImage,
    dimensions: {
      ...(g.dimensions || {}),
      ...(b.dimensions || {}),
      padding: { ...(g.dimensions?.padding || {}), ...(b.dimensions?.padding || {}) },
      margin: { ...(g.dimensions?.margin || {}), ...(b.dimensions?.margin || {}) },
    },
    border: { ...(g.border || {}), ...(b.border || {}) },
    position: b.position ?? g.position,
  };
};

export const mergeButtonStateStyles = (
  baseStyles: EditorBlockStyles | undefined,
  stateStyles?: Partial<EditorBlockStyles>
): EditorBlockStyles => mergeEditorBlockStyles(baseStyles || {}, stateStyles || {});

export const buildGridTemplateColumns = (options: {
  gridMode?: 'auto' | 'manual';
  columns?: number;
  maxColumns?: number;
  minColumnWidth?: string;
  fillAvailableSpace?: boolean;
  gap?: string;
}): string => {
  if (options.gridMode === 'auto') {
    const minW = options.minColumnWidth?.trim() || '240px';
    const repeatKeyword = options.fillAvailableSpace !== false ? 'auto-fit' : 'auto-fill';
    const maxCols = options.maxColumns ? Math.max(1, Math.min(6, options.maxColumns)) : null;
    if (maxCols) {
      const gap = options.gap?.trim() || '20px';
      return `repeat(${repeatKeyword}, minmax(min(100%, max(${minW}, calc((100% - (${maxCols} - 1) * ${gap}) / ${maxCols}))), 1fr))`;
    }
    return `repeat(${repeatKeyword}, minmax(min(100%, ${minW}), 1fr))`;
  }
  const cols = options.columns || 3;
  return `repeat(${Math.max(1, Math.min(6, cols))}, minmax(0, 1fr))`;
};

export const supportsStickyPosition = (type: EditorBlock['type']): boolean =>
  getBlockSupports(type).positionSticky;

export const resolvePositionForDevice = (
  block: EditorBlock,
  device: ViewportDevice
): 'default' | 'sticky' => {
  const pos = block.styles?.position;
  if (!pos) return 'default';
  const base: 'default' | 'sticky' = pos.type === 'sticky' ? 'sticky' : 'default';
  if (device === 'tablet') {
    return pos.tablet && pos.tablet !== 'inherit' ? pos.tablet : base;
  }
  if (device === 'mobile') {
    if (pos.mobile && pos.mobile !== 'inherit') return pos.mobile;
    if (pos.tablet && pos.tablet !== 'inherit') return pos.tablet;
    return base;
  }
  return base;
};

export const getResponsivePositionClasses = (
  block: EditorBlock,
  isRoot = false
): string => {
  if (!isRoot || !supportsStickyPosition(block.type)) return '';
  const pos = block.styles?.position;
  if (!pos) return '';
  const desktopVal = resolvePositionForDevice(block, 'desktop');
  const tabletVal = resolvePositionForDevice(block, 'tablet');
  const mobileVal = resolvePositionForDevice(block, 'mobile');
  if (desktopVal === 'default' && tabletVal === 'default' && mobileVal === 'default') {
    return '';
  }
  return [
    mobileVal === 'sticky' ? 'sticky' : 'static',
    tabletVal === 'sticky' ? 'cpe-md:sticky' : 'cpe-md:static',
    desktopVal === 'sticky' ? 'cpe-lg:sticky' : 'cpe-lg:static',
  ].join(' ');
};

export const buildEditorPositionStyle = (
  block: EditorBlock,
  device: ViewportDevice,
  isRoot = false
): React.CSSProperties => {
  if (block.styles?.position?.mode === 'floating') {
    const pos = block.styles.position;
    return {
      position: 'absolute',
      left: pos.posXPercent !== undefined ? `${pos.posXPercent}%` : `${pos.posX ?? 40}px`,
      top: `${pos.posY ?? 40}px`,
      zIndex: pos.zIndex ?? 25,
    };
  }
  if (!isRoot || !supportsStickyPosition(block.type)) return {};
  const mode = resolvePositionForDevice(block, device);
  if (mode !== 'sticky') return {};
  return {
    position: 'sticky',
    top: block.styles?.position?.top || '0px',
    zIndex: block.styles?.position?.zIndex ?? 20,
  };
};

export const isVerticalStretchContainer = (block: EditorBlock): boolean =>
  block.layout?.type === 'flex' &&
  block.layout?.direction === 'column' &&
  block.layout?.alignItems === 'stretch';

export const buildChildConstrainedStyle = (
  parentLayout?: EditorBlock['layout'],
  childBlock?: EditorBlock,
  globalStyles?: CustomPageStyles | null
): React.CSSProperties => {
  if (!parentLayout || parentLayout.type !== 'constrained') {
    return {};
  }

  const align = childBlock?.styles?.align || 'none';
  if (align === 'full') {
    return {
      width: '100%',
      maxWidth: 'none',
    };
  }

  const targetWidth =
    align === 'wide'
      ? parentLayout.wideSize || globalStyles?.layout?.wideSize || '1240px'
      : parentLayout.contentSize || globalStyles?.layout?.contentSize || '840px';

  const just = parentLayout.contentJustification || 'center';
  return {
    width: '100%',
    maxWidth: targetWidth,
    marginLeft: just === 'left' ? '0' : 'auto',
    marginRight: just === 'right' ? '0' : 'auto',
  };
};

export const buildBlockInlineStyles = (
  block: EditorBlock,
  globalStyles?: CustomPageStyles | null,
  parentLayout?: EditorBlock['layout']
): React.CSSProperties => {
  const globalBlockDefaults = globalStyles?.blocksDefaultStyles?.[block.type];
  const s: EditorBlockStyles = mergeEditorBlockStyles(globalBlockDefaults, block.styles);
  const layout = block.layout;
  const style: React.CSSProperties = {
    ...buildChildConstrainedStyle(parentLayout, block, globalStyles),
  };

  // Typography
  if (s.typography) {
    if (s.typography.fontFamily) style.fontFamily = s.typography.fontFamily;
    if (s.typography.fontSize) style.fontSize = s.typography.fontSize;
    if (s.typography.fontWeight) style.fontWeight = s.typography.fontWeight as any;
    if (s.typography.fontStyle) style.fontStyle = s.typography.fontStyle;
    if (s.typography.textDecoration) style.textDecoration = s.typography.textDecoration;
    if (s.typography.textTransform) style.textTransform = s.typography.textTransform;
    if (s.typography.writingMode) style.writingMode = s.typography.writingMode;
    if (s.typography.lineHeight) style.lineHeight = s.typography.lineHeight;
    if (s.typography.letterSpacing) style.letterSpacing = s.typography.letterSpacing;
    if (s.typography.lineIndent) style.textIndent = s.typography.lineIndent;
    if (s.typography.textShadow) style.textShadow = s.typography.textShadow;
    if (s.typography.textColumns && s.typography.textColumns > 1) {
      style.columnCount = s.typography.textColumns;
      style.columnGap = '2rem';
    }
    if (s.typography.fitText) (style as any).textWrap = 'balance';
    if (s.typography.textAlign) style.textAlign = s.typography.textAlign;
  }

  // Colors & Gradients
  if (s.color) {
    if (s.color.text) style.color = s.color.text;
    if (s.color.background) style.backgroundColor = s.color.background;
    if (s.color.gradient) style.backgroundImage = s.color.gradient;
    if (s.color.link) (style as any)['--cpe-blk-link'] = s.color.link;
    if (s.color.linkHover) (style as any)['--cpe-blk-link-hover'] = s.color.linkHover;
    if (s.color.headingText) (style as any)['--cpe-blk-heading-text'] = s.color.headingText;
    if (s.color.headingBackground) (style as any)['--cpe-blk-heading-bg'] = s.color.headingBackground;
    if (s.color.buttonText) (style as any)['--cpe-blk-btn-text'] = s.color.buttonText;
    if (s.color.buttonBackground) (style as any)['--cpe-blk-btn-bg'] = s.color.buttonBackground;
  }

  // Background Image (never overrides gradient if absent)
  if (s.backgroundImage?.url) {
    const safeBg = sanitizeSafeUrl(s.backgroundImage.url);
    if (safeBg && safeBg !== '#') {
      style.backgroundImage = s.color?.gradient
        ? `${s.color.gradient}, url("${safeBg}")`
        : `url("${safeBg}")`;
      style.backgroundSize =
        s.backgroundImage.size === 'auto' && s.backgroundImage.tileWidth
          ? `${s.backgroundImage.tileWidth} auto`
          : s.backgroundImage.size || 'cover';
      style.backgroundPosition = s.backgroundImage.focalPoint
        ? `${s.backgroundImage.focalPoint.x}% ${s.backgroundImage.focalPoint.y}%`
        : s.backgroundImage.position || 'center center';
      style.backgroundRepeat = s.backgroundImage.repeat || 'no-repeat';
      style.backgroundAttachment = s.backgroundImage.attachment || 'scroll';
    }
  }

  // Dimensions & Box Model
  if (s.dimensions) {
    const p = s.dimensions.padding;
    if (p) {
      if (p.top) style.paddingTop = p.top;
      if (p.right) style.paddingRight = p.right;
      if (p.bottom) style.paddingBottom = p.bottom;
      if (p.left) style.paddingLeft = p.left;
    }
    const m = s.dimensions.margin;
    if (m) {
      if (m.top) style.marginTop = m.top;
      if (m.right) style.marginRight = m.right;
      if (m.bottom) style.marginBottom = m.bottom;
      if (m.left) style.marginLeft = m.left;
    }
    if (s.dimensions.width) style.width = s.dimensions.width;
    if (s.dimensions.minWidth) style.minWidth = s.dimensions.minWidth;
    if (s.dimensions.minHeight) style.minHeight = s.dimensions.minHeight;
    if (s.dimensions.blockGap) style.gap = s.dimensions.blockGap;
  }

  if (s.position?.mode === 'floating') {
    style.position = 'absolute';
    style.left = s.position.posXPercent !== undefined ? `${s.position.posXPercent}%` : `${s.position.posX ?? 40}px`;
    style.top = `${s.position.posY ?? 40}px`;
    style.zIndex = s.position.zIndex ?? 25;
  }

  // Borders & Shadows
  if (s.border) {
    if (s.border.radii) {
      const r = s.border.radii;
      if (r.topLeft) style.borderTopLeftRadius = r.topLeft;
      if (r.topRight) style.borderTopRightRadius = r.topRight;
      if (r.bottomRight) style.borderBottomRightRadius = r.bottomRight;
      if (r.bottomLeft) style.borderBottomLeftRadius = r.bottomLeft;
    } else if (s.border.radius) {
      style.borderRadius = s.border.radius;
    }

    const borderStyle = s.border.style || 'solid';
    if (borderStyle !== 'none') {
      if (s.border.widths) {
        const w = s.border.widths;
        if (w.top) style.borderTopWidth = w.top;
        if (w.right) style.borderRightWidth = w.right;
        if (w.bottom) style.borderBottomWidth = w.bottom;
        if (w.left) style.borderLeftWidth = w.left;
        style.borderStyle = borderStyle;
        style.borderColor = s.border.color || '#cbd5e1';
      } else if (s.border.width) {
        style.borderWidth = s.border.width;
        style.borderStyle = borderStyle;
        style.borderColor = s.border.color || '#cbd5e1';
      }
    }
    if (s.border.shadow === 'custom' && s.border.customShadow) {
      style.boxShadow = s.border.customShadow.replace(/[;{}<>]/g, '').trim();
    } else if (s.border.shadow && SHADOW_MAP[s.border.shadow]) {
      style.boxShadow = SHADOW_MAP[s.border.shadow];
    }
  }

  // Position offsets when sticky on any breakpoint (root-level blocks only)
  const pos = s.position;
  if (
    supportsStickyPosition(block.type) &&
    !parentLayout &&
    pos &&
    (pos.type === 'sticky' || pos.tablet === 'sticky' || pos.mobile === 'sticky')
  ) {
    style.top = pos.top || '0px';
    style.zIndex = pos.zIndex ?? 20;
  }

  // Layout Rules (Flex / Grid / Constrained / Flow)
  if (layout) {
    if (layout.type === 'flex') {
      style.display = 'flex';
      style.flexDirection = layout.direction || 'row';
      style.justifyContent = layout.justifyContent || 'flex-start';
      style.alignItems = layout.alignItems || 'stretch';
      style.flexWrap = layout.flexWrap || 'wrap';
      if (!style.gap) style.gap = globalStyles?.layout?.blockGap || '16px';
    } else if (layout.type === 'grid') {
      style.display = 'grid';
      const resolvedGap = (style.gap as string) || globalStyles?.layout?.blockGap || '20px';
      if (!style.gap) style.gap = resolvedGap;
      style.gridTemplateColumns = buildGridTemplateColumns({
        gridMode: layout.gridMode,
        columns: layout.columns,
        maxColumns: layout.maxColumns,
        minColumnWidth: layout.minColumnWidth,
        fillAvailableSpace: layout.fillAvailableSpace,
        gap: resolvedGap,
      });
    } else if (layout.type === 'constrained') {
      // Parent constrained container keeps full outer background width; inner child blocks constrain cleanly
      style.width = style.width || '100%';
      if (layout.wideSize) {
        (style as any)['--cpe-block-wide-size'] = layout.wideSize;
      }
      style.display = 'flex';
      style.flexDirection = 'column';
      if (!style.gap) style.gap = s.dimensions?.blockGap || '16px';
    } else {
      // 'flow': fill parent width cleanly
      style.display = 'flex';
      style.flexDirection = 'column';
      if (!style.gap) style.gap = s.dimensions?.blockGap || '12px';
    }
  }

  // Row child width modes (Fit / Grow / Max width / Fixed)
  if (block.childWidth?.mode && parentLayout?.type === 'flex' && parentLayout.direction !== 'column') {
    const mode = block.childWidth.mode;
    const value = block.childWidth.value || '240px';
    if (mode === 'fit') {
      style.flex = '0 0 auto';
    } else if (mode === 'grow') {
      style.flex = '1 1 0%';
    } else if (mode === 'max') {
      style.flex = '1 1 auto';
      style.maxWidth = value;
    } else if (mode === 'fixed') {
      style.flex = '0 0 auto';
      style.width = value;
    }
  }

  return style;
};

export const isHiddenForDevice = (block: EditorBlock, device: ViewportDevice): boolean => {
  const s = block.styles;
  if (!s) return false;
  if (device === 'desktop' && s.hideOnDesktop) return true;
  if (device === 'tablet' && s.hideOnTablet) return true;
  if (device === 'mobile' && s.hideOnMobile) return true;
  return false;
};

export const getResponsiveVisibilityClasses = (block: EditorBlock): string => {
  const s = block.styles || {};
  const classes: string[] = [];
  if (s.hideOnMobile) classes.push('hidden cpe-sm:block');
  if (s.hideOnTablet) classes.push('cpe-md:hidden cpe-lg:block');
  if (s.hideOnDesktop) classes.push('cpe-lg:hidden');
  return classes.join(' ');
};
