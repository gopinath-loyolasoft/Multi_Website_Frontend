import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getTemplatePackage } from '../../templates/templateRegistry';
import { SlideItem, HighlightCardItem } from '../../templates/contracts/HeroTypes';
import {
  buildDemoSiteConfig,
  normalizePreviewCode,
  resolvePreviewThemeSpec,
  PREVIEW_BANNER_IMAGES,
  DEMO_STATS,
  DEMO_DEPARTMENTS,
  DEMO_NEWS,
  DEMO_EVENTS,
} from './templatePreviewData';

const DEMO_PILLARS = ['Expert Faculty', 'Modern Labs', 'Global Placements'];
const HERO_CARD_ITEMS: HighlightCardItem[] = [
  { title: 'Ranked Among Top Colleges', desc: 'Accredited programs with proven student outcomes.' },
  { title: 'Modern Labs & Smart Classrooms', desc: 'Hands-on learning with industry-grade equipment.' },
  { title: 'Strong Placement Record', desc: 'Over 96% of graduates placed every year.' },
];

export const TemplatePreviewPage: React.FC = () => {
  const { templateCode } = useParams<{ templateCode: string }>();
  const navigate = useNavigate();

  const normalizedCode = normalizePreviewCode(templateCode);
  const pkg = useMemo(() => getTemplatePackage(normalizedCode), [normalizedCode]);
  const themeSpec = resolvePreviewThemeSpec(normalizedCode);
  const siteConfig = useMemo(() => buildDemoSiteConfig(normalizedCode), [normalizedCode]);
  const styles = pkg.themeStyles;
  const config = pkg.config;

  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;

  // Header navigation state
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<Record<string, boolean>>({});
  const dropdownTimeoutRef = useRef<any>(null);

  // Hero slider state
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: SlideItem[] = useMemo(() => {
    const images = PREVIEW_BANNER_IMAGES[normalizedCode] || ['/assets/templates/common/campus_default.svg'];
    const banners = siteConfig.banners || [];
    return banners.map((b: any, index: number) => ({
      imageUrl: images[index % images.length],
      headline: b.title,
      caption: b.subtitle,
      badge: b.badge,
      buttonText: b.ctaText,
      buttonUrl: b.ctaUrl,
      secondaryButtonText: b.secondaryCtaText,
      secondaryButtonUrl: b.secondaryCtaUrl,
      pillars: DEMO_PILLARS,
    }));
  }, [normalizedCode, siteConfig]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  // Reset header/hero state when the template changes
  useEffect(() => {
    setActiveDropdown(null);
    setMobileOpen(false);
    setMobileExpanded({});
    setCurrentSlide(0);
  }, [normalizedCode]);

  const handleMouseEnter = (key: string) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setActiveDropdown(key);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  const toggleMobileAccordion = (key: string) => {
    setMobileExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Stop link clicks from leaving the preview page.
  const handlePreviewClickCapture = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest?.('a');
    if (anchor) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const visibleMenus = (siteConfig.primaryMenu || []).filter((item) => item.isVisible !== false);

  const previewVars = {
    '--primary-color': themeSpec.configuration.primaryColor,
    '--color-primary': themeSpec.configuration.primaryColor,
    '--secondary-color': themeSpec.configuration.secondaryColor,
    '--color-secondary': themeSpec.configuration.secondaryColor,
    '--accent-color': themeSpec.configuration.accentColor,
    '--font-family': themeSpec.configuration.fontFamily,
    '--font-heading': themeSpec.headingFont,
    '--card-radius': themeSpec.cardRadius,
  } as React.CSSProperties;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* Standalone top bar (shown only when the page is not inside the preview modal) */}
      {!isEmbedded && (
        <div className="sticky top-0 z-[60] bg-slate-950 text-white px-4 py-2.5 flex items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/superadmin/templates')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Templates</span>
            </button>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
              Preview Mode
            </span>
            <span className="text-xs font-bold truncate">{config.displayName}</span>
          </div>
          <span className="text-[11px] text-slate-400 hidden sm:block shrink-0">
            Demo data only. No college data is changed.
          </span>
        </div>
      )}

      {/* Template preview surface */}
      <div
        data-template={normalizedCode}
        style={previewVars}
        className={`relative flex-1 flex flex-col ${config.pageContainerClass}`}
        onClickCapture={handlePreviewClickCapture}
      >
        {/* Template Header */}
        <pkg.Header
          siteConfig={siteConfig}
          activeDropdown={activeDropdown}
          setActiveDropdown={setActiveDropdown}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          mobileExpanded={mobileExpanded}
          toggleMobileAccordion={toggleMobileAccordion}
          handleMouseEnter={handleMouseEnter}
          handleMouseLeave={handleMouseLeave}
          visibleMenus={visibleMenus}
        />

        <main className="flex-1">
          {/* Template Hero */}
          <pkg.Hero
            slides={slides}
            currentSlide={currentSlide}
            onSelectSlide={(index) => setCurrentSlide(index)}
            onPrevSlide={() => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
            onNextSlide={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
            showArrows={slides.length > 1}
            showDots={slides.length > 1}
            showRightCard={true}
            cardTitle="Why Choose Sunrise?"
            cardSubtitle={siteConfig.tenant.name}
            cardBadge="Top Ranked"
            cardItems={HERO_CARD_ITEMS}
            cardPrimaryButtonText="Apply Now"
            cardPrimaryButtonUrl="/admissions"
            cardSecondaryButtonText="Explore Programs"
            cardSecondaryButtonUrl="/courses"
            pillars={DEMO_PILLARS}
          />

          {/* Statistics Section */}
          <section className={`relative overflow-hidden ${styles.statistics.sectionBg}`}>
            <div className="absolute inset-0 pointer-events-none" style={styles.statistics.bgPatternOverlay} />
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
              <div className={`mb-6 space-y-2 ${styles.statistics.headerAlignment}`}>
                <div className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${styles.statistics.headerBadge}`}>
                  <span>Campus at a Glance</span>
                </div>
                <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${styles.statistics.headerTitleFont}`}>
                  Excellence in Numbers
                </h2>
                <p className={`text-xs sm:text-sm ${styles.statistics.headerSubtitleFont}`}>
                  Key metrics from our campus community.
                </p>
              </div>

              <div className={styles.statistics.cardContainer}>
                {DEMO_STATS.map((stat) => (
                  <div key={stat.label} className={styles.statistics.cardBg}>
                    <div className={styles.statistics.iconBox}>
                      <span className="text-lg leading-none" aria-hidden="true">{stat.icon}</span>
                    </div>
                    <div className={`${styles.statistics.valueFont} flex items-baseline`}>
                      <span>{stat.value}</span>
                      <span className={styles.statistics.suffixFont}>{stat.suffix}</span>
                    </div>
                    <div className={`${styles.statistics.labelFont} mt-1`}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Departments Section */}
          <section className={`relative overflow-hidden ${styles.departments.sectionBg}`}>
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <div className={`inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${styles.departments.sectionHeaderBadge}`}>
                    {styles.departments.defaultBadgeText || 'Academic Divisions'}
                  </div>
                  <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${styles.departments.headingFont}`}>
                    {styles.departments.defaultTitle || 'Departments & Academic Schools'}
                  </h2>
                  <p className={`text-xs sm:text-sm ${styles.departments.subtitleFont}`}>
                    {styles.departments.defaultSubtitle || 'Explore our academic departments and their programs.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {DEMO_DEPARTMENTS.map((dept) => (
                  <div
                    key={dept.short}
                    className={`${styles.departments.cardHover} ${styles.departments.cardBg} ${styles.departments.cardBorder}`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black ${styles.departments.iconBg}`}>
                        {dept.short}
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${styles.departments.tagBadge}`}>
                        Department
                      </span>
                    </div>
                    <h3 className="text-base font-black mb-1.5 leading-snug">{dept.name}</h3>
                    <p className="text-xs leading-relaxed opacity-80">{dept.desc}</p>
                    <div className={`mt-4 text-xs ${styles.departments.accentText}`}>
                      Explore Department →
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* News Section */}
          <section className={`relative overflow-hidden ${styles.news.sectionBg}`}>
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <div className={`inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${styles.news.sectionHeaderBadge}`}>
                    {styles.news.defaultBadgeText || 'Campus News'}
                  </div>
                  <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${styles.news.headingFont}`}>
                    {styles.news.defaultTitle || 'Latest News & Announcements'}
                  </h2>
                  <p className={`text-xs sm:text-sm ${styles.news.subtitleFont}`}>
                    {styles.news.defaultSubtitle || 'Stay updated with campus news and updates.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {DEMO_NEWS.map((item) => (
                  <div
                    key={item.title}
                    className={`${styles.news.cardHover} ${styles.news.cardBg} ${styles.news.cardBorder} overflow-hidden`}
                  >
                    <div className={`h-1.5 ${styles.news.cardTopAccent || ''}`} />
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded ${styles.news.datePill}`}>{item.date}</span>
                        <span className={`px-2 py-0.5 rounded ${styles.news.tagBadge}`}>{item.tag}</span>
                      </div>
                      <h3 className="text-base font-black leading-snug">{item.title}</h3>
                      <p className="text-xs leading-relaxed opacity-80">{item.summary}</p>
                      <div className={`text-xs pt-1 ${styles.news.accentText}`}>Read More →</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Events Section */}
          <section className={`relative overflow-hidden ${styles.events.sectionBg}`}>
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <div className={`inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${styles.events.sectionHeaderBadge}`}>
                    {styles.events.defaultBadgeText || 'Campus Events'}
                  </div>
                  <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${styles.events.headingFont}`}>
                    {styles.events.defaultTitle || 'Upcoming Events & Activities'}
                  </h2>
                  <p className={`text-xs sm:text-sm ${styles.events.subtitleFont}`}>
                    Workshops, seminars, sports, and campus celebrations.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {DEMO_EVENTS.map((event) => (
                  <div
                    key={event.title}
                    className={`${styles.events.cardHover} ${styles.events.cardBg} ${styles.events.cardBorder}`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`px-2.5 py-1.5 rounded-lg text-center leading-tight ${styles.events.dateBadge}`}>
                        <div className="text-sm font-black">{event.date.split(' ')[0]}</div>
                        <div className="text-[10px] font-bold uppercase">{event.date.split(' ')[1]}</div>
                      </div>
                      <div className="text-[11px] font-semibold opacity-70">{event.time}</div>
                    </div>
                    <h3 className="text-sm font-black leading-snug mb-1">{event.title}</h3>
                    <p className="text-xs opacity-75 mb-3">{event.venue}</p>
                    <div className={`text-xs ${styles.events.accentText}`}>View Details →</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* Template Footer */}
        <pkg.Footer siteConfig={siteConfig} />
      </div>
    </div>
  );
};

export default TemplatePreviewPage;
