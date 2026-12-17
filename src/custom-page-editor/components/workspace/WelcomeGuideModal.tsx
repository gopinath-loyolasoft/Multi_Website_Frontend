import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Layers, Palette, Sparkles, LayoutTemplate, X } from 'lucide-react';

interface WelcomeGuideModalProps {
  open: boolean;
  initialSlide?: number;
  onClose: () => void;
}

const SLIDES = [
  {
    title: 'Welcome to the Site & Page Editor',
    subtitle: 'Design dynamic college pages, landing layouts, and reusable templates visually.',
    icon: Sparkles,
    highlights: [
      'Click + Block Inserter in the top bar or type / on empty blocks to add Headings, Media, Accordions, Galleries, Cards, Grids, or Dynamic Feeds.',
      'Use the bottom Breadcrumb Bar (Page > Group > Row) to jump between parent containers at any nesting depth.',
    ],
  },
  {
    title: 'Top Bar Modes, List View & Command Palette',
    subtitle: 'Navigate fast across pages, blocks, and layout tools without clutter.',
    icon: Layers,
    highlights: [
      'Press Ctrl+K (or click the center document pill) to open the Command Palette and jump straight to any Page, Template, Panel, or Block.',
      'Enable View → Top Toolbar from More Options (⋮) to dock the block action bar beneath the header instead of floating over content.',
    ],
  },
  {
    title: 'Global Styles, Elements & Revision History',
    subtitle: 'Control site-wide colors, fonts, H1–H6 elements, and track style history.',
    icon: Palette,
    highlights: [
      'Open Global Styles (palette icon) to configure Site Variations, Palette colors, and Element typography (Text, Links, Headings, Buttons).',
      'Use Styles → ⋮ → Revision History to preview earlier Global Styles snapshots and apply them with one click.',
    ],
  },
  {
    title: 'Template Parts, Saving & Site Export',
    subtitle: 'Manage shared Headers/Footers safely and export clean site bundles.',
    icon: LayoutTemplate,
    highlights: [
      'Edits to Header or Footer Template Parts apply site-wide to all custom pages using them.',
      'Use Tools → Export in More Options (⋮) to download your complete tenant Styles, Templates, Patterns, and Pages package as JSON.',
    ],
  },
];

export const WelcomeGuideModal: React.FC<WelcomeGuideModalProps> = ({
  open,
  initialSlide = 0,
  onClose,
}) => {
  const [step, setStep] = useState(initialSlide);
  const [prevOpenSlide, setPrevOpenSlide] = useState<string | null>(null);

  if (open && `${open}-${initialSlide}` !== prevOpenSlide) {
    setPrevOpenSlide(`${open}-${initialSlide}`);
    setStep(Math.max(0, Math.min(SLIDES.length - 1, initialSlide)));
  } else if (!open && prevOpenSlide !== null) {
    setPrevOpenSlide(null);
  }

  if (!open) return null;

  const current = SLIDES[step];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-300">
            <Icon className="w-4 h-4" /> Site Editor Guide ({step + 1}/{SLIDES.length})
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <Icon className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-slate-900">{current.title}</h3>
            <p className="text-xs text-slate-500">{current.subtitle}</p>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4">
            {current.highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1.5">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    step === idx ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
              )}
              {step < SLIDES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Get Started
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
