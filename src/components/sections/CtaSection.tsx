import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Award } from 'lucide-react';
import { useTemplateTheme } from '../../themes/ThemeContext';
import { DotGridOverlay } from '../common/SlantedGeometry';

interface CtaProps {
  content: {
    headline?: string;
    subheadline?: string;
    badge?: string;
    buttonText?: string;
    buttonUrl?: string;
    secondaryButtonText?: string;
    secondaryButtonUrl?: string;
  };
}

export const CtaSection: React.FC<CtaProps> = ({ content }) => {
  const { templateCode, styles, isArtsAndScience, isUniversity, isTemplate5 } = useTemplateTheme();
  const cta = styles.cta;

  if (!content.headline && !content.buttonText) return null;

  const isSlanted = isTemplate5;
  const isGlass = templateCode === 'DESIGN_3D_GLASS' || templateCode === 'GLASS_3D';
  const isHeritage = isArtsAndScience || isUniversity || templateCode === 'ARTS_SCIENCE_MODERN' || templateCode === 'UNIVERSITY_MODERN';

  // =========================================================================
  // 1. SLANTED PARALLELOGRAM GEOMETRIC CTA (Matches Reference Image)
  // =========================================================================
  if (isSlanted) {
    return (
      <section className="py-16 sm:py-24 bg-[#0b3353] relative overflow-hidden text-white">
        {/* Parallelogram Band Split (Directly replicating reference image geometry) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#134975] via-[#0e3c63] to-[#07243c] pointer-events-none"
        />

        {/* Diagonal Slanted Accent Plate */}
        <div
          aria-hidden="true"
          className="absolute -top-12 -bottom-12 left-1/4 right-0 w-3/4 bg-gradient-to-br from-[#134975]/60 via-[#10436d]/70 to-[#07243c]/80 -skew-x-12 border-l border-amber-400/40 pointer-events-none hidden md:block"
        >
          <DotGridOverlay dotColor="#e5a912" dotSize={1.2} gap={16} opacity={0.15} />
        </div>

        {/* Global Dot Matrix Texture */}
        <DotGridOverlay dotColor="#ffffff" dotSize={1.1} gap={18} opacity={0.06} />

        <div className="max-w-4xl mx-auto px-6 text-center space-y-6 relative z-10">
          {/* Slanted Badge */}
          {content.badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 -skew-x-12 bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-widest shadow-md">
              <span className="skew-x-12 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                <span>{content.badge}</span>
              </span>
            </div>
          )}

          {/* Headline */}
          {content.headline && (
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight drop-shadow-sm">
              {content.headline}
            </h2>
          )}

          {/* Subheadline */}
          {content.subheadline && (
            <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
              {content.subheadline}
            </p>
          )}

          {/* Slanted Action Buttons */}
          {(content.buttonText || content.secondaryButtonText) && (
            <div className="flex flex-wrap items-center justify-center gap-5 pt-4">
              {content.buttonText && (
                <Link
                  to={content.buttonUrl || '/admissions'}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 -skew-x-12 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl hover:scale-105 transition-all group"
                >
                  <span className="skew-x-12 flex items-center gap-2">
                    <span>{content.buttonText}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              )}
              {content.secondaryButtonText && (
                <Link
                  to={content.secondaryButtonUrl || '/contact'}
                  className="inline-flex items-center gap-2 px-7 py-3.5 -skew-x-12 bg-white/10 hover:bg-white/20 text-white border border-white/30 font-bold text-xs sm:text-sm uppercase tracking-wider backdrop-blur-md transition-all hover:scale-105"
                >
                  <span className="skew-x-12">{content.secondaryButtonText}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 2. GLASSMORPHISM CTA (Template 6)
  // =========================================================================
  if (isGlass) {
    return (
      <section className="py-20 px-6 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
        <div className="max-w-4xl mx-auto rounded-3xl p-10 sm:p-14 backdrop-blur-2xl bg-white/10 border border-white/20 shadow-[0_20px_50px_rgba(8,_112,_184,_0.2)] text-center space-y-6 relative z-10 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent" />
          
          {content.badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md bg-sky-500/20 text-sky-300 border border-sky-400/30">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>{content.badge}</span>
            </div>
          )}

          {content.headline && (
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {content.headline}
            </h2>
          )}

          {content.subheadline && (
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
              {content.subheadline}
            </p>
          )}

          {(content.buttonText || content.secondaryButtonText) && (
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              {content.buttonText && (
                <Link
                  to={content.buttonUrl || '/admissions'}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-sm font-bold bg-white text-slate-900 hover:bg-slate-100 shadow-xl transition transform hover:-translate-y-0.5"
                >
                  <span>{content.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {content.secondaryButtonText && (
                <Link
                  to={content.secondaryButtonUrl || '/contact'}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-medium text-white backdrop-blur-md bg-white/10 hover:bg-white/20 border border-white/20 transition"
                >
                  <span>{content.secondaryButtonText}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. HERITAGE ACADEMIC CTA (Template 2 & 4)
  // =========================================================================
  if (isHeritage) {
    return (
      <section className="py-20 bg-[#1c1917] relative overflow-hidden text-amber-50 border-y-4 border-amber-600">
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-6 text-center space-y-6 relative z-10 border-2 border-amber-500/20 p-8 sm:p-12 rounded-sm bg-stone-900/40">
          {content.badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-900/60 text-amber-300 border border-amber-600/40">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>{content.badge}</span>
            </div>
          )}

          {content.headline && (
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-amber-100 tracking-tight">
              {content.headline}
            </h2>
          )}

          {content.subheadline && (
            <p className="text-sm sm:text-base font-serif text-stone-300 max-w-2xl mx-auto leading-relaxed">
              {content.subheadline}
            </p>
          )}

          {(content.buttonText || content.secondaryButtonText) && (
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              {content.buttonText && (
                <Link
                  to={content.buttonUrl || '/admissions'}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-sm text-sm font-serif font-bold bg-amber-600 hover:bg-amber-500 text-stone-950 shadow-lg transition transform hover:-translate-y-0.5"
                >
                  <span>{content.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {content.secondaryButtonText && (
                <Link
                  to={content.secondaryButtonUrl || '/contact'}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-sm text-sm font-serif font-medium text-amber-200 border border-amber-500/40 hover:bg-amber-900/40 transition"
                >
                  <span>{content.secondaryButtonText}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 4. CLEAN MODERN CTA (Default / Template 1)
  // =========================================================================
  return (
    <section className={cta.sectionBg}>
      <div className="max-w-5xl mx-auto px-6 text-center space-y-6 relative z-10">
        
        {/* Badge */}
        {content.badge && (
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs ${cta.badgeClass}`}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>{content.badge}</span>
          </div>
        )}

        {/* Headline */}
        {content.headline && (
          <h2 className={cta.headlineFont}>
            {content.headline}
          </h2>
        )}

        {/* Subheadline */}
        {content.subheadline && (
          <p className={cta.subheadlineFont}>
            {content.subheadline}
          </p>
        )}

        {/* Action Buttons */}
        {(content.buttonText || content.secondaryButtonText) && (
          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            {content.buttonText && (
              <Link
                to={content.buttonUrl || '/admissions'}
                className={`inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl text-sm transition transform hover:-translate-y-0.5 ${cta.primaryBtnClass}`}
              >
                <span>{content.buttonText}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {content.secondaryButtonText && (
              <Link
                to={content.secondaryButtonUrl || '/contact'}
                className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm transition backdrop-blur-md ${cta.secondaryBtnClass}`}
              >
                <span>{content.secondaryButtonText}</span>
              </Link>
            )}
          </div>
        )}

      </div>
    </section>
  );
};
