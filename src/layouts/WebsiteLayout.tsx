import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Globe2, ArrowUp } from 'lucide-react';
import { useTenant } from '../tenant/TenantContext';
import { MenuItem } from '../types';
import { MarqueeBar } from '../components/common/MarqueeBar';
import { SitePopupModal } from '../components/common/SitePopupModal';
import { useActiveTemplate } from '../templates/templateRegistry';
import { ConnectionErrorState } from '../UI_Componentes/ui';
import { appendLivePreviewParams, isLivePreviewFrame, isSameOriginMessage } from '../utils/livePreviewBridge';

export const WebsiteLayout: React.FC = () => {
  const { siteConfig, loading, error, errorKind, tenantDomain, refreshConfig } = useTenant();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<Record<string, boolean>>({});
  const [showBackToTop, setShowBackToTop] = useState(false);
  const dropdownTimeoutRef = useRef<any>(null);

  const Template = useActiveTemplate();

  // Preserve live_preview=1&preview=true across menu/link navigations inside the preview iframe
  useEffect(() => {
    if (isLivePreviewFrame()) {
      sessionStorage.setItem('cpe_live_preview_active', '1');
    } else if (
      window.parent !== window &&
      sessionStorage.getItem('cpe_live_preview_active') === '1' &&
      Boolean(localStorage.getItem('college_auth_token')) &&
      !location.search.includes('live_preview=1')
    ) {
      const nextUrl = appendLivePreviewParams(`${location.pathname}${location.search}${location.hash}`);
      navigate(nextUrl, { replace: true });
    }
  }, [location.pathname, location.search, location.hash, navigate]);

  // Refresh tenant site config (menus/submenus) when notified by LiveWebsitePreviewWorkspace
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isSameOriginMessage(event)) return;
      if (event.data?.type === 'CPE_REFRESH_SITE_CONFIG') {
        refreshConfig();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [refreshConfig]);

  // Update browser document title dynamically
  useEffect(() => {
    if (siteConfig) {
      const siteName = siteConfig.settings?.siteName;
      const tenantName = siteConfig.tenant?.name;
      const titleName = (siteName && siteName !== 'KTS Institute of Technology & Management' && siteName !== 'College Dynamic Portal')
        ? siteName
        : (tenantName || siteName);
      if (titleName) {
        document.title = `${titleName} | Official Portal`;
      }
    }
  }, [siteConfig]);

  // Handle cross-page hash navigation & scroll restoration
  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);

    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const scrollToTarget = () => {
        const el = document.getElementById(targetId) || document.querySelector(`[data-section-type="${targetId.toUpperCase()}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      scrollToTarget();
      const timer = setTimeout(scrollToTarget, 300);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  // Back to Top listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 350) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-600 font-medium">Resolving college platform & theme...</p>
      </div>
    );
  }

  if (error || !siteConfig) {
    if (errorKind === 'CONNECTION' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800">
            <ConnectionErrorState
              variant={typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'server'}
              onRetry={refreshConfig}
              retrying={loading}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="max-w-md bg-white p-8 rounded-2xl shadow-xl border border-red-100">
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Globe2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">College Not Found</h2>
          <p className="text-slate-600 text-sm mb-6">
            Domain <strong>{tenantDomain}</strong> is not configured yet.
          </p>
          <div className="flex gap-2 justify-center">
            <a
              href="/"
              className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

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

  // Recursively preserve all active navigation menus & submenus configured by Admin
  const filterMenuItems = (items: MenuItem[]): MenuItem[] => {
    return (items || [])
      .filter((item) => item.isVisible !== false)
      .map((item) => ({
        ...item,
        children: item.children ? filterMenuItems(item.children) : [],
      }));
  };

  const visibleMenus = filterMenuItems(siteConfig.primaryMenu || []);

  return (
    <div className={Template.config.pageContainerClass}>
      {/* 1. Dynamic Top Announcement Marquee Bar */}
      <MarqueeBar marquee={siteConfig?.marquee} />

      {/* 2. Template-Specific Modular Header */}
      <Template.Header
        siteConfig={siteConfig}
        activeDropdown={activeDropdown}
        setActiveDropdown={setActiveDropdown}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
        mobileExpanded={mobileExpanded}
        toggleMobileAccordion={toggleMobileAccordion}
        handleMouseEnter={handleMouseEnter}
        handleMouseLeave={handleMouseLeave}
        visibleMenus={visibleMenus}
      />

      {/* 3. Page Body Route Outlet */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* 4. Template-Specific Modular Mega-Footer */}
      <Template.Footer siteConfig={siteConfig} />

      {/* 5. Floating Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to Top"
          className="fixed bottom-6 right-6 z-50 p-3 rounded-2xl bg-primary text-white shadow-xl shadow-primary/30 hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer border border-white/20 group"
          title="Back to Top"
        >
          <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
        </button>
      )}

      {/* 6. Dynamic Modal Popup / Entry Lightbox Announcement */}
      <SitePopupModal />
    </div>
  );
};
