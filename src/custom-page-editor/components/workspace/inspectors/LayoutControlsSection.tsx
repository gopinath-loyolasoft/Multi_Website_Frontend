import React, { useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalDistributeCenter,
  AlignHorizontalSpaceBetween,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowRight,
  Check,
  MoreVertical,
  RotateCcw,
} from 'lucide-react';
import { EditorBlock, EditorBlockLayout } from '../../../types/customPageEditor.types';
import { findCatalogEntry } from '../../../constants/blockCatalog';
import { UnitLengthInput } from './UnitLengthInput';

interface LayoutControlsSectionProps {
  block: EditorBlock;
  onUpdateBlock: (id: string, partial: Partial<EditorBlock>) => void;
  onTransformBlock?: (blockId: string, targetType: EditorBlock['type']) => void;
}

const LAYOUT_VARIATIONS: { type: EditorBlock['type']; label: string }[] = [
  { type: 'GROUP', label: 'Group' },
  { type: 'ROW', label: 'Row' },
  { type: 'STACK', label: 'Stack' },
  { type: 'GRID', label: 'Grid' },
];

export const LayoutControlsSection: React.FC<LayoutControlsSectionProps> = ({
  block,
  onUpdateBlock,
  onTransformBlock,
}) => {
  const layout = block.layout;
  const [menuOpen, setMenuOpen] = useState(false);
  const [showWrappingOpt, setShowWrappingOpt] = useState(layout?.flexWrap === 'nowrap');
  const [showContentWidthOpt, setShowContentWidthOpt] = useState(Boolean(layout?.contentSize));
  const [showWideWidthOpt, setShowWideWidthOpt] = useState(Boolean(layout?.wideSize));
  const [showJustificationOpt, setShowJustificationOpt] = useState(Boolean(layout?.contentJustification));

  if (!layout) return null;

  const updateLayout = (patch: Partial<EditorBlockLayout>) => {
    onUpdateBlock(block.id, {
      layout: { ...layout, ...patch },
    });
  };

  const handleResetAll = () => {
    const defaultLayout = findCatalogEntry(block.type)?.createDefault().layout || { type: layout.type };
    onUpdateBlock(block.id, { layout: structuredClone(defaultLayout) });
    setMenuOpen(false);
  };

  const isFlex = layout.type === 'flex';
  const isGrid = layout.type === 'grid';
  const isFlowOrConstrained = layout.type === 'constrained' || layout.type === 'flow';
  const isVertical = layout.direction === 'column';
  const verticalJustifyOptions: {
    val: 'flex-start' | 'center' | 'flex-end' | 'stretch';
    title: string;
    icon: typeof AlignLeft;
  }[] = [
    { val: 'flex-start', title: 'Left', icon: AlignLeft },
    { val: 'center', title: 'Center', icon: AlignCenter },
    { val: 'flex-end', title: 'Right', icon: AlignRight },
    ...(block.type === 'BUTTONS'
      ? [{ val: 'stretch' as const, title: 'Stretch items', icon: AlignHorizontalDistributeCenter }]
      : []),
  ];

  return (
    <div className="pt-3 border-t border-slate-200 space-y-3">
      {onTransformBlock && LAYOUT_VARIATIONS.some((v) => v.type === block.type) && (
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Layout Variation
          </span>
          <div className="grid grid-cols-4 gap-1">
            {LAYOUT_VARIATIONS.map((v) => (
              <button
                key={v.type}
                type="button"
                onClick={() => block.type !== v.type && onTransformBlock(block.id, v.type)}
                className={`py-1.5 rounded-lg border text-[10px] font-semibold ${
                  block.type === v.type
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-center justify-between relative">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Layout
        </span>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          title="Layout options"
          className="p-1 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-6 z-40 w-48 rounded-xl border border-slate-200 bg-white shadow-xl py-1.5 text-[11px]">
              {isFlex && (
                <button
                  type="button"
                  onClick={() => {
                    setShowWrappingOpt((v) => !v);
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center justify-between text-slate-700"
                >
                  <span>Wrapping</span>
                  {showWrappingOpt && <Check className="w-3.5 h-3.5 text-blue-600" />}
                </button>
              )}
              {isFlowOrConstrained && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowContentWidthOpt((v) => !v);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span>Content width</span>
                    {showContentWidthOpt && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowWideWidthOpt((v) => !v);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span>Wide width</span>
                    {showWideWidthOpt && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowJustificationOpt((v) => !v);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span>Justification</span>
                    {showJustificationOpt && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                </>
              )}
              {(isFlex || isFlowOrConstrained) && <div className="my-1 border-t border-slate-100" />}
              <button
                type="button"
                onClick={handleResetAll}
                className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3 h-3" /> Reset All
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── Flex Controls (ROW, STACK, BUTTONS) ─────────────────────────────── */}
      {isFlex && (
        <div className="space-y-3">
          {/* Orientation */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600">Orientation</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateLayout({ direction: 'row', alignItems: 'center' })}
                className={`py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center justify-center gap-1 ${
                  !isVertical
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ArrowRight className="w-3.5 h-3.5" /> Horizontal
              </button>
              <button
                type="button"
                onClick={() => updateLayout({ direction: 'column', alignItems: 'flex-start' })}
                className={`py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center justify-center gap-1 ${
                  isVertical
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ArrowDown className="w-3.5 h-3.5" /> Vertical
              </button>
            </div>
          </div>

          {/* Justification */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600">Justification</label>
            {!isVertical ? (
              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    { val: 'flex-start', title: 'Left', icon: AlignLeft },
                    { val: 'center', title: 'Center', icon: AlignCenter },
                    { val: 'flex-end', title: 'Right', icon: AlignRight },
                    { val: 'space-between', title: 'Space between items', icon: AlignHorizontalSpaceBetween },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = (layout.justifyContent || 'flex-start') === item.val;
                  return (
                    <button
                      key={item.val}
                      type="button"
                      title={item.title}
                      onClick={() => updateLayout({ justifyContent: item.val })}
                      className={`py-1.5 rounded-lg border flex items-center justify-center ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className={`grid ${block.type === 'BUTTONS' ? 'grid-cols-4' : 'grid-cols-3'} gap-1`}>
                {verticalJustifyOptions.map((item) => {
                  const Icon = item.icon;
                  const defaultAlign = block.type === 'BUTTONS' ? 'stretch' : 'flex-start';
                  const active = (layout.alignItems || defaultAlign) === item.val;
                  return (
                    <button
                      key={item.val}
                      type="button"
                      title={item.title}
                      onClick={() => updateLayout({ alignItems: item.val })}
                      className={`py-1.5 rounded-lg border flex items-center justify-center ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Vertical alignment on horizontal flex */}
          {!isVertical && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600">Vertical Alignment</label>
              <select
                value={layout.alignItems || 'stretch'}
                onChange={(e) => updateLayout({ alignItems: e.target.value as any })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
              >
                <option value="stretch">Stretch</option>
                <option value="flex-start">Top</option>
                <option value="center">Middle</option>
                <option value="flex-end">Bottom</option>
              </select>
            </div>
          )}

          {/* Wrapping Toggle */}
          {(showWrappingOpt || layout.flexWrap === 'nowrap') && (
            <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer text-[11px]">
              <span className="font-medium text-slate-700">Allow to wrap to multiple lines</span>
              <input
                type="checkbox"
                checked={layout.flexWrap !== 'nowrap'}
                onChange={(e) => updateLayout({ flexWrap: e.target.checked ? 'wrap' : 'nowrap' })}
              />
            </label>
          )}
        </div>
      )}

      {/* ── Constrained vs Flow Inner Width Controls (GROUP, COVER, COLUMN) ─ */}
      {isFlowOrConstrained && (
        <div className="space-y-3">
          <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-800 text-[11px]">
                Inner blocks use content width
              </div>
              <div className="text-[10px] text-slate-500">
                Nested blocks align to custom Content &amp; Wide widths
              </div>
            </div>
            <input
              type="checkbox"
              checked={layout.type === 'constrained'}
              onChange={(e) =>
                updateLayout({
                  type: e.target.checked ? 'constrained' : 'flow',
                  contentSize: e.target.checked ? layout.contentSize || '1120px' : layout.contentSize,
                })
              }
            />
          </label>

          {layout.type === 'constrained' && (
            <div className="space-y-2.5">
              {(showContentWidthOpt || Boolean(layout.contentSize)) && (
                <UnitLengthInput
                  label="Content width"
                  value={layout.contentSize}
                  placeholder="1120px"
                  onChange={(val) => updateLayout({ contentSize: val })}
                />
              )}

              {(showWideWidthOpt || Boolean(layout.wideSize)) && (
                <UnitLengthInput
                  label="Wide width"
                  value={layout.wideSize}
                  placeholder="1280px"
                  onChange={(val) => updateLayout({ wideSize: val })}
                />
              )}

              {(showJustificationOpt || Boolean(layout.contentJustification)) && (
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-slate-600">Justification</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { val: 'left', icon: AlignLeft },
                        { val: 'center', icon: AlignCenter },
                        { val: 'right', icon: AlignRight },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = (layout.contentJustification || 'center') === opt.val;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => updateLayout({ contentJustification: opt.val })}
                          className={`py-1.5 rounded-lg border flex items-center justify-center ${
                            active
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Grid Layout Options (GRID) ───────────────────────────────────────── */}
      {isGrid && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'auto', label: 'Auto' },
              { id: 'manual', label: 'Manual' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => updateLayout({ gridMode: m.id as 'auto' | 'manual' })}
                className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                  (layout.gridMode || 'manual') === m.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {layout.gridMode === 'auto' ? (
            <div className="space-y-2.5">
              <UnitLengthInput
                label="Min. column width"
                value={layout.minColumnWidth || '240px'}
                placeholder="240px"
                onChange={(val) => updateLayout({ minColumnWidth: val || '240px' })}
              />
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-600">
                  Max. columns ({layout.maxColumns || layout.columns || 3})
                </label>
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={layout.maxColumns || layout.columns || 3}
                  onChange={(e) => updateLayout({ maxColumns: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
              <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer text-[11px]">
                <span className="font-medium text-slate-700">Fill available space</span>
                <input
                  type="checkbox"
                  checked={layout.fillAvailableSpace !== false}
                  onChange={(e) => updateLayout({ fillAvailableSpace: e.target.checked })}
                />
              </label>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="font-medium text-slate-600">Grid Columns ({layout.columns || 3})</label>
              <input
                type="range"
                min={1}
                max={6}
                value={layout.columns || 3}
                onChange={(e) => updateLayout({ columns: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
