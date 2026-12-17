import React, { useState, useEffect } from 'react';
import { Link2, ExternalLink } from 'lucide-react';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { sanitizeSafeUrl } from '../../utils/safeHtml';

interface CustomUrlPickerProps {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export const CustomUrlPicker: React.FC<CustomUrlPickerProps> = ({
  label = 'Link URL',
  value = '',
  onChange,
  placeholder = '/my-custom-page, #section, or https://...',
}) => {
  const [customPages, setCustomPages] = useState<{ title: string; slug: string }[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (!dropdownOpen || customPages.length > 0) return;
    customPageEditorApi
      .getPages({ page: 1, pageSize: 50 })
      .then((res) => {
        setCustomPages((res?.items || []).map((p) => ({ title: p.title, slug: `/${p.slug}` })));
      })
      .catch(() => {});
  }, [dropdownOpen, customPages.length]);

  return (
    <div className="space-y-1.5 relative">
      {label && <label className="block font-medium text-slate-600 text-xs">{label}</label>}
      <div className="flex items-center gap-1">
        <div className="relative flex-1">
          <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => {
              if (value) onChange(sanitizeSafeUrl(value));
            }}
            placeholder={placeholder}
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 text-xs outline-none focus:border-blue-500"
          />
        </div>
        <button
          type="button"
          onClick={() => setDropdownOpen((v) => !v)}
          title="Pick a Custom Page"
          className="px-2 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 shrink-0"
        >
          Pages
        </button>
      </div>

      {dropdownOpen && (
        <div className="absolute right-0 mt-1 w-full bg-white rounded-xl border border-slate-200 shadow-xl z-40 max-h-48 overflow-y-auto divide-y divide-slate-100">
          <button
            type="button"
            onClick={() => {
              onChange('/');
              setDropdownOpen(false);
            }}
            className="w-full px-3 py-2 text-left text-xs hover:bg-blue-50 flex items-center justify-between"
          >
            <span className="font-semibold text-slate-800">Home Root</span>
            <span className="font-mono text-[10px] text-slate-400">/</span>
          </button>
          {customPages.map((cp) => (
            <button
              key={cp.slug}
              type="button"
              onClick={() => {
                onChange(cp.slug);
                setDropdownOpen(false);
              }}
              className="w-full px-3 py-2 text-left text-xs hover:bg-blue-50 flex items-center justify-between gap-2"
            >
              <span className="font-medium text-slate-800 truncate">{cp.title}</span>
              <span className="font-mono text-[10px] text-blue-600 shrink-0 flex items-center gap-0.5">
                {cp.slug} <ExternalLink className="w-2.5 h-2.5" />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
