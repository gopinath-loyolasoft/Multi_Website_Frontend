import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import { CustomPageStylesPalette } from '../../../types/customPageEditor.types';
import { DEFAULT_WP_COLORS, GRADIENT_PRESETS } from '../../../constants/stylePresets';

type ColorFormat = 'HEX' | 'RGB' | 'HSL';

interface GradientStop {
  color: string;
  position: number;
}

const normalizeHex = (raw?: string): string => {
  if (!raw) return '#1d4ed8';
  const trimmed = raw.trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const [, a, b, c] = trimmed.split('');
    return `#${a}${a}${b}${b}${c}${c}`.toLowerCase();
  }
  const rgbMatch = trimmed.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    return `#${toHex(Number(rgbMatch[1]))}${toHex(Number(rgbMatch[2]))}${toHex(Number(rgbMatch[3]))}`;
  }
  return '#1d4ed8';
};

const formatHexToMode = (hex: string, mode: ColorFormat): string => {
  const clean = normalizeHex(hex);
  const r = Number.parseInt(clean.slice(1, 3), 16);
  const g = Number.parseInt(clean.slice(3, 5), 16);
  const b = Number.parseInt(clean.slice(5, 7), 16);

  if (mode === 'HEX') return clean;
  if (mode === 'RGB') return `rgb(${r}, ${g}, ${b})`;

  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
};

