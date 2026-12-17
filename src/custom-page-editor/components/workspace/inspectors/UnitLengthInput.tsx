import React from 'react';

export const CSS_UNITS = ['px', '%', 'em', 'rem', 'vw', 'vh'] as const;

export const parseCssLength = (
  raw?: string,
  fallbackNum = '',
  fallbackUnit = 'px'
): { num: string; unit: string } => {
  if (!raw) return { num: fallbackNum, unit: fallbackUnit };
  const match = raw.trim().match(/^(-?\d+(?:\.\d+)?)\s*(px|%|em|rem|vw|vh)?$/i);
  if (!match) return { num: fallbackNum, unit: fallbackUnit };
  return {
    num: match[1] || fallbackNum,
    unit: (match[2] || fallbackUnit).toLowerCase(),
  };
};

interface UnitLengthInputProps {
  label?: string;
  value?: string;
  placeholder?: string;
  allowNegative?: boolean;
  step?: number | 'any';
  compact?: boolean;
  onChange: (nextVal: string | undefined) => void;
}

/**
 * Reusable WordPress-style CSS length + unit selector (`px`, `%`, `em`, `rem`, `vw`, `vh`).
 */
export const UnitLengthInput: React.FC<UnitLengthInputProps> = ({
  label,
  value,
  placeholder = '16px',
  allowNegative = false,
  step = 'any',
  compact = false,
  onChange,
}) => {
  const { num, unit } = parseCssLength(value, '', 'px');

  return (
    <div className="space-y-1">
      {label && (
        <div className="flex items-center justify-between gap-1">
          <label className="text-[11px] font-medium text-slate-600 truncate">{label}</label>
          {value && (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              title={`Reset ${label}`}
              className="text-[10px] text-slate-400 hover:text-red-600 font-semibold"
            >
              –
            </button>
          )}
        </div>
      )}
      <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white focus-within:border-blue-500">
        <input
          type="number"
          min={allowNegative ? undefined : 0}
          step={step}
          placeholder={placeholder.replace(/[a-z%]+/gi, '') || 'auto'}
          value={num}
          onChange={(e) => {
            const v = e.target.value;
            onChange(v !== '' ? `${v}${unit}` : undefined);
          }}
          className={`flex-1 min-w-0 outline-none ${
            compact ? 'px-1.5 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]'
          }`}
        />
        <select
          aria-label={label ? `${label} unit` : 'CSS unit'}
          value={unit}
          onChange={(e) => {
            const nextUnit = e.target.value;
            if (num !== '') onChange(`${num}${nextUnit}`);
          }}
          className={`bg-slate-50 border-l border-slate-200 font-bold uppercase text-slate-600 outline-none ${
            compact ? 'px-1 py-1 text-[9px]' : 'px-2 py-1.5 text-[10px]'
          }`}
        >
          {CSS_UNITS.map((u) => (
            <option key={u} value={u}>
              {u.toUpperCase()}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
