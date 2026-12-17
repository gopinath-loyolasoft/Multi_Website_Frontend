import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  FileImage,
  Link2,
  SlidersHorizontal,
  Sparkles,
  Unlink,
} from 'lucide-react';
import {
  CustomPageStyles,
  EditorBlock,
  EditorBlockStyles,
  EditorBlockType,
} from '../../../types/customPageEditor.types';
import { FileUploadInput } from '../../../../UI_Componentes/ui/Form/FileUploadInput';
import { DEFAULT_FONT_SIZE_PRESETS, PADDING_PRESETS } from '../../../constants/stylePresets';
import { getBlockStyleVariations, getBlockSupports } from '../../../constants/blockCatalog';
import { computeContrastRatio } from '../../../utils/safeHtml';
import { DUOTONE_PRESETS } from '../../blocks/blockStyleMapper';
import { MediaLibraryModal } from '../MediaLibraryModal';
import { ColorPopoverRow } from './ColorPopoverControl';
import { StylesToolsSection, ToolsMenuControlOption } from './StylesToolsSection';
import { UnitLengthInput } from './UnitLengthInput';

interface BlockStylesInspectorProps {
  selectedBlock: EditorBlock;
  globalStyles?: CustomPageStyles | null;
  onUpdateBlockStyles: (id: string, partial: Partial<EditorBlockStyles>) => void;
  onApplyBlockStylesGlobally?: (blockType: EditorBlockType, styles: EditorBlockStyles) => Promise<void> | void;
}

const APPEARANCE_PRESETS = [
  { label: 'Default', weight: '', style: undefined },
  { label: 'Thin', weight: '100', style: 'normal' as const },
  { label: 'Thin Italic', weight: '100', style: 'italic' as const },
  { label: 'Extra Light', weight: '200', style: 'normal' as const },
  { label: 'Light', weight: '300', style: 'normal' as const },
  { label: 'Regular', weight: '400', style: 'normal' as const },
  { label: 'Italic', weight: '400', style: 'italic' as const },
  { label: 'Medium', weight: '500', style: 'normal' as const },
  { label: 'Medium Italic', weight: '500', style: 'italic' as const },
  { label: 'Semi Bold', weight: '600', style: 'normal' as const },
  { label: 'Semi Bold Italic', weight: '600', style: 'italic' as const },
  { label: 'Bold', weight: '700', style: 'normal' as const },
  { label: 'Bold Italic', weight: '700', style: 'italic' as const },
  { label: 'Extra Bold', weight: '800', style: 'normal' as const },
  { label: 'Black', weight: '900', style: 'normal' as const },
];

