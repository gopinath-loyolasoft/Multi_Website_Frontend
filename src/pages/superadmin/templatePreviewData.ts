import { SiteConfig, ThemeConfig, MenuItem } from '../../types';

export interface PreviewThemeSpec {
  code: string;
  name: string;
  configuration: ThemeConfig;
  cardRadius: string;
  headingFont: string;
}

// One-to-one color and font spec for each template package.
// These match the live site defaults in ThemeContext.
export const PREVIEW_THEME_SPECS: Record<string, PreviewThemeSpec> = {
  ENGINEERING_MODERN: {
    code: 'THEME_BLUE',
    name: 'Blueprint Royal Blue',
    configuration: {
      themeName: 'Blueprint Royal Blue',
      primaryColor: '#1e40af',
      secondaryColor: '#f59e0b',
      accentColor: '#3b82f6',
      fontFamily: "'Outfit', 'Inter', system-ui, -apple-system, sans-serif",
      badgeText: 'Engineering & High-Tech Portal',
    },
    cardRadius: '0.75rem',
    headingFont: "'Outfit', 'Inter', sans-serif",
  },
  ARTS_SCIENCE_MODERN: {
    code: 'THEME_GOLD',
    name: 'Heritage Gold & Maroon',
    configuration: {
      themeName: 'Heritage Gold & Maroon',
      primaryColor: '#991b1b',
      secondaryColor: '#d97706',
      accentColor: '#b45309',
      fontFamily: "'Merriweather', 'Georgia', serif",
      badgeText: 'Arts & Science Modern Portal',
    },
    cardRadius: '0.5rem',
    headingFont: "'Playfair Display', 'Georgia', serif",
  },
  MEDICAL_MODERN: {
    code: 'THEME_TEAL',
    name: 'Clinical Teal & Cyan',
    configuration: {
      themeName: 'Clinical Teal & Cyan',
      primaryColor: '#0f766e',
      secondaryColor: '#06b6d4',
      accentColor: '#14b8a6',
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      badgeText: 'Medical & Healthcare Portal',
    },
    cardRadius: '1.25rem',
    headingFont: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  UNIVERSITY_MODERN: {
    code: 'THEME_CRIMSON',
    name: 'Oxford Crimson & Navy',
    configuration: {
      themeName: 'Oxford Crimson & Navy',
      primaryColor: '#881337',
      secondaryColor: '#1e3a8a',
      accentColor: '#be123c',
      fontFamily: "'Outfit', system-ui, sans-serif",
      badgeText: 'University & Multi-Faculty Portal',
    },
    cardRadius: '0.625rem',
    headingFont: "'Lora', 'Playfair Display', serif",
  },
  SALESIAN_SLANTED: {
    code: 'THEME_SLANTED_NAVY',
    name: '3D Slanted Navy & Gold',
    configuration: {
      themeName: '3D Slanted Navy & Gold',
      primaryColor: '#134975',
      secondaryColor: '#e5a912',
      accentColor: '#3b82f6',
      fontFamily: "'Outfit', sans-serif",
      badgeText: '3D Slanted Design Portal',
    },
    cardRadius: '1rem',
    headingFont: "'Outfit', sans-serif",
  },
  DESIGN_3D_GLASS: {
    code: 'THEME_CYBER_GLASS',
    name: '3D Holographic Aurora Glass',
    configuration: {
      themeName: '3D Holographic Aurora Glass',
      primaryColor: '#0891b2',
      secondaryColor: '#8b5cf6',
      accentColor: '#06b6d4',
      fontFamily: "'Outfit', sans-serif",
      badgeText: '3D Glassmorphism Portal',
    },
    cardRadius: '1.5rem',
    headingFont: "'Outfit', sans-serif",
  },
  DESIGN_3D_ISOMETRIC: {
    code: 'THEME_TACTILE_VOXEL',
    name: '3D Isometric Tactile Ochre',
    configuration: {
      themeName: '3D Isometric Tactile Ochre',
      primaryColor: '#d97706',
      secondaryColor: '#0f172a',
      accentColor: '#f59e0b',
      fontFamily: "'Outfit', sans-serif",
      badgeText: '3D Isometric Portal',
    },
    cardRadius: '0.75rem',
    headingFont: "'Outfit', sans-serif",
  },
  DESIGN_3D_KINETIC: {
    code: 'THEME_KINETIC_NEON',
    name: '3D Kinetic Ultraviolet & Rose',
    configuration: {
      themeName: '3D Kinetic Ultraviolet & Rose',
      primaryColor: '#e11d48',
      secondaryColor: '#7c3aed',
      accentColor: '#f43f5e',
      fontFamily: "'Outfit', sans-serif",
      badgeText: '3D Kinetic Perspective Portal',
    },
    cardRadius: '1.25rem',
    headingFont: "'Outfit', sans-serif",
  },
  DESIGN_3D_NEUMORPHIC: {
    code: 'THEME_SOFT_NEUMORPHIC',
    name: '3D Neumorphic Soft Slate & Teal',
    configuration: {
      themeName: '3D Neumorphic Soft Slate & Teal',
      primaryColor: '#0d9488',
      secondaryColor: '#334155',
      accentColor: '#14b8a6',
      fontFamily: "'Outfit', sans-serif",
      badgeText: '3D Neumorphic Portal',
    },
    cardRadius: '1.75rem',
    headingFont: "'Outfit', sans-serif",
  },
};

const CODE_ALIASES: Record<string, string> = {
  ENGINEERING: 'ENGINEERING_MODERN',
  TEMPLATE1: 'ENGINEERING_MODERN',
  TEMPLATE_1: 'ENGINEERING_MODERN',
  ARTS_SCIENCE: 'ARTS_SCIENCE_MODERN',
  TEMPLATE2: 'ARTS_SCIENCE_MODERN',
  TEMPLATE_2: 'ARTS_SCIENCE_MODERN',
  MEDICAL: 'MEDICAL_MODERN',
  TEMPLATE3: 'MEDICAL_MODERN',
  TEMPLATE_3: 'MEDICAL_MODERN',
  UNIVERSITY: 'UNIVERSITY_MODERN',
  TEMPLATE4: 'UNIVERSITY_MODERN',
  TEMPLATE_4: 'UNIVERSITY_MODERN',
  DESIGN_3D_MODERN: 'SALESIAN_SLANTED',
  '3D_DESIGN': 'SALESIAN_SLANTED',
  SALESIAN: 'SALESIAN_SLANTED',
  TEMPLATE5: 'SALESIAN_SLANTED',
  TEMPLATE_5: 'SALESIAN_SLANTED',
  GLASS_3D: 'DESIGN_3D_GLASS',
  TEMPLATE6: 'DESIGN_3D_GLASS',
  TEMPLATE_6: 'DESIGN_3D_GLASS',
  ISOMETRIC_3D: 'DESIGN_3D_ISOMETRIC',
  TEMPLATE7: 'DESIGN_3D_ISOMETRIC',
  TEMPLATE_7: 'DESIGN_3D_ISOMETRIC',
  KINETIC_3D: 'DESIGN_3D_KINETIC',
  TEMPLATE8: 'DESIGN_3D_KINETIC',
  TEMPLATE_8: 'DESIGN_3D_KINETIC',
  NEUMORPHIC_3D: 'DESIGN_3D_NEUMORPHIC',
  TEMPLATE9: 'DESIGN_3D_NEUMORPHIC',
  TEMPLATE_9: 'DESIGN_3D_NEUMORPHIC',
};

export const normalizePreviewCode = (code?: string | null): string => {
  const raw = (code || '').trim().toUpperCase();
  if (!raw) return 'ENGINEERING_MODERN';
  const alias = CODE_ALIASES[raw] || raw;
  return PREVIEW_THEME_SPECS[alias] ? alias : 'ENGINEERING_MODERN';
};

export const resolvePreviewThemeSpec = (templateCode?: string | null): PreviewThemeSpec => {
  return PREVIEW_THEME_SPECS[normalizePreviewCode(templateCode)];
};

// Banner images for hero preview slides.
export const PREVIEW_BANNER_IMAGES: Record<string, string[]> = {
  ENGINEERING_MODERN: [
    '/assets/templates/engineering/banner1.svg',
    '/assets/templates/engineering/banner2.svg',
  ],
  ARTS_SCIENCE_MODERN: [
    '/assets/templates/arts/banner1.svg',
    '/assets/templates/arts/banner2.svg',
  ],
  MEDICAL_MODERN: [
    '/assets/templates/medical/banner1.svg',
    '/assets/templates/medical/banner2.svg',
  ],
  UNIVERSITY_MODERN: [
    '/assets/templates/common/campus_default.svg',
  ],
  SALESIAN_SLANTED: [
    '/assets/templates/common/campus_default.svg',
  ],
};

export const DEMO_COLLEGE_NAME = 'Sunrise Institute of Science & Technology';

export const DEMO_STATS = [
  { label: 'Active Students', value: '8,400', suffix: '+', icon: '🎓' },
  { label: 'Degree Programs', value: '42', suffix: '+', icon: '📚' },
  { label: 'Faculty Mentors', value: '320', suffix: '+', icon: '👩‍🏫' },
  { label: 'Placement Rate', value: '96.4', suffix: '%', icon: '💼' },
];

export const DEMO_DEPARTMENTS = [
  {
    name: 'Computer Science & Engineering',
    short: 'CSE',
    desc: 'Artificial intelligence, cyber security, cloud computing, and data engineering.',
  },
  {
    name: 'Electronics & Communication',
    short: 'ECE',
    desc: 'VLSI design, embedded systems, communication networks, and robotics.',
  },
  {
    name: 'Commerce & Management',
    short: 'COM',
    desc: 'Accounting, banking, finance, business analytics, and entrepreneurship.',
  },
  {
    name: 'Physical & Life Sciences',
    short: 'SCI',
    desc: 'Physics, chemistry, biotechnology, and environmental research.',
  },
  {
    name: 'Arts & Humanities',
    short: 'ART',
    desc: 'Literature, history, psychology, media, and public administration.',
  },
  {
    name: 'Applied Mathematics',
    short: 'MTH',
    desc: 'Statistics, computational methods, and mathematical modelling.',
  },
];

export const DEMO_NEWS = [
  {
    title: 'Admissions Open for the 2026-27 Academic Session',
    date: '10 Dec 2026',
    tag: 'Admissions',
    summary: 'Applications are open for all undergraduate and postgraduate programs.',
  },
  {
    title: 'National Level Technical Symposium Announced',
    date: '05 Dec 2026',
    tag: 'Campus',
    summary: 'Students from 60 colleges will take part in our annual tech fest.',
  },
  {
    title: 'New Research Laboratory Inaugurated',
    date: '28 Nov 2026',
    tag: 'Research',
    summary: 'The new centre supports applied research in renewable energy.',
  },
];

export const DEMO_EVENTS = [
  { title: 'Annual Convocation 2026', date: '22 Dec 2026', time: '10:00 AM', venue: 'Main Auditorium' },
  { title: 'Campus Placement Drive', date: '05 Jan 2027', time: '09:00 AM', venue: 'Placement Cell' },
  { title: 'Inter-College Sports Meet', date: '18 Jan 2027', time: '08:30 AM', venue: 'Sports Ground' },
  { title: 'Science & Innovation Expo', date: '02 Feb 2027', time: '11:00 AM', venue: 'Central Hall' },
];

const buildDemoMenus = (): MenuItem[] => [
  { id: 'm1', menuId: 'demo', title: 'Home', url: '/', sortOrder: 1, isVisible: true, isActive: true },
  {
    id: 'm2',
    menuId: 'demo',
    title: 'About',
    url: '/about',
    sortOrder: 2,
    isVisible: true,
    isActive: true,
    children: [
      { id: 'm2-1', menuId: 'demo', parentId: 'm2', title: 'About Us', url: '/about', sortOrder: 1, isVisible: true },
      { id: 'm2-2', menuId: 'demo', parentId: 'm2', title: 'Leadership & Vision', url: '/about#vision', sortOrder: 2, isVisible: true },
      { id: 'm2-3', menuId: 'demo', parentId: 'm2', title: 'Campus Facilities', url: '/about#campus', sortOrder: 3, isVisible: true },
    ],
  },
  {
    id: 'm3',
    menuId: 'demo',
    title: 'Academics',
    url: '/departments',
    sortOrder: 3,
    isVisible: true,
    isActive: true,
    children: [
      { id: 'm3-1', menuId: 'demo', parentId: 'm3', title: 'Departments', url: '/departments', sortOrder: 1, isVisible: true },
      { id: 'm3-2', menuId: 'demo', parentId: 'm3', title: 'Courses & Programs', url: '/courses', sortOrder: 2, isVisible: true },
      { id: 'm3-3', menuId: 'demo', parentId: 'm3', title: 'Faculty Directory', url: '/faculty', sortOrder: 3, isVisible: true },
    ],
  },
  { id: 'm4', menuId: 'demo', title: 'Admissions', url: '/admissions', sortOrder: 4, isVisible: true, isActive: true },
  {
    id: 'm5',
    menuId: 'demo',
    title: 'Campus Life',
    url: '/gallery',
    sortOrder: 5,
    isVisible: true,
    isActive: true,
    children: [
      { id: 'm5-1', menuId: 'demo', parentId: 'm5', title: 'Photo Gallery', url: '/gallery', sortOrder: 1, isVisible: true },
      { id: 'm5-2', menuId: 'demo', parentId: 'm5', title: 'Hostels', url: '/hostels', sortOrder: 2, isVisible: true },
      { id: 'm5-3', menuId: 'demo', parentId: 'm5', title: 'Transport', url: '/transport', sortOrder: 3, isVisible: true },
    ],
  },
  { id: 'm6', menuId: 'demo', title: 'Contact', url: '/contact', sortOrder: 6, isVisible: true, isActive: true },
];

// Build a complete SiteConfig with demo data for the preview page.
export const buildDemoSiteConfig = (templateCode?: string | null): SiteConfig => {
  const normalized = normalizePreviewCode(templateCode);
  const spec = resolvePreviewThemeSpec(normalized);

  return {
    tenant: {
      id: 'preview-tenant',
      tenantCode: 'DEMO',
      name: DEMO_COLLEGE_NAME,
      slug: 'demo-college',
      status: 'ACTIVE',
      templateCode: normalized,
    },
    theme: {
      id: 'preview-theme',
      name: spec.name,
      code: spec.code,
      isActive: true,
      configuration: spec.configuration,
    },
    templateCode: normalized,
    primaryMenu: buildDemoMenus(),
    settings: {
      siteName: DEMO_COLLEGE_NAME,
      tagline: 'Empowering Minds, Shaping Futures',
      description: 'A modern campus for engineering, science, commerce, and the arts.',
      address: '128 Knowledge Park Road, Coimbatore - 641001',
      contactPhone: '+91 98765 43210',
      contactEmail: 'info@sunriseinstitute.edu',
      headerBadgeText: 'NAAC A++ Accredited',
      showAdminLink: false,
      socialLinks: {
        topbar: {
          isActive: true,
          position: 'split',
          headline: 'Admissions Open 2026-27',
          badgeText: 'Scholarship seats available for meritorious students',
          link1Text: 'Apply Online',
          link1Url: '/admissions',
          link2Text: 'Helpline: +91 98765 43210',
          link2Url: '/contact',
          colorScheme: 'dark',
        },
      },
    },
    banners: [
      {
        title: 'Shape Your Future at Sunrise Institute',
        subtitle: 'World-class labs, expert faculty, and a campus built for learning.',
        badge: 'Admissions Open 2026',
        ctaText: 'Explore Programs',
        ctaUrl: '/courses',
        secondaryCtaText: 'Apply Now',
        secondaryCtaUrl: '/admissions',
        badgeColor: spec.configuration.primaryColor,
        isActive: true,
      },
      {
        title: 'Research That Solves Real Problems',
        subtitle: 'Join a community of scholars and innovators working on tomorrow.',
        badge: 'Campus Showcase',
        ctaText: 'Our Departments',
        ctaUrl: '/departments',
        secondaryCtaText: 'Contact Us',
        secondaryCtaUrl: '/contact',
        isActive: true,
      },
    ],
  };
};
