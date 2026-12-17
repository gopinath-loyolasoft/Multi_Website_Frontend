import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Globe } from 'lucide-react';
import { FileUploadInput } from '../../../UI_Componentes/ui/Form/FileUploadInput';
import { sanitizeSafeUrl } from '../../utils/safeHtml';

interface SiteIconFieldProps {
  value: string;
  siteTitle?: string;
  onChange: (url: string) => void;
  label?: string;
}

export const SiteIconField: React.FC<SiteIconFieldProps> = ({
  value,
  siteTitle = 'College Portal',
  onChange,
  label = 'Site Icon (Favicon)',
}) => {
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const safeUrl = sanitizeSafeUrl(value, true);
  const hasIcon = Boolean(safeUrl && safeUrl !== '#');

  useEffect(() => {
    if (!hasIcon) {
      setDims(null);
      return;
    }
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (active) setDims({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      if (active) setDims(null);
    };
    img.src = safeUrl;
    return () => {
      active = false;
    };
  }, [hasIcon, safeUrl]);

  const isSquare = dims ? dims.width === dims.height : true;
  const meetsMinSize = dims ? dims.width >= 512 && dims.height >= 512 : true;

  return (
    <div className="space-y-2.5 text-xs">
      <FileUploadInput label={label} value={value} accept="image/*" onChange={onChange} />
      <p className="text-[11px] text-slate-500 leading-relaxed">
        Recommended: Square image (<code className="font-mono">1:1</code>), at least{' '}
        <strong>512 × 512 px</strong> in <code className="font-mono">.png</code> format.
      </p>

      {hasIcon && dims && (
        <div
          className={`p-2.5 rounded-lg border flex items-center gap-2 text-[11px] font-medium ${
            isSquare && meetsMinSize
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {isSquare && meetsMinSize ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          )}
          <span>
            Detected {dims.width} × {dims.height} px
            {!isSquare
              ? ' — Image is not square (1:1 recommended).'
              : !meetsMinSize
                ? ' — Below 512 × 512 px WordPress recommendation.'
                : ' — Ready for browser tabs & app icons.'}
          </span>
        </div>
      )}

      {hasIcon && (
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          {/* Mock Browser Tab */}
          <div className="flex-1 bg-white rounded-lg border border-slate-200 px-3 py-1.5 flex items-center gap-2 shadow-2xs min-w-0">
            <img src={safeUrl} alt="Browser tab icon" className="w-4 h-4 rounded-xs object-cover shrink-0" />
            <span className="truncate text-[11px] font-semibold text-slate-700">{siteTitle}</span>
          </div>
          {/* App Icon Preview */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 p-1.5 flex items-center justify-center shadow-xs">
              <img src={safeUrl} alt="App icon" className="w-full h-full rounded object-cover" />
            </div>
            <Globe className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>
      )}
    </div>
  );
};
