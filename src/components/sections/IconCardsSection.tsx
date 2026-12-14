import React from 'react';
import { useTemplateTheme } from '../../themes/ThemeContext';
import { getLucideIcon } from '../common/IconPicker';
import { DotGridOverlay } from '../common/SlantedGeometry';

interface IconCardItem {
  title: string;
  description: string;
  icon?: string;
}

interface IconCardsProps {
  content: {
    title?: string;
    subtitle?: string;
    columns?: number;
    items?: IconCardItem[];
    cardVariant?: 'auto' | 'slanted' | 'glass' | 'heritage' | 'modern';
  };
}

export const IconCardsSection: React.FC<IconCardsProps> = ({ content }) => {
  const { templateCode, styles, isArtsAndScience, isUniversity, isTemplate5 } = useTemplateTheme();
  const iconCardStyles = styles.iconCards;
  const isCenterAligned = iconCardStyles.isCentered ?? false;

  const items = content.items && content.items.length > 0 ? content.items : [];
  if (items.length === 0) return null;
  const colClass = content.columns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4';

  const isSlanted = content.cardVariant === 'slanted' || (content.cardVariant !== 'modern' && content.cardVariant !== 'glass' && content.cardVariant !== 'heritage' && isTemplate5);
  const isGlass = content.cardVariant === 'glass' || (content.cardVariant !== 'slanted' && (templateCode === 'DESIGN_3D_GLASS' || templateCode === 'GLASS_3D'));
  const isHeritage = content.cardVariant === 'heritage' || (content.cardVariant !== 'slanted' && content.cardVariant !== 'glass' && (isArtsAndScience || isUniversity || templateCode === 'ARTS_SCIENCE_MODERN' || templateCode === 'UNIVERSITY_MODERN'));

  const renderIcon = (name?: string) => {
    const IconComp = getLucideIcon(name);
    return <IconComp className="w-6 h-6 stroke-[2]" />;
  };

  return (
    <section className={`py-16 transition-colors relative overflow-hidden ${
      isSlanted
        ? 'bg-slate-100/90 dark:bg-slate-950 py-20'
        : isGlass
        ? 'bg-gradient-to-b from-slate-50 via-sky-50/20 to-slate-50 dark:from-slate-950 dark:to-slate-950'
        : isHeritage
        ? 'bg-[#fbf9f5] dark:bg-stone-950 border-y border-amber-900/10'
        : iconCardStyles.sectionBg || 'bg-white dark:bg-slate-900'
    }`}>
      {/* Background Matrix Texture for Slanted */}
      {isSlanted && (
        <DotGridOverlay dotColor="#134975" dotSize={1.1} gap={18} opacity={0.06} />
      )}

      <div className="max-w-screen-2xl mx-auto px-6 sm:px-10 lg:px-16 relative z-10">
        {(content.title || content.subtitle) && (
          <div className={`${isCenterAligned || isSlanted ? 'text-center max-w-2xl mx-auto' : 'text-left max-w-2xl'} mb-14 space-y-2`}>
            {isSlanted && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black uppercase tracking-widest -skew-x-12 bg-[#134975] text-amber-300 border border-amber-400/30 shadow-xs mb-1">
                <span className="skew-x-12">Core Highlights</span>
              </div>
            )}
            {content.title && (
              <h2 className={`text-3xl font-black tracking-tight ${
                isHeritage ? 'font-serif text-amber-950 dark:text-amber-100' : 'text-slate-900 dark:text-white'
              }`}>
                {content.title}
              </h2>
            )}
            {content.subtitle && (
              <p className={`text-sm ${
                isHeritage ? 'font-serif text-stone-600 dark:text-stone-400' : 'text-slate-600 dark:text-slate-400'
              }`}>
                {content.subtitle}
              </p>
            )}
          </div>
        )}

        <div className={`grid grid-cols-1 md:grid-cols-2 ${colClass} gap-8`}>
          {items.map((it, idx) => {
            // 1. Slanted Parallelogram Icon Card
            if (isSlanted) {
              return (
                <div
                  key={idx}
                  className="group relative flex flex-col justify-between pt-10 pb-6 px-6 transition-all duration-300 cursor-pointer"
                >
                  <div className="absolute inset-0 -skew-x-12 transform bg-white dark:bg-slate-900 rounded-sm shadow-md transition-all duration-300 group-hover:shadow-2xl group-hover:-translate-y-2 border border-slate-200 dark:border-slate-800 group-hover:border-amber-400 overflow-hidden">
                    <DotGridOverlay dotColor="#134975" dotSize={1.1} gap={15} opacity={0.06} />
                  </div>

                  <div className="relative -mt-14 mb-4 -skew-x-12 transform bg-[#134975] text-white px-5 py-3 shadow-md transition-transform duration-300 group-hover:-translate-y-2 border border-amber-400/40 w-fit mx-auto">
                    <div className="skew-x-12 text-amber-300 flex items-center justify-center">
                      {renderIcon(it.icon)}
                    </div>
                  </div>

                  <div className="relative z-10 text-center flex-1 flex flex-col justify-between space-y-2 px-2">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-[#134975] dark:group-hover:text-amber-300 transition-colors">
                      {it.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {it.description}
                    </p>
                    <div className="pt-2">
                      <div className="w-8 h-1 bg-amber-400/80 group-hover:w-16 group-hover:bg-amber-500 transition-all duration-300 -skew-x-12 mx-auto" />
                    </div>
                  </div>
                </div>
              );
            }

            // 2. Glassmorphism Icon Card
            if (isGlass) {
              return (
                <div
                  key={idx}
                  className="p-6 rounded-3xl backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border border-white/60 dark:border-white/10 shadow-lg hover:shadow-2xl transition duration-300 space-y-3 hover:-translate-y-1 relative overflow-hidden group"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent opacity-60" />
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200/60 dark:border-sky-800 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-xs group-hover:scale-110 transition duration-300">
                    {renderIcon(it.icon)}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-600 transition">
                    {it.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {it.description}
                  </p>
                </div>
              );
            }

            // 3. Heritage Framed Icon Card
            if (isHeritage) {
              return (
                <div
                  key={idx}
                  className="p-1 rounded-sm bg-amber-50/40 dark:bg-stone-900/50 border-2 border-amber-900/20 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
                >
                  <div className="bg-white dark:bg-stone-900 border border-amber-900/15 p-5 space-y-3 h-full relative">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700" />
                    <div className="w-11 h-11 rounded-sm bg-amber-100 text-amber-900 border border-amber-300 flex items-center justify-center shadow-xs">
                      {renderIcon(it.icon)}
                    </div>
                    <h3 className="text-base font-bold font-serif text-stone-900 dark:text-amber-100">
                      {it.title}
                    </h3>
                    <p className="text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed">
                      {it.description}
                    </p>
                  </div>
                </div>
              );
            }

            // 4. Default Clean Modern Icon Card
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:shadow-lg transition duration-300 space-y-3 border-l-4 border-l-blue-600"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-blue-600">
                  {renderIcon(it.icon)}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {it.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {it.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
