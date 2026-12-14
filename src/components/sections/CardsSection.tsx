import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Award } from 'lucide-react';
import { useTemplateTheme } from '../../themes/ThemeContext';
import { getLucideIcon } from '../common/IconPicker';
import { DotGridOverlay } from '../common/SlantedGeometry';

interface CardItem {
  title: string;
  description?: string;
  desc?: string;
  imageUrl?: string;
  linkUrl?: string;
  badge?: string;
  icon?: string;
}

interface CardsProps {
  content: {
    title?: string;
    subtitle?: string;
    columns?: number;
    cards?: CardItem[];
    cardVariant?: 'auto' | 'slanted' | 'glass' | 'heritage' | 'modern';
  };
}

export const CardsSection: React.FC<CardsProps> = ({ content }) => {
  const { templateCode, styles, isArtsAndScience, isUniversity, isTemplate5 } = useTemplateTheme();
  const cardStyles = styles.cards;
  const isCenterAligned = cardStyles.isCentered ?? false;

  const rawCards = content.cards && content.cards.length > 0 ? content.cards : (content as any).items;
  const cards: CardItem[] = Array.isArray(rawCards) ? rawCards : [];
  if (cards.length === 0) return null;

  // Resolve effective variant
  let resolvedVariant = content.cardVariant && content.cardVariant !== 'auto' ? content.cardVariant : 'auto';
  if (resolvedVariant === 'auto') {
    if (isTemplate5) {
      resolvedVariant = 'slanted';
    } else if (templateCode === 'DESIGN_3D_GLASS' || templateCode === 'GLASS_3D') {
      resolvedVariant = 'glass';
    } else if (isArtsAndScience || isUniversity || templateCode === 'ARTS_SCIENCE_MODERN' || templateCode === 'UNIVERSITY_MODERN') {
      resolvedVariant = 'heritage';
    } else {
      resolvedVariant = 'modern';
    }
  }

  const colClass = content.columns === 4 ? 'lg:grid-cols-4' : content.columns === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3';

  return (
    <section className={`py-16 transition-colors relative overflow-hidden ${
      resolvedVariant === 'slanted'
        ? 'bg-slate-100/80 dark:bg-slate-950 py-20'
        : resolvedVariant === 'glass'
        ? 'bg-gradient-to-b from-slate-50 via-sky-50/30 to-slate-50 dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950'
        : resolvedVariant === 'heritage'
        ? 'bg-[#fbf9f5] dark:bg-stone-950 border-y border-amber-900/10'
        : 'bg-slate-50 dark:bg-slate-950'
    }`}>
      {/* Background Ambience */}
      {resolvedVariant === 'slanted' && (
        <>
          <DotGridOverlay dotColor="#134975" dotSize={1.2} gap={18} opacity={0.06} />
          {/* Subtle architectural angled accent plate on section edge */}
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-24 w-96 h-96 -skew-x-12 bg-gradient-to-br from-[#134975]/10 to-transparent pointer-events-none rounded-3xl"
          />
        </>
      )}

      {resolvedVariant === 'heritage' && (
        <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(#854d0e_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
      )}

      <div className="max-w-screen-2xl mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
        {/* Section Header */}
        {(content.title || content.subtitle) && (
          <div className={`${isCenterAligned || resolvedVariant === 'slanted' ? 'text-center max-w-3xl mx-auto' : 'text-left max-w-3xl'} mb-14 space-y-3`}>
            {resolvedVariant === 'slanted' && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black uppercase tracking-widest -skew-x-12 bg-[#134975] text-amber-300 border border-amber-400/30 shadow-xs mb-1">
                <span className="skew-x-12 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Programmes & Pillars</span>
                </span>
              </div>
            )}

            {resolvedVariant === 'heritage' && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300/80 mb-1">
                <Award className="w-3.5 h-3.5 text-amber-700" />
                <span>Distinguished Faculty & Pillars</span>
              </div>
            )}

            {content.title && (
              <h2 className={`text-3xl sm:text-4xl font-black tracking-tight ${
                resolvedVariant === 'heritage'
                  ? 'font-serif text-amber-950 dark:text-amber-100'
                  : 'text-slate-900 dark:text-white'
              } ${cardStyles.headingFont}`}>
                {content.title}
              </h2>
            )}

            {content.subtitle && (
              <p className={`text-sm sm:text-base leading-relaxed ${
                resolvedVariant === 'heritage'
                  ? 'text-stone-600 dark:text-stone-400 font-serif'
                  : 'text-slate-600 dark:text-slate-400'
              }`}>
                {content.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Dynamic Polymorphic Cards Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 ${colClass} gap-8 lg:gap-10`}>
          {cards.map((c, i) => {
            const desc = c.description || c.desc;
            const CardIcon = c.icon ? getLucideIcon(c.icon) : null;

            // =========================================================================
            // VARIANT 1: SLANTED PARALLELOGRAM 3D GEOMETRY (Matching Reference Image)
            // =========================================================================
            if (resolvedVariant === 'slanted') {
              return (
                <div
                  key={i}
                  className="group relative flex flex-col justify-between pt-12 pb-7 px-6 transition-all duration-300 cursor-pointer"
                >
                  {/* Slanted Parallelogram Plate */}
                  <div className="absolute inset-0 -skew-x-12 transform bg-white dark:bg-slate-900 rounded-sm shadow-md transition-all duration-300 group-hover:shadow-2xl group-hover:-translate-y-2 border border-slate-200 dark:border-slate-800 group-hover:border-amber-400 overflow-hidden">
                    {/* Inner Dot Grid Texture */}
                    <DotGridOverlay dotColor="#134975" dotSize={1.1} gap={15} opacity={0.06} />
                  </div>

                  {/* Floating Angled Icon Badge (User Ref Navy Accent) */}
                  <div className="relative -mt-16 mb-5 -skew-x-12 transform bg-[#134975] text-white px-7 py-4 shadow-lg transition-transform duration-300 group-hover:-translate-y-2 border border-amber-400/40 w-fit mx-auto">
                    <div className="skew-x-12 transform text-amber-300 flex items-center justify-center">
                      {CardIcon ? <CardIcon className="w-6 h-6 stroke-[2.2]" /> : <Sparkles className="w-6 h-6" />}
                    </div>
                  </div>

                  {/* Counter-skewed Content */}
                  <div className="relative z-10 text-center flex-1 flex flex-col justify-between space-y-3 px-2">
                    {c.imageUrl && (
                      <div className="relative h-40 overflow-hidden rounded-sm -skew-x-12 mb-3 border border-slate-200">
                        <img
                          src={c.imageUrl}
                          alt={c.title}
                          className="w-full h-full object-cover skew-x-12 scale-110 group-hover:scale-125 transition duration-500"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      {c.badge && (
                        <span className="inline-block px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider -skew-x-12 bg-amber-100 text-amber-950 border border-amber-300">
                          <span className="inline-block skew-x-12">{c.badge}</span>
                        </span>
                      )}
                      <h3 className="text-xl font-black text-slate-900 dark:text-white group-hover:text-[#134975] dark:group-hover:text-amber-300 transition-colors">
                        {c.title}
                      </h3>
                      {desc && (
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {desc}
                        </p>
                      )}
                    </div>

                    {/* Bottom Golden Accent Indicator */}
                    <div className="pt-3">
                      <div className="w-10 h-1 bg-amber-400/80 group-hover:w-20 group-hover:bg-amber-500 transition-all duration-300 -skew-x-12 mx-auto mb-2" />
                      {c.linkUrl && (
                        <Link
                          to={c.linkUrl}
                          className="inline-flex items-center gap-1.5 text-xs font-black text-[#134975] dark:text-amber-300 group-hover:underline uppercase tracking-wider"
                        >
                          <span>Explore Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            }

            // =========================================================================
            // VARIANT 2: FROSTED GLASSMORPHISM (Template 6 Style)
            // =========================================================================
            if (resolvedVariant === 'glass') {
              return (
                <div
                  key={i}
                  className="group relative backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 rounded-3xl p-7 border border-white/60 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:shadow-[0_20px_40px_rgba(37,99,235,0.12)] transition-all duration-300 flex flex-col justify-between hover:-translate-y-1.5 overflow-hidden"
                >
                  {/* Subtle Specular Glow Highlight */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

                  <div className="space-y-4">
                    {c.imageUrl ? (
                      <div className="relative h-44 rounded-2xl overflow-hidden shadow-inner">
                        <img
                          src={c.imageUrl}
                          alt={c.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        {c.badge && (
                          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md bg-white/80 dark:bg-slate-900/80 text-sky-700 dark:text-sky-300 border border-white/50 shadow-xs">
                            {c.badge}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/60 dark:border-sky-800 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-xs group-hover:scale-110 transition duration-300">
                          {CardIcon ? <CardIcon className="w-6 h-6 stroke-[2]" /> : <Sparkles className="w-6 h-6" />}
                        </div>
                        {c.badge && (
                          <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-md bg-sky-100/70 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 border border-sky-200/50">
                            {c.badge}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                        {c.title}
                      </h3>
                      {desc && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {desc}
                        </p>
                      )}
                    </div>
                  </div>

                  {c.linkUrl && (
                    <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800">
                      <Link
                        to={c.linkUrl}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 group-hover:translate-x-1 transition"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            }

            // =========================================================================
            // VARIANT 3: HERITAGE ACADEMIC / FRAMED (Template 2 & 4 Style)
            // =========================================================================
            if (resolvedVariant === 'heritage') {
              return (
                <div
                  key={i}
                  className="group relative bg-amber-50/40 dark:bg-stone-900/50 p-1.5 rounded-sm border-2 border-amber-900/20 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div className="bg-white dark:bg-stone-900 border border-amber-900/15 p-6 flex-1 flex flex-col justify-between relative overflow-hidden">
                    {/* Top Gold Accent Bar */}
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700" />

                    <div className="space-y-4">
                      {c.imageUrl ? (
                        <div className="relative h-44 overflow-hidden border border-amber-900/10 mb-3">
                          <img
                            src={c.imageUrl}
                            alt={c.title}
                            className="w-full h-full object-cover sepia-[0.15] group-hover:sepia-0 group-hover:scale-105 transition duration-500"
                          />
                          {c.badge && (
                            <span className="absolute top-2 left-2 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-900 text-amber-100">
                              {c.badge}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="w-12 h-12 rounded-sm bg-amber-100 text-amber-900 border border-amber-300 flex items-center justify-center shadow-xs">
                            {CardIcon ? <CardIcon className="w-6 h-6 stroke-[2]" /> : <Award className="w-6 h-6" />}
                          </div>
                          {c.badge && (
                            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                              {c.badge}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="space-y-2">
                        <h3 className="text-xl font-bold font-serif text-stone-900 dark:text-amber-100 group-hover:text-amber-800 transition-colors">
                          {c.title}
                        </h3>
                        {desc && (
                          <p className="text-xs text-stone-600 dark:text-stone-400 font-serif leading-relaxed">
                            {desc}
                          </p>
                        )}
                      </div>
                    </div>

                    {c.linkUrl && (
                      <div className="pt-4 mt-3 border-t border-amber-900/10">
                        <Link
                          to={c.linkUrl}
                          className="inline-flex items-center gap-1.5 text-xs font-bold font-serif text-amber-800 dark:text-amber-300 group-hover:translate-x-1 transition"
                        >
                          <span>Discover Program</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // =========================================================================
            // VARIANT 4: CLEAN MODERN ENGINEERING (Template 1 Standard)
            // =========================================================================
            return (
              <div
                key={i}
                className="group relative bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-xs hover:shadow-xl border border-slate-200 dark:border-slate-800 border-l-4 border-l-blue-600 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1"
              >
                <div>
                  {c.imageUrl ? (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={c.imageUrl}
                        alt={c.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      {c.badge && (
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-900/90 text-white border border-slate-700">
                          {c.badge}
                        </span>
                      )}
                    </div>
                  ) : CardIcon ? (
                    <div className="p-6 pb-0 flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 text-blue-600 flex items-center justify-center shadow-xs group-hover:scale-110 transition duration-300">
                        <CardIcon className="w-6 h-6 stroke-[2]" />
                      </div>
                      {c.badge && (
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                          {c.badge}
                        </span>
                      )}
                    </div>
                  ) : null}

                  <div className="p-6 space-y-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition">
                      {c.title}
                    </h3>
                    {desc && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {desc}
                      </p>
                    )}
                  </div>
                </div>

                {c.linkUrl && (
                  <div className="p-6 pt-0">
                    <Link
                      to={c.linkUrl}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