export const BlockStylesInspector: React.FC<BlockStylesInspectorProps> = ({
  selectedBlock,
  globalStyles,
  onUpdateBlockStyles,
  onApplyBlockStylesGlobally,
}) => {
  const s = selectedBlock.styles || {};
  const t = s.typography || {};
  const d = s.dimensions || {};
  const b = s.border || {};

  const supports = useMemo(() => getBlockSupports(selectedBlock.type), [selectedBlock.type]);
  const styleVariations = useMemo(
    () => getBlockStyleVariations(selectedBlock.type),
    [selectedBlock.type]
  );

  const [bgMediaModalOpen, setBgMediaModalOpen] = useState(false);
  const [bgImageExpanded, setBgImageExpanded] = useState(Boolean(s.backgroundImage?.url));

  // Typography optional controls driven by block.json __experimentalDefaultControls
  const typoDefaults = supports.typographyFlags?.defaultControls || {};
  const [showFontFamily, setShowFontFamily] = useState(
    Boolean(t.fontFamily || typoDefaults.fontFamily)
  );
  const [showAppearance, setShowAppearance] = useState(
    Boolean(t.fontWeight || t.fontStyle || typoDefaults.fontAppearance)
  );
  const [showLineHeight, setShowLineHeight] = useState(
    Boolean(t.lineHeight || typoDefaults.lineHeight)
  );
  const [showLetterSpacing, setShowLetterSpacing] = useState(
    Boolean(t.letterSpacing || typoDefaults.letterSpacing)
  );
  const [showDecoration, setShowDecoration] = useState(
    Boolean((t.textDecoration && t.textDecoration !== 'none') || typoDefaults.textDecoration)
  );
  const [showOrientation, setShowOrientation] = useState(
    Boolean((t.writingMode && t.writingMode !== 'horizontal-tb') || typoDefaults.writingMode)
  );
  const [showLetterCase, setShowLetterCase] = useState(
    Boolean((t.textTransform && t.textTransform !== 'none') || typoDefaults.textTransform)
  );
  const [showTextAlign, setShowTextAlign] = useState(
    Boolean(t.textAlign || typoDefaults.textAlign)
  );
  const [showExtraTextOpts, setShowExtraTextOpts] = useState(
    Boolean(t.dropCap || t.lineIndent || t.fitText || t.textShadow || (t.textColumns && t.textColumns > 1))
  );
  const [customFontSizeMode, setCustomFontSizeMode] = useState(
    Boolean(t.fontSize && !DEFAULT_FONT_SIZE_PRESETS.some((p) => p.size === t.fontSize))
  );

  // Background controls visibility (Image / Color / Gradient)
  const bgDefaults = supports.background?.defaultControls || {};
  const colorDefaults = supports.color?.defaultControls || {};
  const [showBgImageRow, setShowBgImageRow] = useState(
    Boolean(supports.background.backgroundImage && (s.backgroundImage?.url || bgDefaults.backgroundImage))
  );
  const [showBgColorRow, setShowBgColorRow] = useState(Boolean(supports.color.background));
  const [showBgGradientRow, setShowBgGradientRow] = useState(Boolean(supports.color.gradients));
  const [showBgAdvanced, setShowBgAdvanced] = useState(Boolean(s.backgroundImage?.url));

  // Dimensions & Spacing driven by block.json supports & __experimentalDefaultControls
  const spacingDefaults = supports.spacing?.defaultControls || {};
  const dimDefaults = supports.dimensionFlags?.defaultControls || {};
  const [paddingAxisMode, setPaddingAxisMode] = useState<'axis' | 'unlinked'>('axis');
  const [marginAxisMode, setMarginAxisMode] = useState<'axis' | 'unlinked'>('axis');
  const hasPaddingVal = Boolean(
    d.padding?.top || d.padding?.right || d.padding?.bottom || d.padding?.left
  );
  const hasMarginVal = Boolean(
    d.margin?.top || d.margin?.right || d.margin?.bottom || d.margin?.left
  );
  const [showPadding, setShowPadding] = useState(Boolean(supports.spacing?.padding));
  const [showMargin, setShowMargin] = useState(
    Boolean(supports.spacing?.margin && (hasMarginVal || spacingDefaults.margin || !supports.spacing?.padding))
  );
  const [showWidth, setShowWidth] = useState(Boolean(d.width || dimDefaults.width));
  const [showMinWidth, setShowMinWidth] = useState(Boolean(d.minWidth || dimDefaults.minWidth));
  const [showMinHeight, setShowMinHeight] = useState(Boolean(d.minHeight || dimDefaults.minHeight));
  const [showBlockGap, setShowBlockGap] = useState(Boolean(d.blockGap || spacingDefaults.blockGap));

  // Border & Shadow optional controls
  const borderDefaults = supports.border?.defaultControls || {};
  const [unlinkedBorderWidth, setUnlinkedBorderWidth] = useState(Boolean(b.widths));
  const [unlinkedBorderRadius, setUnlinkedBorderRadius] = useState(Boolean(b.radii));
  const [showShadow, setShowShadow] = useState(Boolean(b.shadow && b.shadow !== 'none'));

  const effectiveFg = s.color?.text || globalStyles?.palette?.text || '#0f172a';
  const effectiveBg = s.color?.background || globalStyles?.palette?.background || '#ffffff';
  const contrast =
    supports.color.enableContrastChecker && (s.color?.text || s.color?.background)
      ? computeContrastRatio(effectiveFg, effectiveBg)
      : null;

  const fontSizePresets = useMemo(
    () =>
      globalStyles?.typography?.fontSizePresets?.length
        ? globalStyles.typography.fontSizePresets
        : DEFAULT_FONT_SIZE_PRESETS,
    [globalStyles?.typography?.fontSizePresets]
  );

  const customFonts = globalStyles?.typography?.customFonts || [];

  const updatePaddingSide = (side: 'top' | 'right' | 'bottom' | 'left', value?: string) => {
    onUpdateBlockStyles(selectedBlock.id, {
      dimensions: { ...d, padding: { ...d.padding, [side]: value } },
    });
  };

  const updateMarginSide = (side: 'top' | 'right' | 'bottom' | 'left', value?: string) => {
    onUpdateBlockStyles(selectedBlock.id, {
      dimensions: { ...d, margin: { ...d.margin, [side]: value } },
    });
  };

  const updateAxisSpacing = (
    kind: 'padding' | 'margin',
    axis: 'vertical' | 'horizontal',
    value?: string
  ) => {
    const current = kind === 'padding' ? d.padding : d.margin;
    const nextBox =
      axis === 'vertical'
        ? { ...current, top: value, bottom: value }
        : { ...current, left: value, right: value };
    onUpdateBlockStyles(selectedBlock.id, {
      dimensions: { ...d, [kind]: nextBox },
    });
  };

  const typoMenuOptions: ToolsMenuControlOption[] = [
    ...(supports.typographyFlags?.fontFamily
      ? [
          {
            key: 'fontFamily',
            label: 'Font family',
            visible: showFontFamily,
            hasValue: Boolean(t.fontFamily),
            onToggle: () => setShowFontFamily((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, fontFamily: undefined } }),
          },
        ]
      : []),
    ...(supports.typographyFlags?.fontWeight || supports.typographyFlags?.fontStyle
      ? [
          {
            key: 'appearance',
            label: 'Appearance',
            visible: showAppearance,
            hasValue: Boolean(t.fontWeight || t.fontStyle),
            onToggle: () => setShowAppearance((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, {
                typography: { ...t, fontWeight: undefined, fontStyle: undefined },
              }),
          },
        ]
      : []),
    ...(supports.typographyFlags?.lineHeight
      ? [
          {
            key: 'lineHeight',
            label: 'Line height',
            visible: showLineHeight,
            hasValue: Boolean(t.lineHeight),
            onToggle: () => setShowLineHeight((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, lineHeight: undefined } }),
          },
        ]
      : []),
    ...(supports.typographyFlags?.letterSpacing
      ? [
          {
            key: 'letterSpacing',
            label: 'Letter spacing',
            visible: showLetterSpacing,
            hasValue: Boolean(t.letterSpacing),
            onToggle: () => setShowLetterSpacing((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, letterSpacing: undefined } }),
          },
        ]
      : []),
    ...(supports.typographyFlags?.textDecoration
      ? [
          {
            key: 'decoration',
            label: 'Decoration',
            visible: showDecoration,
            hasValue: Boolean(t.textDecoration && t.textDecoration !== 'none'),
            onToggle: () => setShowDecoration((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, textDecoration: undefined } }),
          },
        ]
      : []),
    ...(supports.typographyFlags?.writingMode
      ? [
          {
            key: 'orientation',
            label: 'Orientation',
            visible: showOrientation,
            hasValue: Boolean(t.writingMode && t.writingMode !== 'horizontal-tb'),
            onToggle: () => setShowOrientation((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, writingMode: undefined } }),
          },
        ]
      : []),
    ...(supports.typographyFlags?.textTransform
      ? [
          {
            key: 'letterCase',
            label: 'Letter case',
            visible: showLetterCase,
            hasValue: Boolean(t.textTransform && t.textTransform !== 'none'),
            onToggle: () => setShowLetterCase((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, textTransform: undefined } }),
          },
        ]
      : []),
    ...(supports.typographyFlags?.textAlign
      ? [
          {
            key: 'textAlign',
            label: 'Text alignment',
            visible: showTextAlign,
            hasValue: Boolean(t.textAlign),
            onToggle: () => setShowTextAlign((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, textAlign: undefined } }),
          },
        ]
      : []),
    {
      key: 'extraText',
      label: selectedBlock.type === 'PARAGRAPH' ? 'Drop cap & text options' : 'Text options',
      visible: showExtraTextOpts,
      hasValue: Boolean(t.dropCap || t.lineIndent || t.fitText || t.textShadow || (t.textColumns && t.textColumns > 1)),
      onToggle: () => setShowExtraTextOpts((v) => !v),
      onReset: () =>
        onUpdateBlockStyles(selectedBlock.id, {
          typography: {
            ...t,
            dropCap: undefined,
            lineIndent: undefined,
            fitText: undefined,
            textShadow: undefined,
            textColumns: undefined,
          },
        }),
    },
  ];

  const dimMenuOptions: ToolsMenuControlOption[] = [
    ...(supports.spacing?.padding
      ? [
          {
            key: 'padding',
            label: 'Padding',
            visible: showPadding,
            hasValue: hasPaddingVal,
            onToggle: () => setShowPadding((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, padding: undefined } }),
          },
        ]
      : []),
    ...(supports.spacing?.margin
      ? [
          {
            key: 'margin',
            label: 'Margin',
            visible: showMargin,
            hasValue: hasMarginVal,
            onToggle: () => setShowMargin((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, margin: undefined } }),
          },
        ]
      : []),
    ...(supports.spacing?.blockGap
      ? [
          {
            key: 'blockGap',
            label: 'Block spacing',
            visible: showBlockGap,
            hasValue: Boolean(d.blockGap),
            onToggle: () => setShowBlockGap((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, blockGap: undefined } }),
          },
        ]
      : []),
    ...(supports.dimensionFlags?.width
      ? [
          {
            key: 'width',
            label: 'Width',
            visible: showWidth,
            hasValue: Boolean(d.width),
            onToggle: () => setShowWidth((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, width: undefined } }),
          },
        ]
      : []),
    ...(supports.dimensionFlags?.minHeight
      ? [
          {
            key: 'minHeight',
            label: 'Min. height',
            visible: showMinHeight,
            hasValue: Boolean(d.minHeight),
            onToggle: () => setShowMinHeight((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, minHeight: undefined } }),
          },
        ]
      : []),
    ...(supports.dimensionFlags?.minWidth
      ? [
          {
            key: 'minWidth',
            label: 'Min. width',
            visible: showMinWidth,
            hasValue: Boolean(d.minWidth),
            onToggle: () => setShowMinWidth((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, minWidth: undefined } }),
          },
        ]
      : []),
  ];

  const bgMenuOptions: ToolsMenuControlOption[] = [
    ...(supports.background.backgroundImage
      ? [
          {
            key: 'bgImage',
            label: 'Image',
            visible: showBgImageRow,
            hasValue: Boolean(s.backgroundImage?.url),
            onToggle: () => setShowBgImageRow((v) => !v),
            onReset: () => onUpdateBlockStyles(selectedBlock.id, { backgroundImage: undefined }),
          },
        ]
      : []),
    ...(supports.color.background
      ? [
          {
            key: 'bgColor',
            label: 'Color',
            visible: showBgColorRow,
            hasValue: Boolean(s.color?.background),
            onToggle: () => setShowBgColorRow((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { color: { ...s.color, background: undefined } }),
          },
        ]
      : []),
    ...(supports.color.gradients
      ? [
          {
            key: 'bgGradient',
            label: 'Gradient',
            visible: showBgGradientRow,
            hasValue: Boolean(s.color?.gradient),
            onToggle: () => setShowBgGradientRow((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, { color: { ...s.color, gradient: undefined } }),
          },
        ]
      : []),
    ...(s.backgroundImage?.url
      ? [
          {
            key: 'bgOpts',
            label: 'Image display options',
            visible: showBgAdvanced,
            hasValue: Boolean(
              s.backgroundImage.attachment === 'fixed' ||
                s.backgroundImage.size ||
                s.backgroundImage.tileWidth
            ),
            onToggle: () => setShowBgAdvanced((v) => !v),
            onReset: () =>
              onUpdateBlockStyles(selectedBlock.id, {
                backgroundImage: { url: s.backgroundImage?.url },
              }),
          },
        ]
      : []),
  ];

  const currentAppearanceIndex = Math.max(
    0,
    APPEARANCE_PRESETS.findIndex(
      (ap) =>
        ap.weight === (t.fontWeight || '') &&
        (ap.style || 'normal') === (t.fontStyle || 'normal')
    )
  );

  const parsePxForSlider = (raw?: string, fallback = 0): number => {
    if (!raw) return fallback;
    const num = Number.parseFloat(raw);
    return Number.isFinite(num) ? num : fallback;
  };

  const hasBackgroundSupport = Boolean(
    supports.background.backgroundImage || supports.color.background || supports.color.gradients
  );
  const hasAnyBgValue = Boolean(s.backgroundImage?.url || s.color?.background || s.color?.gradient);
  const bgDefaultOpen = Boolean(
    colorDefaults.background || bgDefaults.backgroundImage || bgDefaults.gradient || hasAnyBgValue
  );

  const hasAnyDimValue = Boolean(
    hasPaddingVal || hasMarginVal || d.blockGap || d.width || d.minWidth || d.minHeight
  );
  const dimDefaultOpen = Boolean(
    spacingDefaults.padding ||
      spacingDefaults.margin ||
      spacingDefaults.blockGap ||
      dimDefaults.width ||
      dimDefaults.minHeight ||
      dimDefaults.minWidth ||
      hasAnyDimValue
  );

  const hasAnyBorderOrShadowSupport = Boolean(
    supports.border.width ||
      supports.border.color ||
      supports.border.style ||
      supports.border.radius ||
      supports.shadow
  );
  const hasAnyBorderValue = Boolean(
    b.width || b.widths || b.radius || b.radii || (b.shadow && b.shadow !== 'none')
  );
  const borderDefaultOpen = Boolean(
    borderDefaults.width ||
      borderDefaults.color ||
      borderDefaults.radius ||
      borderDefaults.style ||
      hasAnyBorderValue
  );

  const hasElementsSupport = Boolean(
    supports.color.link || supports.color.heading || supports.color.button
  );
  const hasAnyElementValue = Boolean(
    s.color?.link ||
      s.color?.linkHover ||
      s.color?.headingText ||
      s.color?.headingBackground ||
      s.color?.buttonText ||
      s.color?.buttonBackground
  );

  const filtersSection = supports.filters ? (
    <StylesToolsSection
      title="Filter"
      defaultOpen={Boolean(s.duotonePreset || s.duotoneColors)}
      hasActiveValues={Boolean(s.duotonePreset || s.duotoneColors)}
      onResetAll={() =>
        onUpdateBlockStyles(selectedBlock.id, { duotonePreset: undefined, duotoneColors: undefined })
      }
    >
      <div className="grid grid-cols-3 gap-1">
        {DUOTONE_PRESETS.map((duo) => (
          <button
            key={duo.id || 'none'}
            type="button"
            onClick={() =>
              onUpdateBlockStyles(selectedBlock.id, {
                duotonePreset: duo.id || undefined,
                duotoneColors: undefined,
              })
            }
            className={`px-1.5 py-1 rounded border text-[10px] font-semibold flex items-center gap-1 transition ${
              !s.duotoneColors && (s.duotonePreset || '') === duo.id
                ? 'border-[#3858e9] bg-[#edf2fe] text-[#3858e9]'
                : 'border-slate-200 hover:bg-slate-50 text-slate-700'
            }`}
          >
            <span
              className="w-3 h-3 rounded-full shrink-0 border border-black/10"
              style={{ background: `linear-gradient(135deg, ${duo.swatch[0]} 50%, ${duo.swatch[1]} 50%)` }}
            />
            <span className="truncate">{duo.label}</span>
          </button>
        ))}
      </div>

      <div className="p-2 rounded bg-slate-50 border border-slate-200 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-600">
          <span>Custom Duotone</span>
          {s.duotoneColors && (
            <button
              type="button"
              onClick={() => onUpdateBlockStyles(selectedBlock.id, { duotoneColors: undefined })}
              className="text-red-600 hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-1.5 text-[10px] text-slate-600">
            <input
              type="color"
              value={s.duotoneColors?.shadow || '#0f172a'}
              onChange={(e) =>
                onUpdateBlockStyles(selectedBlock.id, {
                  duotonePreset: undefined,
                  duotoneColors: {
                    shadow: e.target.value,
                    highlight: s.duotoneColors?.highlight || '#93c5fd',
                  },
                })
              }
              className="w-6 h-6 rounded border border-slate-200"
            />
            <span>Shadows</span>
          </label>
          <label className="flex items-center gap-1.5 text-[10px] text-slate-600">
            <input
              type="color"
              value={s.duotoneColors?.highlight || '#93c5fd'}
              onChange={(e) =>
                onUpdateBlockStyles(selectedBlock.id, {
                  duotonePreset: undefined,
                  duotoneColors: {
                    shadow: s.duotoneColors?.shadow || '#0f172a',
                    highlight: e.target.value,
                  },
                })
              }
              className="w-6 h-6 rounded border border-slate-200"
            />
            <span>Highlights</span>
          </label>
        </div>
      </div>
    </StylesToolsSection>
  ) : null;

  return (
    <div className="space-y-0.5">
      {/* ── 1. Block Style Variations (Default | Display, Fill | Outline, etc.) ─ */}
      {styleVariations.length > 0 && (
        <StylesToolsSection
          title="Styles"
          defaultOpen
          hasActiveValues={Boolean(s.styleVariation)}
          onResetAll={() => onUpdateBlockStyles(selectedBlock.id, { styleVariation: undefined })}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {styleVariations.map((sv) => {
              const activeName =
                s.styleVariation ||
                styleVariations.find((v) => v.isDefault)?.name ||
                styleVariations[0].name;
              const isActive = activeName === sv.name;
              return (
                <button
                  key={sv.name}
                  type="button"
                  onClick={() =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      styleVariation: sv.isDefault ? undefined : sv.name,
                    })
                  }
                  className={`py-2 px-3 rounded-[2px] border text-xs font-medium transition ${
                    isActive
                      ? 'border-[#1e1e1e] bg-[#1e1e1e] text-white'
                      : 'border-[#e0e0e0] bg-white text-[#1e1e1e] hover:border-[#757575]'
                  }`}
                >
                  {sv.label}
                </button>
              );
            })}
          </div>
        </StylesToolsSection>
      )}

      {/* For Image blocks, WordPress 7.2 places Filter directly after Styles */}
      {selectedBlock.type === 'IMAGE' && filtersSection}

      {/* ── 2. Typography (Text Color + Font Size + Optional ⋮ controls) ────── */}
      {supports.typography && (
        <StylesToolsSection
          title="Typography"
          defaultOpen={Boolean(
            typoDefaults.fontSize ||
              colorDefaults.text ||
              s.color?.text ||
              t.fontSize ||
              t.fontFamily ||
              t.lineHeight
          )}
          hasActiveValues={Boolean(
            s.color?.text ||
              t.fontFamily ||
              t.fontSize ||
              t.fontWeight ||
              t.fontStyle ||
              t.lineHeight ||
              t.letterSpacing ||
              t.textDecoration ||
              t.writingMode ||
              t.textTransform ||
              t.dropCap
          )}
          options={typoMenuOptions}
          onShowAll={() => {
            setShowFontFamily(true);
            setShowAppearance(true);
            setShowLineHeight(true);
            setShowLetterSpacing(true);
            setShowDecoration(true);
            setShowOrientation(true);
            setShowLetterCase(true);
            setShowTextAlign(true);
            setShowExtraTextOpts(true);
          }}
          onResetAll={() => {
            onUpdateBlockStyles(selectedBlock.id, {
              typography: {},
              color: { ...s.color, text: undefined },
            });
            setCustomFontSizeMode(false);
          }}
        >
          {/* WordPress 7.x places Text Color row directly inside Typography */}
          {supports.color.text && (
            <ColorPopoverRow
              label="Color"
              value={s.color?.text}
              palette={globalStyles?.palette}
              onChangeSolid={(val) =>
                onUpdateBlockStyles(selectedBlock.id, { color: { ...s.color, text: val } })
              }
            />
          )}

          {/* Font Size Presets (S / M / L / XL / XXL) + Slider Toggle */}
          {supports.typographyFlags?.fontSize && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#1e1e1e]">
                  Font Size
                </span>
                <button
                  type="button"
                  onClick={() => setCustomFontSizeMode((v) => !v)}
                  title="Set custom size"
                  className={`p-1 rounded transition ${
                    customFontSizeMode
                      ? 'bg-[#edf2fe] text-[#3858e9]'
                      : 'text-[#1e1e1e] hover:bg-[#f0f0f0]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>

              {!customFontSizeMode ? (
                <div className="grid grid-cols-5 border border-[#e0e0e0] rounded-[2px] overflow-hidden bg-white">
                  {fontSizePresets.map((preset) => (
                    <button
                      key={preset.slug}
                      type="button"
                      title={`${preset.label} (${preset.size})`}
                      onClick={() =>
                        onUpdateBlockStyles(selectedBlock.id, {
                          typography: {
                            ...t,
                            fontSize: t.fontSize === preset.size ? undefined : preset.size,
                          },
                        })
                      }
                      className={`py-1.5 text-[11px] font-medium border-r last:border-r-0 border-[#f0f0f0] transition ${
                        t.fontSize === preset.size
                          ? 'bg-white ring-1 ring-inset ring-[#1e1e1e] text-[#1e1e1e] font-semibold'
                          : 'text-[#1e1e1e] hover:bg-[#f0f0f0]'
                      }`}
                    >
                      {preset.shortLabel}
                    </button>
                  ))}
                </div>
              ) : (
                <UnitLengthInput
                  value={t.fontSize}
                  placeholder="16px"
                  onChange={(val) =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      typography: { ...t, fontSize: val },
                    })
                  }
                />
              )}
            </div>
          )}

          {showFontFamily && supports.typographyFlags?.fontFamily && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600">Font Family</label>
              <select
                value={t.fontFamily || ''}
                onChange={(e) =>
                  onUpdateBlockStyles(selectedBlock.id, {
                    typography: { ...t, fontFamily: e.target.value || undefined },
                  })
                }
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
              >
                <option value="">Theme Default</option>
                <option value="Inter, system-ui, sans-serif">Inter / System Sans</option>
                <option value="Georgia, Cambria, serif">Georgia Serif</option>
                <option value="'Merriweather', Georgia, serif">Merriweather Serif</option>
                <option value="'Poppins', system-ui, sans-serif">Poppins Modern</option>
                <option value="Manrope, system-ui, sans-serif">Manrope</option>
                <option value="Archivo, system-ui, sans-serif">Archivo</option>
                <option value="Besley, Georgia, serif">Besley</option>
                <option value="'STIX Two Text', Georgia, serif">STIX Two Text</option>
                <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
                <option value="monospace">Monospace</option>
                {customFonts.map((cf) => (
                  <option key={cf.name} value={`'${cf.name}', sans-serif`}>
                    {cf.name} (Font Library)
                  </option>
                ))}
              </select>
            </div>
          )}

          {(showAppearance || showLineHeight) && (
            <div className="grid grid-cols-2 gap-2">
              {showAppearance && (
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">Appearance</label>
                  <select
                    value={String(currentAppearanceIndex)}
                    onChange={(e) => {
                      const chosen = APPEARANCE_PRESETS[Number(e.target.value)] || APPEARANCE_PRESETS[0];
                      onUpdateBlockStyles(selectedBlock.id, {
                        typography: {
                          ...t,
                          fontWeight: chosen.weight || undefined,
                          fontStyle: chosen.style,
                        },
                      });
                    }}
                    className="w-full px-2 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                  >
                    {APPEARANCE_PRESETS.map((ap, i) => (
                      <option key={ap.label} value={String(i)}>
                        {ap.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {showLineHeight && (
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">Line Height</label>
                  <input
                    type="text"
                    placeholder="1.5"
                    value={t.lineHeight || ''}
                    onChange={(e) =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        typography: { ...t, lineHeight: e.target.value || undefined },
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
                  />
                </div>
              )}
            </div>
          )}

          {showLetterSpacing && (
            <UnitLengthInput
              label="Letter Spacing"
              value={t.letterSpacing}
              placeholder="0.02em"
              allowNegative
              onChange={(val) =>
                onUpdateBlockStyles(selectedBlock.id, {
                  typography: { ...t, letterSpacing: val },
                })
              }
            />
          )}

          {(showDecoration || showOrientation) && (
            <div className="grid grid-cols-2 gap-2">
              {showDecoration && (
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">Decoration</label>
                  <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded bg-slate-100 border border-slate-200">
                    {(
                      [
                        { id: 'none', label: '—' },
                        { id: 'underline', label: 'U' },
                        { id: 'line-through', label: 'S' },
                      ] as const
                    ).map((dec) => (
                      <button
                        key={dec.id}
                        type="button"
                        title={dec.id}
                        onClick={() =>
                          onUpdateBlockStyles(selectedBlock.id, {
                            typography: { ...t, textDecoration: dec.id },
                          })
                        }
                        className={`py-1 rounded text-[11px] font-bold ${
                          (t.textDecoration || 'none') === dec.id
                            ? 'bg-white text-[#3858e9] shadow-xs'
                            : 'text-slate-600'
                        } ${dec.id === 'underline' ? 'underline' : dec.id === 'line-through' ? 'line-through' : ''}`}
                      >
                        {dec.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showOrientation && (
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">Orientation</label>
                  <div className="grid grid-cols-2 gap-0.5 p-0.5 rounded bg-slate-100 border border-slate-200">
                    {(
                      [
                        { id: 'horizontal-tb', label: 'Horiz' },
                        { id: 'vertical-rl', label: 'Vert' },
                      ] as const
                    ).map((ori) => (
                      <button
                        key={ori.id}
                        type="button"
                        onClick={() =>
                          onUpdateBlockStyles(selectedBlock.id, {
                            typography: { ...t, writingMode: ori.id },
                          })
                        }
                        className={`py-1 rounded text-[10px] font-bold ${
                          (t.writingMode || 'horizontal-tb') === ori.id
                            ? 'bg-white text-[#3858e9] shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        {ori.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {showLetterCase && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600">Letter Case</label>
              <div className="grid grid-cols-4 gap-1 p-0.5 rounded bg-slate-100 border border-slate-200">
                {(
                  [
                    { id: 'none', label: '–' },
                    { id: 'uppercase', label: 'AB' },
                    { id: 'lowercase', label: 'ab' },
                    { id: 'capitalize', label: 'Ab' },
                  ] as const
                ).map((tc) => (
                  <button
                    key={tc.id}
                    type="button"
                    title={tc.id}
                    onClick={() =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        typography: { ...t, textTransform: tc.id },
                      })
                    }
                    className={`py-1 rounded text-[11px] font-bold ${
                      (t.textTransform || 'none') === tc.id
                        ? 'bg-white text-[#3858e9] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {tc.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showTextAlign && supports.typographyFlags?.textAlign && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600">Text Align</label>
              <div className="grid grid-cols-4 gap-1 p-0.5 rounded bg-slate-100 border border-slate-200">
                {(['left', 'center', 'right', 'justify'] as const).map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() =>
                      onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, textAlign: al } })
                    }
                    className={`py-1 rounded text-[10px] font-bold capitalize ${
                      (t.textAlign || 'left') === al ? 'bg-white text-[#3858e9] shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {al}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showExtraTextOpts && (
            <div className="space-y-2 pt-2 mt-2 border-t border-slate-100">
              <UnitLengthInput
                label="Line indent"
                value={t.lineIndent}
                placeholder="e.g. 2em"
                onChange={(val) => onUpdateBlockStyles(selectedBlock.id, { typography: { ...t, lineIndent: val } })}
              />
              <div className="grid grid-cols-2 gap-2 items-center">
                <label className="flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(t.fitText)}
                    onChange={(e) =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        typography: { ...t, fitText: e.target.checked || undefined },
                      })
                    }
                  />
                  <span>Fit text</span>
                </label>
                {selectedBlock.type === 'PARAGRAPH' && (
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(t.dropCap)}
                      onChange={(e) =>
                        onUpdateBlockStyles(selectedBlock.id, {
                          typography: { ...t, dropCap: e.target.checked || undefined },
                        })
                      }
                    />
                    <span>Drop cap</span>
                  </label>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600">Text shadow</label>
                <input
                  type="text"
                  value={t.textShadow || ''}
                  placeholder="e.g. 0 2px 4px rgba(0,0,0,0.3)"
                  onChange={(e) =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      typography: { ...t, textShadow: e.target.value || undefined },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 text-[11px]"
                />
              </div>
              {(selectedBlock.type === 'PARAGRAPH' || selectedBlock.type === 'POETRY') && (
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">
                    Text columns ({Number(t.textColumns || 1)})
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    value={Number(t.textColumns || 1)}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      onUpdateBlockStyles(selectedBlock.id, {
                        typography: { ...t, textColumns: n > 1 ? n : undefined },
                      });
                    }}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          )}
        </StylesToolsSection>
      )}

      {/* ── 3. Background (Image + Color + Gradient unified per WP 7.x) ─────── */}
      {hasBackgroundSupport && (
        <StylesToolsSection
          title="Background"
          defaultOpen={bgDefaultOpen}
          hasActiveValues={hasAnyBgValue}
          options={bgMenuOptions}
          onShowAll={() => {
            if (supports.background.backgroundImage) setShowBgImageRow(true);
            if (supports.color.background) setShowBgColorRow(true);
            if (supports.color.gradients) setShowBgGradientRow(true);
            setShowBgAdvanced(true);
          }}
          onResetAll={() =>
            onUpdateBlockStyles(selectedBlock.id, {
              backgroundImage: undefined,
              color: { ...s.color, background: undefined, gradient: undefined },
            })
          }
        >
          <div className="space-y-1.5">
            {showBgImageRow && supports.background.backgroundImage && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition">
                  <button
                    type="button"
                    onClick={() => setBgImageExpanded((v) => !v)}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                  >
                    {s.backgroundImage?.url ? (
                      <img
                        src={s.backgroundImage.url}
                        alt="Bg"
                        className="w-5 h-5 rounded object-cover border border-black/15 shrink-0"
                      />
                    ) : (
                      <span className="w-5 h-5 rounded border border-slate-300 bg-slate-50 flex items-center justify-center shrink-0">
                        <FileImage className="w-3 h-3 text-slate-400" />
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-slate-700 truncate">Image</span>
                  </button>
                  {s.backgroundImage?.url && (
                    <button
                      type="button"
                      onClick={() => onUpdateBlockStyles(selectedBlock.id, { backgroundImage: undefined })}
                      title="Remove background image"
                      className="text-[11px] font-bold text-slate-400 hover:text-red-600 px-1"
                    >
                      –
                    </button>
                  )}
                </div>

                {(bgImageExpanded || s.backgroundImage?.url) && (
                  <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                    <button
                      type="button"
                      onClick={() => setBgMediaModalOpen(true)}
                      className="w-full py-1.5 px-2.5 rounded border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5"
                    >
                      <FileImage className="w-3.5 h-3.5 text-[#3858e9]" />
                      {s.backgroundImage?.url ? 'Replace via Media Library' : 'Choose Background Image'}
                    </button>

                    <FileUploadInput
                      label="Background Image URL"
                      value={s.backgroundImage?.url || ''}
                      accept="image/*"
                      onChange={(url) =>
                        onUpdateBlockStyles(selectedBlock.id, {
                          backgroundImage: { ...s.backgroundImage, url },
                        })
                      }
                    />

                    {s.backgroundImage?.url && (
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span>Focal Point</span>
                            <span>
                              {s.backgroundImage.focalPoint?.x ?? 50}% ×{' '}
                              {s.backgroundImage.focalPoint?.y ?? 50}%
                            </span>
                          </div>
                          <div
                            onClick={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                              const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                              onUpdateBlockStyles(selectedBlock.id, {
                                backgroundImage: { ...s.backgroundImage, focalPoint: { x, y } },
                              });
                            }}
                            style={{
                              backgroundImage: `url("${s.backgroundImage.url}")`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                            className="relative h-20 rounded border border-slate-300 cursor-crosshair overflow-hidden"
                          >
                            <span
                              style={{
                                left: `${s.backgroundImage.focalPoint?.x ?? 50}%`,
                                top: `${s.backgroundImage.focalPoint?.y ?? 50}%`,
                              }}
                              className="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white bg-[#3858e9]/80 shadow"
                            />
                          </div>
                        </div>

                        {(showBgAdvanced || s.backgroundImage.url) && (
                          <>
                            <div className="grid grid-cols-3 gap-1">
                              {(['cover', 'contain', 'auto'] as const).map((sz) => (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() =>
                                    onUpdateBlockStyles(selectedBlock.id, {
                                      backgroundImage: {
                                        ...s.backgroundImage,
                                        size: sz,
                                        repeat:
                                          sz === 'auto' &&
                                          (!s.backgroundImage?.repeat ||
                                            s.backgroundImage.repeat === 'no-repeat')
                                            ? 'repeat'
                                            : s.backgroundImage?.repeat,
                                      },
                                    })
                                  }
                                  className={`py-1 rounded border text-[10px] font-semibold capitalize ${
                                    (s.backgroundImage?.size || 'cover') === sz
                                      ? 'border-[#3858e9] bg-[#edf2fe] text-[#3858e9]'
                                      : 'border-slate-200 bg-white text-slate-600'
                                  }`}
                                >
                                  {sz === 'auto' ? 'Tile' : sz}
                                </button>
                              ))}
                            </div>
                            {s.backgroundImage.size === 'auto' && (
                              <UnitLengthInput
                                label="Tile Image Size"
                                compact
                                value={s.backgroundImage.tileWidth}
                                placeholder="180px"
                                onChange={(val) =>
                                  onUpdateBlockStyles(selectedBlock.id, {
                                    backgroundImage: { ...s.backgroundImage, tileWidth: val },
                                  })
                                }
                              />
                            )}
                            <div className="grid grid-cols-2 gap-1.5">
                              <select
                                value={s.backgroundImage.repeat || 'no-repeat'}
                                onChange={(e) =>
                                  onUpdateBlockStyles(selectedBlock.id, {
                                    backgroundImage: {
                                      ...s.backgroundImage,
                                      repeat: e.target.value as any,
                                    },
                                  })
                                }
                                className="px-2 py-1 rounded border border-slate-200 bg-white text-[10px]"
                              >
                                <option value="no-repeat">No Repeat</option>
                                <option value="repeat">Repeat / Tile</option>
                                <option value="repeat-x">Repeat X</option>
                                <option value="repeat-y">Repeat Y</option>
                              </select>
                              <label className="flex items-center justify-between px-2 py-1 rounded border border-slate-200 bg-white text-[10px] cursor-pointer">
                                <span>Fixed</span>
                                <input
                                  type="checkbox"
                                  checked={s.backgroundImage.attachment === 'fixed'}
                                  onChange={(e) =>
                                    onUpdateBlockStyles(selectedBlock.id, {
                                      backgroundImage: {
                                        ...s.backgroundImage,
                                        attachment: e.target.checked ? 'fixed' : 'scroll',
                                      },
                                    })
                                  }
                                />
                              </label>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {showBgColorRow && supports.color.background && (
              <ColorPopoverRow
                label="Color"
                value={s.color?.background}
                palette={globalStyles?.palette}
                onChangeSolid={(val) =>
                  onUpdateBlockStyles(selectedBlock.id, {
                    color: { ...s.color, background: val },
                  })
                }
              />
            )}

            {showBgGradientRow && supports.color.gradients && (
              <ColorPopoverRow
                label="Gradient"
                gradientValue={s.color?.gradient}
                allowGradient
                defaultTab="gradient"
                palette={globalStyles?.palette}
                onChangeSolid={(val) =>
                  onUpdateBlockStyles(selectedBlock.id, {
                    color: { ...s.color, background: val },
                  })
                }
                onChangeGradient={(grad, gType, gAngle) =>
                  onUpdateBlockStyles(selectedBlock.id, {
                    color: {
                      ...s.color,
                      gradient: grad,
                      gradientType: gType ?? s.color?.gradientType,
                      gradientAngle: gAngle ?? s.color?.gradientAngle,
                    },
                  })
                }
              />
            )}
          </div>

          {contrast !== null && contrast < 4.5 && (
            <div className="p-2 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Low contrast ({contrast}:1). Recommended ≥ 4.5:1.</span>
            </div>
          )}
        </StylesToolsSection>
      )}

      {/* ── 4. Dimensions (+ collapsed unless block defaults open it) ───────── */}
      {supports.dimensions && (
        <StylesToolsSection
          title="Dimensions"
          defaultOpen={dimDefaultOpen}
          hasActiveValues={hasAnyDimValue}
          options={dimMenuOptions}
          onShowAll={() => {
            if (supports.spacing?.padding) setShowPadding(true);
            if (supports.spacing?.margin) setShowMargin(true);
            if (supports.spacing?.blockGap) setShowBlockGap(true);
            if (supports.dimensionFlags?.width) setShowWidth(true);
            if (supports.dimensionFlags?.minWidth) setShowMinWidth(true);
            if (supports.dimensionFlags?.minHeight) setShowMinHeight(true);
          }}
          onResetAll={() => onUpdateBlockStyles(selectedBlock.id, { dimensions: {} })}
        >
          {supports.spacing?.padding && showPadding && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-600">Padding</label>
                <button
                  type="button"
                  onClick={() => setPaddingAxisMode((m) => (m === 'axis' ? 'unlinked' : 'axis'))}
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 inline-flex items-center gap-1 text-[10px]"
                >
                  {paddingAxisMode === 'unlinked' ? (
                    <Unlink className="w-3 h-3 text-[#3858e9]" />
                  ) : (
                    <Link2 className="w-3 h-3" />
                  )}
                  {paddingAxisMode === 'unlinked' ? '4 Sides' : '2-Axis'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {PADDING_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        dimensions: {
                          ...d,
                          padding: { top: p.value, right: p.value, bottom: p.value, left: p.value },
                        },
                      })
                    }
                    className="px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-100 text-[10px] font-semibold"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {paddingAxisMode === 'axis' ? (
                <div className="grid grid-cols-2 gap-2">
                  <UnitLengthInput
                    label="Vertical (T/B)"
                    value={d.padding?.top}
                    placeholder="16px"
                    onChange={(val) => updateAxisSpacing('padding', 'vertical', val)}
                  />
                  <UnitLengthInput
                    label="Horizontal (L/R)"
                    value={d.padding?.left}
                    placeholder="16px"
                    onChange={(val) => updateAxisSpacing('padding', 'horizontal', val)}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                    <UnitLengthInput
                      key={side}
                      label={side.toUpperCase()}
                      compact
                      value={d.padding?.[side]}
                      placeholder="0px"
                      onChange={(val) => updatePaddingSide(side, val)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {supports.spacing?.margin && showMargin && (
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-600">Margin</label>
                <button
                  type="button"
                  onClick={() => setMarginAxisMode((m) => (m === 'axis' ? 'unlinked' : 'axis'))}
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 inline-flex items-center gap-1 text-[10px]"
                >
                  {marginAxisMode === 'unlinked' ? (
                    <Unlink className="w-3 h-3 text-[#3858e9]" />
                  ) : (
                    <Link2 className="w-3 h-3" />
                  )}
                  {marginAxisMode === 'unlinked' ? '4 Sides' : '2-Axis'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {PADDING_PRESETS.map((p) => (
                  <button
                    key={`m-${p.label}`}
                    type="button"
                    onClick={() =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        dimensions: {
                          ...d,
                          margin: { top: p.value, right: p.value, bottom: p.value, left: p.value },
                        },
                      })
                    }
                    className="px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-100 text-[10px] font-semibold"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {marginAxisMode === 'axis' ? (
                <div className="grid grid-cols-2 gap-2">
                  <UnitLengthInput
                    label="Vertical (T/B)"
                    allowNegative
                    value={d.margin?.top}
                    placeholder="0px"
                    onChange={(val) => updateAxisSpacing('margin', 'vertical', val)}
                  />
                  <UnitLengthInput
                    label="Horizontal (L/R)"
                    allowNegative
                    value={d.margin?.left}
                    placeholder="0px"
                    onChange={(val) => updateAxisSpacing('margin', 'horizontal', val)}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                    <UnitLengthInput
                      key={side}
                      label={side.toUpperCase()}
                      compact
                      allowNegative
                      value={d.margin?.[side]}
                      placeholder="0px"
                      onChange={(val) => updateMarginSide(side, val)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {supports.spacing?.blockGap && showBlockGap && (
              <div className="space-y-1">
                <div className="flex flex-wrap gap-1">
                  {PADDING_PRESETS.map((p) => (
                    <button
                      key={`g-${p.label}`}
                      type="button"
                      onClick={() =>
                        onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, blockGap: p.value } })
                      }
                      className="px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-100 text-[10px] font-semibold"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <UnitLengthInput
                label="Block Spacing"
                value={d.blockGap}
                placeholder="16px"
                onChange={(val) =>
                  onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, blockGap: val } })
                }
              />
              </div>
            )}
            {supports.dimensionFlags?.minHeight && showMinHeight && (
              <UnitLengthInput
                label="Min. Height"
                value={d.minHeight}
                placeholder="auto"
                onChange={(val) =>
                  onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, minHeight: val } })
                }
              />
            )}
            {supports.dimensionFlags?.width && showWidth && (
              <UnitLengthInput
                label="Width"
                value={d.width}
                placeholder="auto"
                onChange={(val) =>
                  onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, width: val } })
                }
              />
            )}
            {supports.dimensionFlags?.minWidth && showMinWidth && (
              <UnitLengthInput
                label="Min. Width"
                value={d.minWidth}
                placeholder="auto"
                onChange={(val) =>
                  onUpdateBlockStyles(selectedBlock.id, { dimensions: { ...d, minWidth: val } })
                }
              />
            )}
          </div>
        </StylesToolsSection>
      )}

      {/* ── 5. Borders (+ collapsed unless defaultControls or active value) ─── */}
      {hasAnyBorderOrShadowSupport && (
        <StylesToolsSection
          title="Borders"
          defaultOpen={borderDefaultOpen}
          hasActiveValues={hasAnyBorderValue}
          options={
            supports.shadow
              ? [
                  {
                    key: 'shadow',
                    label: 'Shadow',
                    visible: showShadow,
                    hasValue: Boolean(b.shadow && b.shadow !== 'none'),
                    onToggle: () => setShowShadow((v) => !v),
                    onReset: () =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        border: { ...b, shadow: 'none', customShadow: undefined },
                      }),
                  },
                ]
              : []
          }
          onResetAll={() => onUpdateBlockStyles(selectedBlock.id, { border: {} })}
        >
          {(supports.border.width || supports.border.style || supports.border.color) && (
            <div className="space-y-1.5">
              {supports.border.width && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-600">Border</span>
                    <button
                      type="button"
                      onClick={() => setUnlinkedBorderWidth((v) => !v)}
                      className="p-1 rounded hover:bg-slate-100 text-slate-500 inline-flex items-center gap-1 text-[10px]"
                    >
                      {unlinkedBorderWidth ? (
                        <Unlink className="w-3 h-3 text-[#3858e9]" />
                      ) : (
                        <Link2 className="w-3 h-3" />
                      )}
                      {unlinkedBorderWidth ? '4 Sides' : 'All'}
                    </button>
                  </div>

                  {!unlinkedBorderWidth ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={24}
                          value={parsePxForSlider(b.width, 0)}
                          onChange={(e) => {
                            const pxVal = `${e.target.value}px`;
                            onUpdateBlockStyles(selectedBlock.id, {
                              border: {
                                ...b,
                                widths: undefined,
                                width: e.target.value === '0' ? undefined : pxVal,
                                style:
                                  e.target.value !== '0' && (!b.style || b.style === 'none')
                                    ? 'solid'
                                    : b.style,
                              },
                            });
                          }}
                          className="flex-1 accent-[#3858e9]"
                        />
                        {b.width && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateBlockStyles(selectedBlock.id, { border: { ...b, width: undefined } })
                            }
                            title="Reset border width"
                            className="text-xs font-bold text-slate-400 hover:text-red-600 px-1"
                          >
                            –
                          </button>
                        )}
                      </div>
                      <UnitLengthInput
                        label="Width"
                        compact
                        value={b.width}
                        placeholder="1px"
                        onChange={(val) =>
                          onUpdateBlockStyles(selectedBlock.id, {
                            border: {
                              ...b,
                              widths: undefined,
                              width: val,
                              style: val && (!b.style || b.style === 'none') ? 'solid' : b.style,
                            },
                          })
                        }
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                        <UnitLengthInput
                          key={side}
                          label={side.toUpperCase()}
                          compact
                          value={b.widths?.[side]}
                          placeholder="0px"
                          onChange={(val) =>
                            onUpdateBlockStyles(selectedBlock.id, {
                              border: {
                                ...b,
                                style: !b.style || b.style === 'none' ? 'solid' : b.style,
                                widths: { ...(b.widths || {}), [side]: val },
                              },
                            })
                          }
                        />
                      ))}
                    </div>
                  )}
                </>
              )}

              {supports.border.style && (
                <div className="grid grid-cols-4 gap-1 p-0.5 rounded bg-slate-100 border border-slate-200">
                  {(
                    [
                      { id: 'none', label: 'None' },
                      { id: 'solid', label: '───' },
                      { id: 'dashed', label: '- - -' },
                      { id: 'dotted', label: '• • •' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      title={st.id}
                      onClick={() =>
                        onUpdateBlockStyles(selectedBlock.id, { border: { ...b, style: st.id } })
                      }
                      className={`py-1 rounded text-[10px] font-bold ${
                        (b.style || 'none') === st.id
                          ? 'bg-white text-[#3858e9] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              )}

              {supports.border.color && (
                <ColorPopoverRow
                  label="Border Color"
                  value={b.color}
                  palette={globalStyles?.palette}
                  onChangeSolid={(val) =>
                    onUpdateBlockStyles(selectedBlock.id, { border: { ...b, color: val } })
                  }
                />
              )}
            </div>
          )}

          {supports.border.radius && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-600">Radius</span>
                <button
                  type="button"
                  onClick={() => setUnlinkedBorderRadius((v) => !v)}
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 inline-flex items-center gap-1 text-[10px]"
                >
                  {unlinkedBorderRadius ? (
                    <Unlink className="w-3 h-3 text-[#3858e9]" />
                  ) : (
                    <Link2 className="w-3 h-3" />
                  )}
                  {unlinkedBorderRadius ? 'Corners' : 'All'}
                </button>
              </div>

              {!unlinkedBorderRadius ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={64}
                      value={parsePxForSlider(b.radius, 0)}
                      onChange={(e) =>
                        onUpdateBlockStyles(selectedBlock.id, {
                          border: {
                            ...b,
                            radii: undefined,
                            radius: e.target.value === '0' ? undefined : `${e.target.value}px`,
                          },
                        })
                      }
                      className="flex-1 accent-[#3858e9]"
                    />
                    {b.radius && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBlockStyles(selectedBlock.id, { border: { ...b, radius: undefined } })
                        }
                        title="Reset corner radius"
                        className="text-xs font-bold text-slate-400 hover:text-red-600 px-1"
                      >
                        –
                      </button>
                    )}
                  </div>
                  <UnitLengthInput
                    compact
                    value={b.radius}
                    placeholder="8px"
                    onChange={(val) =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        border: { ...b, radii: undefined, radius: val },
                      })
                    }
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { key: 'topLeft', label: 'Top Left' },
                      { key: 'topRight', label: 'Top Right' },
                      { key: 'bottomRight', label: 'Bottom Right' },
                      { key: 'bottomLeft', label: 'Bottom Left' },
                    ] as const
                  ).map((corner) => (
                    <UnitLengthInput
                      key={corner.key}
                      label={corner.label}
                      compact
                      value={b.radii?.[corner.key]}
                      placeholder="0px"
                      onChange={(val) =>
                        onUpdateBlockStyles(selectedBlock.id, {
                          border: { ...b, radii: { ...(b.radii || {}), [corner.key]: val } },
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {supports.shadow && showShadow && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-600">Drop Shadow</label>
                {b.shadow && b.shadow !== 'none' && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateBlockStyles(selectedBlock.id, {
                        border: { ...b, shadow: 'none', customShadow: undefined },
                      })
                    }
                    title="Reset shadow"
                    className="text-[11px] font-bold text-slate-400 hover:text-red-600 px-1"
                  >
                    Reset
                  </button>
                )}
              </div>
              <select
                value={b.shadow || 'none'}
                onChange={(e) =>
                  onUpdateBlockStyles(selectedBlock.id, { border: { ...b, shadow: e.target.value as any } })
                }
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white text-[11px]"
              >
                <option value="none">None</option>
                <option value="natural">Natural (WordPress)</option>
                <option value="deep">Deep (WordPress)</option>
                <option value="sharp">Sharp (WordPress)</option>
                <option value="outlined">Outlined (WordPress)</option>
                <option value="crisp">Crisp (WordPress)</option>
                <option value="soft">Soft</option>
                <option value="sm">Subtle Small</option>
                <option value="md">Medium Elevation</option>
                <option value="lg">Large Elevation</option>
                <option value="xl">Extra Large</option>
                <option value="custom">Custom CSS Shadow</option>
              </select>
              {b.shadow === 'custom' && (
                <input
                  type="text"
                  placeholder="e.g. 0 10px 25px rgba(29, 78, 216, 0.25)"
                  value={b.customShadow || ''}
                  onChange={(e) =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      border: { ...b, customShadow: e.target.value },
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-slate-200 font-mono text-[10px]"
                />
              )}
            </div>
          )}
        </StylesToolsSection>
      )}

      {/* ── 6. Elements (+ collapsed by default, per WP 7.x screenshot) ─────── */}
      {hasElementsSupport && (
        <StylesToolsSection
          title="Elements"
          defaultOpen={hasAnyElementValue}
          hasActiveValues={hasAnyElementValue}
          onResetAll={() =>
            onUpdateBlockStyles(selectedBlock.id, {
              color: {
                ...s.color,
                link: undefined,
                linkHover: undefined,
                headingText: undefined,
                headingBackground: undefined,
                buttonText: undefined,
                buttonBackground: undefined,
              },
            })
          }
        >
          <div className="space-y-1.5">
            {supports.color.link && (
              <>
                <ColorPopoverRow
                  label="Link"
                  value={s.color?.link}
                  palette={globalStyles?.palette}
                  onChangeSolid={(val) =>
                    onUpdateBlockStyles(selectedBlock.id, { color: { ...s.color, link: val } })
                  }
                />
                {s.color?.link && (
                  <ColorPopoverRow
                    label="Link Hover"
                    value={s.color?.linkHover}
                    palette={globalStyles?.palette}
                    onChangeSolid={(val) =>
                      onUpdateBlockStyles(selectedBlock.id, { color: { ...s.color, linkHover: val } })
                    }
                  />
                )}
              </>
            )}

            {supports.color.heading && (
              <>
                <ColorPopoverRow
                  label="Heading Text"
                  value={s.color?.headingText}
                  palette={globalStyles?.palette}
                  onChangeSolid={(val) =>
                    onUpdateBlockStyles(selectedBlock.id, { color: { ...s.color, headingText: val } })
                  }
                />
                <ColorPopoverRow
                  label="Heading Background"
                  value={s.color?.headingBackground}
                  palette={globalStyles?.palette}
                  onChangeSolid={(val) =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      color: { ...s.color, headingBackground: val },
                    })
                  }
                />
              </>
            )}

            {supports.color.button && (
              <>
                <ColorPopoverRow
                  label="Button Text"
                  value={s.color?.buttonText}
                  palette={globalStyles?.palette}
                  onChangeSolid={(val) =>
                    onUpdateBlockStyles(selectedBlock.id, { color: { ...s.color, buttonText: val } })
                  }
                />
                <ColorPopoverRow
                  label="Button Background"
                  value={s.color?.buttonBackground}
                  palette={globalStyles?.palette}
                  onChangeSolid={(val) =>
                    onUpdateBlockStyles(selectedBlock.id, {
                      color: { ...s.color, buttonBackground: val },
                    })
                  }
                />
              </>
            )}
          </div>
        </StylesToolsSection>
      )}

      {/* ── 7. Filters · Duotone (COVER, GALLERY, VIDEO) ──────────────── */}
      {selectedBlock.type !== 'IMAGE' && filtersSection}

      {/* Apply Styles Globally */}
      {onApplyBlockStylesGlobally && (
        <div className="pt-3 border-t border-[#e0e0e0] space-y-1.5">
          <button
            type="button"
            onClick={() => onApplyBlockStylesGlobally(selectedBlock.type, s)}
            className="w-full py-2 px-3 rounded-[3px] border border-[#e0e0e0] bg-[#f9f9f9] hover:bg-[#f0f0f0] text-[#1e1e1e] text-[11px] font-medium inline-flex items-center justify-center gap-1.5 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#3858e9]" />
            Apply Styles Globally ({selectedBlock.type})
          </button>
        </div>
      )}

      <MediaLibraryModal
        open={bgMediaModalOpen}
        onClose={() => setBgMediaModalOpen(false)}
        onSelectMedia={(url) => {
          onUpdateBlockStyles(selectedBlock.id, {
            backgroundImage: { ...s.backgroundImage, url },
          });
          setBgMediaModalOpen(false);
        }}
      />
    </div>
  );
};
