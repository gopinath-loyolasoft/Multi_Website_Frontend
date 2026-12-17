import React from 'react';
import { AlertTriangle, Monitor, Pin, RotateCcw, Smartphone, Tablet } from 'lucide-react';
import {
  EditorBlock,
  EditorBlockPosition,
  EditorBlockStyles,
  ViewportDevice,
} from '../../../types/customPageEditor.types';
import { getBlockSupports } from '../../../constants/blockCatalog';

interface PositionControlsSectionProps {
  block: EditorBlock;
  isRootBlock: boolean;
  activeDevice?: ViewportDevice;
  onUpdateBlockStyles: (id: string, partial: Partial<EditorBlockStyles>) => void;
}

export const PositionControlsSection: React.FC<PositionControlsSectionProps> = ({
  block,
  isRootBlock,
  activeDevice = 'desktop',
  onUpdateBlockStyles,
}) => {
  if (!getBlockSupports(block.type).positionSticky) {
    return null;
  }

  const pos = block.styles?.position || {};
  const hasAnySticky =
    pos.type === 'sticky' || pos.tablet === 'sticky' || pos.mobile === 'sticky';
  const hasBackground = Boolean(
    block.styles?.color?.background || block.styles?.color?.gradient || block.styles?.backgroundImage?.url
  );

  const updatePosition = (patch: Partial<EditorBlockPosition>) => {
    onUpdateBlockStyles(block.id, {
      position: { ...pos, ...patch },
    });
  };

  return (
    <div className="pt-3 border-t border-slate-200 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1">
          <Pin className="w-3 h-3 text-blue-600" /> Position
        </span>
        {isRootBlock && (hasAnySticky || pos.tablet || pos.mobile) && (
          <button
            type="button"
            onClick={() =>
              onUpdateBlockStyles(block.id, {
                position: { type: 'default', tablet: 'inherit', mobile: 'inherit' },
              })
            }
            className="text-[10px] font-semibold text-slate-500 hover:text-red-600 inline-flex items-center gap-0.5"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      {!isRootBlock ? (
        <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] text-slate-500 leading-relaxed">
          Position settings (<strong>Default</strong> / <strong>Sticky</strong>) only apply to top-level{' '}
          <strong>Group</strong>, <strong>Row</strong>, <strong>Stack</strong>, or <strong>Grid</strong> blocks placed at the root of the page.
        </div>
      ) : (
        <div className="space-y-3">
          {/* Desktop / Primary Position */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <label className="font-semibold text-slate-700 inline-flex items-center gap-1">
                <Monitor className="w-3.5 h-3.5 text-slate-500" /> Desktop (Default)
              </label>
              {activeDevice === 'desktop' && (
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold">
                  Editing
                </span>
              )}
            </div>
            <select
              value={pos.type || 'default'}
              onChange={(e) => updatePosition({ type: e.target.value as 'default' | 'sticky' })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold"
            >
              <option value="default">Default (Scrolls normally)</option>
              <option value="sticky">Sticky (Sticks to top on scroll)</option>
            </select>
            {pos.type === 'sticky' && (
              <p className="text-[10px] text-slate-500">
                The block will stick to the top of the window instead of scrolling.
              </p>
            )}
          </div>

          {/* Per-Screen-Size Responsive Position */}
          <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Responsive Screen Sizes
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-600 inline-flex items-center gap-1">
                  <Tablet className="w-3 h-3" /> Tablet
                  {activeDevice === 'tablet' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                  )}
                </label>
                <select
                  value={pos.tablet || 'inherit'}
                  onChange={(e) =>
                    updatePosition({ tablet: e.target.value as 'inherit' | 'default' | 'sticky' })
                  }
                  className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[10px] font-semibold"
                >
                  <option value="inherit">Inherit Desktop</option>
                  <option value="default">Default</option>
                  <option value="sticky">Sticky</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-600 inline-flex items-center gap-1">
                  <Smartphone className="w-3 h-3" /> Mobile
                  {activeDevice === 'mobile' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                  )}
                </label>
                <select
                  value={pos.mobile || 'inherit'}
                  onChange={(e) =>
                    updatePosition({ mobile: e.target.value as 'inherit' | 'default' | 'sticky' })
                  }
                  className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[10px] font-semibold"
                >
                  <option value="inherit">Inherit</option>
                  <option value="default">Default</option>
                  <option value="sticky">Sticky</option>
                </select>
              </div>
            </div>
          </div>

          {hasAnySticky && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-medium text-slate-600">Top Offset</label>
                  <input
                    type="text"
                    placeholder="0px"
                    value={pos.top || '0px'}
                    onChange={(e) => updatePosition({ top: e.target.value })}
                    className="w-full px-2 py-1 rounded border border-slate-200 font-mono text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-medium text-slate-600">Z-Index</label>
                  <input
                    type="number"
                    value={pos.zIndex ?? 20}
                    onChange={(e) => updatePosition({ zIndex: Number(e.target.value) || 20 })}
                    className="w-full px-2 py-1 rounded border border-slate-200 font-mono text-[11px]"
                  />
                </div>
              </div>

              {!hasBackground && (
                <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-1.5 text-[10px]">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Tip: Add a <strong>Background</strong> color above so scrolled page content does not bleed transparently through this sticky container.
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
