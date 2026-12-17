import React, { useState } from 'react';
import { Check, MoreVertical, Plus, RotateCcw } from 'lucide-react';

export interface ToolsMenuControlOption {
  key: string;
  label: string;
  visible: boolean;
  hasValue?: boolean;
  onToggle: () => void;
  onReset?: () => void;
}

interface StylesToolsSectionProps {
  title: string;
  defaultOpen?: boolean;
  hasActiveValues?: boolean;
  options?: ToolsMenuControlOption[];
  onResetAll?: () => void;
  onShowAll?: () => void;
  children: React.ReactNode;
}

/**
 * WordPress 7.x Inspector ToolsPanel with progressive disclosure:
 * Shows `+` on collapsed inactive sections (`Dimensions +`, `Borders +`, `Elements +`)
 * and `⋮` menu (`Show all` / individual toggles / `Reset all`) when expanded.
 */
export const StylesToolsSection: React.FC<StylesToolsSectionProps> = ({
  title,
  defaultOpen = true,
  hasActiveValues = false,
  options = [],
  onResetAll,
  onShowAll,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen || hasActiveValues);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="pt-3 border-t border-[#e0e0e0] space-y-2.5">
      <div className="flex items-center justify-between gap-2 relative min-h-[24px]">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 text-left group flex-1 min-w-0"
        >
          <span className="text-[13px] font-medium text-[#1e1e1e] group-hover:text-[#3858e9] truncate">
            {title}
          </span>
          {hasActiveValues && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#3858e9] shrink-0" title="Custom styles applied" />
          )}
        </button>

        {!open ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            title={`Show ${title} controls`}
            aria-label={`Show ${title} controls`}
            className="p-1 rounded hover:bg-[#f0f0f0] text-[#1e1e1e]"
          >
            <Plus className="w-4 h-4" />
          </button>
        ) : (options.length > 0 || onResetAll) ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              title={`${title} options`}
              aria-label={`${title} options`}
              className="p-1 rounded hover:bg-[#f0f0f0] text-[#1e1e1e]"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-md border border-[#e0e0e0] shadow-xl py-1.5 z-40 text-xs">
                  {options.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        if (opt.visible && opt.hasValue && opt.onReset) {
                          opt.onReset();
                        }
                        opt.onToggle();
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0] flex items-center justify-between gap-2 text-[#1e1e1e]"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span className="w-3.5 inline-flex justify-center">
                          {opt.visible && <Check className="w-3 h-3 text-[#3858e9]" />}
                        </span>
                        <span className="truncate">{opt.label}</span>
                      </span>
                      {opt.hasValue && (
                        <span className="text-[10px] text-[#757575] hover:text-red-600 font-bold">–</span>
                      )}
                    </button>
                  ))}

                  {onShowAll && options.some((o) => !o.visible) && (
                    <button
                      type="button"
                      onClick={() => {
                        onShowAll();
                        setMenuOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0] text-[#3858e9] font-medium border-t border-[#f0f0f0] mt-1"
                    >
                      Show all controls
                    </button>
                  )}

                  {onResetAll && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setMenuOpen(false);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 font-medium flex items-center gap-1.5 border-t border-[#f0f0f0] mt-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset all
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ) : null}
      </div>

      {open && <div className="space-y-2.5">{children}</div>}
    </div>
  );
};