const parseGradientStops = (gradientCss?: string): { type: 'linear' | 'radial'; angle: number; stops: GradientStop[] } => {
  if (!gradientCss) {
    return {
      type: 'linear',
      angle: 135,
      stops: [
        { color: '#1d4ed8', position: 0 },
        { color: '#0f172a', position: 100 },
      ],
    };
  }
  const isRadial = gradientCss.trim().toLowerCase().startsWith('radial-gradient');
  const angleMatch = gradientCss.match(/(\d+)\s*deg/i);
  const stopMatches = [...gradientCss.matchAll(/(#[0-9a-f]{3,8}|rgba?\([^)]+\))\s+(\d+)%/gi)];
  const stops: GradientStop[] =
    stopMatches.length >= 2
      ? stopMatches.map((m) => ({ color: normalizeHex(m[1]), position: Number(m[2]) }))
      : [
          { color: '#1d4ed8', position: 0 },
          { color: '#0f172a', position: 100 },
        ];
  return {
    type: isRadial ? 'radial' : 'linear',
    angle: angleMatch ? Number(angleMatch[1]) : 135,
    stops,
  };
};

const buildGradientString = (type: 'linear' | 'radial', angle: number, stops: GradientStop[]): string => {
  const sorted = [...stops].sort((a, b) => a.position - b.position);
  const stopStr = sorted.map((s) => `${s.color} ${s.position}%`).join(', ');
  return type === 'radial' ? `radial-gradient(circle, ${stopStr})` : `linear-gradient(${angle}deg, ${stopStr})`;
};

interface ColorPopoverRowProps {
  label: string;
  value?: string;
  gradientValue?: string;
  allowGradient?: boolean;
  defaultTab?: 'solid' | 'gradient';
  palette?: CustomPageStylesPalette;
  onChangeSolid: (color: string | undefined) => void;
  onChangeGradient?: (gradient: string | undefined, gradientType?: 'linear' | 'radial', angle?: number) => void;
}

/**
 * WordPress-style clickable Color row opening Palette swatches (Theme + Default + Custom),
 * HEX / RGB / HSL color picker with Copy, and multi-stop Gradient point editor.
 */
export const ColorPopoverRow: React.FC<ColorPopoverRowProps> = ({
  label,
  value,
  gradientValue,
  allowGradient = false,
  defaultTab,
  palette,
  onChangeSolid,
  onChangeGradient,
}) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'solid' | 'gradient'>(defaultTab || (gradientValue ? 'gradient' : 'solid'));
  const [format, setFormat] = useState<ColorFormat>('HEX');
  const [copied, setCopied] = useState(false);

  const parsedGradient = useMemo(() => parseGradientStops(gradientValue), [gradientValue]);

  const themeSwatches = useMemo(() => {
    if (!palette) return [];
    const entries: { label: string; color: string }[] = [];
    (['primary', 'secondary', 'accent', 'background', 'surface', 'text', 'mutedText'] as const).forEach((k) => {
      const v = palette[k];
      if (v) entries.push({ label: k, color: v });
    });
    (palette.customColors || []).forEach((c) => {
      if (c.color) entries.push({ label: c.name || 'Custom', color: c.color });
    });
    return entries;
  }, [palette]);

  const customGradients = palette?.customGradients || [];

  const displayChipStyle: React.CSSProperties =
    tab === 'gradient' && gradientValue
      ? { backgroundImage: gradientValue }
      : value
        ? { backgroundColor: value }
        : { backgroundColor: '#ffffff' };

  const displayedColorText = value ? formatHexToMode(value, format) : '';

  const copyColorValue = async () => {
    const valToCopy = tab === 'gradient' ? gradientValue || '' : displayedColorText;
    if (!valToCopy) return;
    try {
      await navigator.clipboard.writeText(valToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 flex-1 min-w-0 text-left"
        >
          <span
            className="w-5 h-5 rounded-full border border-black/15 shrink-0 relative overflow-hidden"
            style={displayChipStyle}
          >
            {!value && !gradientValue && (
              <span className="absolute inset-0 bg-[linear-gradient(135deg,transparent_45%,#ef4444_45%,#ef4444_55%,transparent_55%)]" />
            )}
          </span>
          <span className="text-[11px] font-semibold text-slate-700 truncate">{label}</span>
          {(value || gradientValue) && (
            <span className="text-[10px] font-mono text-slate-400 truncate">
              {gradientValue ? 'Gradient' : value}
            </span>
          )}
        </button>

        {(value || gradientValue) && (
          <button
            type="button"
            onClick={() => {
              onChangeSolid(undefined);
              onChangeGradient?.(undefined);
            }}
            title={`Clear ${label}`}
            className="text-[11px] font-bold text-slate-400 hover:text-red-600 px-1"
          >
            –
          </button>
        )}
      </div>

      {open && (
        <div className="mt-1.5 p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-3 shadow-sm">
          {allowGradient && onChangeGradient && (
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-200/70">
              <button
                type="button"
                onClick={() => setTab('solid')}
                className={`py-1 rounded-md text-[10px] font-bold ${
                  tab === 'solid' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                Solid
              </button>
              <button
                type="button"
                onClick={() => setTab('gradient')}
                className={`py-1 rounded-md text-[10px] font-bold ${
                  tab === 'gradient' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                Gradient
              </button>
            </div>
          )}

          {tab === 'solid' ? (
            <div className="space-y-2.5">
              {themeSwatches.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Theme & Custom</div>
                  <div className="flex flex-wrap gap-1.5">
                    {themeSwatches.map((sw, idx) => (
                      <button
                        key={`${sw.label}-${idx}`}
                        type="button"
                        title={`${sw.label} (${sw.color})`}
                        onClick={() => onChangeSolid(sw.color)}
                        style={{ backgroundColor: sw.color }}
                        className={`w-5 h-5 rounded-full border transition hover:scale-110 ${
                          value?.toLowerCase() === sw.color.toLowerCase()
                            ? 'border-blue-600 ring-2 ring-blue-300'
                            : 'border-black/15'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase text-slate-400">Default Palette</div>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_WP_COLORS.map((sw) => (
                    <button
                      key={sw.color}
                      type="button"
                      title={`${sw.label} (${sw.color})`}
                      onClick={() => onChangeSolid(sw.color)}
                      style={{ backgroundColor: sw.color }}
                      className={`w-5 h-5 rounded-full border transition hover:scale-110 ${
                        value?.toLowerCase() === sw.color.toLowerCase()
                          ? 'border-blue-600 ring-2 ring-blue-300'
                          : 'border-black/15'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 pt-1 border-t border-slate-200">
                <div className="flex items-center justify-between gap-1.5">
                  <input
                    type="color"
                    value={normalizeHex(value)}
                    onChange={(e) => onChangeSolid(e.target.value)}
                    className="w-8 h-7 rounded border border-slate-200 cursor-pointer shrink-0"
                  />
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as ColorFormat)}
                    className="px-1.5 py-1 rounded border border-slate-200 bg-white text-[10px] font-bold"
                  >
                    <option value="HEX">HEX</option>
                    <option value="RGB">RGB</option>
                    <option value="HSL">HSL</option>
                  </select>
                  <input
                    type="text"
                    placeholder="inherit"
                    value={format === 'HEX' ? value || '' : displayedColorText}
                    onChange={(e) => onChangeSolid(e.target.value || undefined)}
                    className="flex-1 min-w-0 px-2 py-1 rounded border border-slate-200 bg-white font-mono text-[10px]"
                  />
                  <button
                    type="button"
                    onClick={copyColorValue}
                    title="Copy color value"
                    className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {[...GRADIENT_PRESETS, ...customGradients.map((g) => ({ label: g.name, value: g.gradient }))].map(
                  (g, i) => (
                    <button
                      key={`${g.label}-${i}`}
                      type="button"
                      title={g.label}
                      onClick={() => onChangeGradient?.(g.value || undefined)}
                      style={g.value ? { backgroundImage: g.value } : undefined}
                      className={`h-6 px-2 rounded-md border text-[10px] font-semibold ${
                        !g.value ? 'bg-white text-slate-600 border-slate-200' : 'text-white border-black/15'
                      }`}
                    >
                      {g.label}
                    </button>
                  )
                )}
              </div>

              <div
                className="h-6 rounded-lg border border-black/15"
                style={{
                  backgroundImage: buildGradientString(
                    parsedGradient.type,
                    parsedGradient.angle,
                    parsedGradient.stops
                  ),
                }}
              />

              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={parsedGradient.type}
                  onChange={(e) => {
                    const nextType = e.target.value as 'linear' | 'radial';
                    onChangeGradient?.(
                      buildGradientString(nextType, parsedGradient.angle, parsedGradient.stops),
                      nextType,
                      parsedGradient.angle
                    );
                  }}
                  className="px-2 py-1 rounded border border-slate-200 bg-white text-[10px]"
                >
                  <option value="linear">Linear</option>
                  <option value="radial">Radial</option>
                </select>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-slate-500">Angle</span>
                  <input
                    type="number"
                    min={0}
                    max={360}
                    disabled={parsedGradient.type === 'radial'}
                    value={parsedGradient.angle}
                    onChange={(e) => {
                      const nextAngle = Number(e.target.value || 135);
                      onChangeGradient?.(
                        buildGradientString(parsedGradient.type, nextAngle, parsedGradient.stops),
                        parsedGradient.type,
                        nextAngle
                      );
                    }}
                    className="w-full px-1.5 py-1 rounded border border-slate-200 bg-white text-[10px]"
                  />
                </div>
              </div>

              {/* Multi-stop gradient color points */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    Gradient Stops ({parsedGradient.stops.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextStops = [...parsedGradient.stops, { color: '#38bdf8', position: 50 }];
                      onChangeGradient?.(
                        buildGradientString(parsedGradient.type, parsedGradient.angle, nextStops),
                        parsedGradient.type,
                        parsedGradient.angle
                      );
                    }}
                    className="text-[10px] font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" /> Add Stop
                  </button>
                </div>

                {parsedGradient.stops.map((stop, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={stop.color}
                      onChange={(e) => {
                        const nextStops = parsedGradient.stops.map((st, sIdx) =>
                          sIdx === idx ? { ...st, color: e.target.value } : st
                        );
                        onChangeGradient?.(
                          buildGradientString(parsedGradient.type, parsedGradient.angle, nextStops),
                          parsedGradient.type,
                          parsedGradient.angle
                        );
                      }}
                      className="w-6 h-6 rounded border border-slate-200 shrink-0"
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={stop.position}
                      onChange={(e) => {
                        const nextStops = parsedGradient.stops.map((st, sIdx) =>
                          sIdx === idx ? { ...st, position: Number(e.target.value) } : st
                        );
                        onChangeGradient?.(
                          buildGradientString(parsedGradient.type, parsedGradient.angle, nextStops),
                          parsedGradient.type,
                          parsedGradient.angle
                        );
                      }}
                      className="flex-1"
                    />
                    <span className="w-8 text-right font-mono text-[10px] text-slate-600">{stop.position}%</span>
                    {parsedGradient.stops.length > 2 && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextStops = parsedGradient.stops.filter((_, sIdx) => sIdx !== idx);
                          onChangeGradient?.(
                            buildGradientString(parsedGradient.type, parsedGradient.angle, nextStops),
                            parsedGradient.type,
                            parsedGradient.angle
                          );
                        }}
                        className="p-0.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                onChangeSolid(undefined);
                onChangeGradient?.(undefined);
              }}
              className="text-[10px] font-semibold text-red-600 hover:underline"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[10px] font-bold text-blue-600 hover:underline"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
