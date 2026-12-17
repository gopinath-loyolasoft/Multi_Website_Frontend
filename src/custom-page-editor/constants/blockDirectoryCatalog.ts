import { EditorBlock } from '../types/customPageEditor.types';
import { createBlockId } from '../utils/blockTree';

export interface BlockDirectoryEntry {
  pluginId: string;
  name: string;
  author: string;
  category: string;
  rating: string;
  description: string;
  keywords: string[];
  blockType: EditorBlock['type'];
  buildBlock: () => EditorBlock;
}

const INSTALLED_STORAGE_KEY = 'cpe_installed_block_directory_addons_v1';

/**
 * Curated WordPress-style single-block add-on directory adapted cleanly for college websites.
 * Only renders schema-validated native blocks (zero untrusted remote code execution).
 */
export const BLOCK_DIRECTORY_CATALOG: BlockDirectoryEntry[] = [
  {
    pluginId: 'dir-faculty-profile',
    name: 'Faculty & Leadership Profile Card',
    author: 'Academic Core Blocks',
    category: 'People & Profiles',
    rating: '4.9',
    description: 'Showcase a dean, HOD, or faculty member with qualification badge, office hours, and department details.',
    keywords: ['faculty', 'staff', 'professor', 'team', 'profile', 'dean', 'hod', 'bio'],
    blockType: 'GROUP',
    buildBlock: () => ({
      id: createBlockId(),
      type: 'GROUP',
      metadataName: 'Faculty Profile Card',
      directoryPluginId: 'dir-faculty-profile',
      content: {},
      styles: {
        color: { background: '#ffffff', text: '#0f172a' },
        dimensions: { padding: { top: '24px', right: '24px', bottom: '24px', left: '24px' }, blockGap: '10px' },
        border: { width: '1px', style: 'solid', color: '#e2e8f0', radius: '16px', shadow: 'sm' },
      },
      layout: { type: 'constrained', contentSize: '640px' },
      children: [
        {
          id: createBlockId(),
          type: 'HEADING',
          content: { text: 'Dr. A. Meenakshi, Ph.D.', level: 3 },
          styles: { typography: { fontSize: '20px', fontWeight: '700' } },
        },
        {
          id: createBlockId(),
          type: 'PARAGRAPH',
          content: {
            text: 'Professor & Head — Department of Computer Science & Engineering • Office Hours: Mon–Fri, 10:00 AM – 4:00 PM',
          },
          styles: { color: { text: '#475569' }, typography: { fontSize: '14px', lineHeight: '1.6' } },
        },
      ],
    }),
  },
  {
    pluginId: 'dir-event-schedule',
    name: 'Campus Event & Seminar Card',
    author: 'Campus Calendar Blocks',
    category: 'Events & Notices',
    rating: '4.8',
    description: 'Publish symposium schedules, guest lectures, and cultural fest highlights cleanly.',
    keywords: ['event', 'seminar', 'workshop', 'schedule', 'conference', 'symposium'],
    blockType: 'GROUP',
    buildBlock: () => ({
      id: createBlockId(),
      type: 'GROUP',
      metadataName: 'Campus Event Card',
      directoryPluginId: 'dir-event-schedule',
      content: {},
      styles: {
        color: { background: '#eff6ff', text: '#0f172a' },
        dimensions: { padding: { top: '22px', right: '22px', bottom: '22px', left: '22px' }, blockGap: '12px' },
        border: { width: '1px', style: 'solid', color: '#bfdbfe', radius: '16px' },
      },
      layout: { type: 'constrained', contentSize: '720px' },
      children: [
        {
          id: createBlockId(),
          type: 'HEADING',
          content: { text: 'Annual National Academic Symposium 2027', level: 3 },
          styles: { color: { text: '#1e3a8a' }, typography: { fontSize: '20px', fontWeight: '700' } },
        },
        {
          id: createBlockId(),
          type: 'PARAGRAPH',
          content: {
            text: 'Venue: Main Auditorium • Keynote sessions, paper presentations, and industry innovation expo.',
          },
          styles: { typography: { fontSize: '15px' } },
        },
        {
          id: createBlockId(),
          type: 'BUTTON',
          content: { label: 'Register for Event', url: '#register', openInNewTab: false, variant: 'solid' },
          styles: { color: { background: '#1d4ed8', text: '#ffffff' }, border: { radius: '10px' } },
        },
      ],
    }),
  },
  {
    pluginId: 'dir-fee-table',
    name: 'Tuition & Fee Structure Table',
    author: 'Admissions Toolkit',
    category: 'Admissions & Fees',
    rating: '4.9',
    description: 'Clean responsive fee schedule table for UG, PG, and scholarship tiers.',
    keywords: ['fee', 'fees', 'tuition', 'pricing', 'cost', 'scholarship', 'structure'],
    blockType: 'TABLE',
    buildBlock: () => ({
      id: createBlockId(),
      type: 'TABLE',
      metadataName: 'Fee Structure Table',
      directoryPluginId: 'dir-fee-table',
      content: {
        hasHeader: true,
        striped: true,
        caption: 'Annual Academic Program Fee Breakdown',
        rows: [
          ['Program', 'Duration', 'Annual Tuition'],
          ['B.Sc / B.A Honours', '3 Years', 'Contact Admissions Office'],
          ['B.E / B.Tech', '4 Years', 'Contact Admissions Office'],
          ['Postgraduate (M.Sc / MBA)', '2 Years', 'Contact Admissions Office'],
        ],
      },
      styles: {},
    }),
  },
  {
    pluginId: 'dir-admission-countdown',
    name: 'Admissions Deadline Spotlight',
    author: 'Admissions Toolkit',
    category: 'Admissions & Fees',
    rating: '4.7',
    description: 'High-contrast announcement banner highlighting application closing dates and CTA links.',
    keywords: ['countdown', 'deadline', 'timer', 'admissions', 'apply', 'alert'],
    blockType: 'GROUP',
    buildBlock: () => ({
      id: createBlockId(),
      type: 'GROUP',
      metadataName: 'Admissions Deadline Spotlight',
      directoryPluginId: 'dir-admission-countdown',
      content: {},
      styles: {
        color: {
          text: '#ffffff',
          gradient: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)',
        },
        dimensions: { padding: { top: '28px', right: '28px', bottom: '28px', left: '28px' }, blockGap: '10px' },
        border: { radius: '18px', shadow: 'md' },
      },
      layout: { type: 'constrained', contentSize: '820px' },
      children: [
        {
          id: createBlockId(),
          type: 'HEADING',
          content: { text: 'Applications Open — Upcoming Academic Cycle', level: 3 },
          styles: { color: { text: '#ffffff' }, typography: { fontSize: '22px', fontWeight: '800' } },
        },
        {
          id: createBlockId(),
          type: 'PARAGRAPH',
          content: {
            text: 'Submit your online admission form early to qualify for merit scholarships and hostel priority.',
          },
          styles: { color: { text: '#e2e8f0' } },
        },
      ],
    }),
  },
  {
    pluginId: 'dir-campus-map',
    name: 'Campus Interactive Map Card',
    author: 'Campus Locator',
    category: 'Maps & Location',
    rating: '4.8',
    description: 'Google Maps / Campus direction card ready to paste your college location embed link.',
    keywords: ['map', 'maps', 'location', 'directions', 'address', 'campus', 'gps'],
    blockType: 'EMBED',
    buildBlock: () => ({
      id: createBlockId(),
      type: 'EMBED',
      metadataName: 'Campus Map',
      directoryPluginId: 'dir-campus-map',
      content: {
        url: 'https://maps.google.com/?q=College+Campus',
        aspectRatio: '16:9',
        caption: 'Campus Location & Visiting Hours',
      },
      styles: { border: { radius: '16px', shadow: 'sm' } },
    }),
  },
  {
    pluginId: 'dir-faq-accordion',
    name: 'Admissions & Exam FAQ Accordion',
    author: 'Academic Core Blocks',
    category: 'Events & Notices',
    rating: '4.9',
    description: 'Pre-configured collapsible FAQ block tailored for student inquiries and exam guidelines.',
    keywords: ['faq', 'questions', 'help', 'admissions', 'exam', 'rules'],
    blockType: 'ACCORDION',
    buildBlock: () => ({
      id: createBlockId(),
      type: 'ACCORDION',
      metadataName: 'Admissions FAQ',
      directoryPluginId: 'dir-faq-accordion',
      content: {
        items: [
          {
            id: createBlockId(),
            title: 'What documents are required for admission verification?',
            body: 'Original mark sheets, transfer certificate, community/category certificate (if applicable), and passport-size photographs.',
            defaultOpen: true,
          },
          {
            id: createBlockId(),
            title: 'How do students apply for merit scholarships?',
            body: 'Eligible candidates can opt into scholarship screening directly inside the admission portal prior to counseling.',
            defaultOpen: false,
          },
        ],
      },
      styles: {},
    }),
  },
];

export const getInstalledDirectoryPluginIds = (): string[] => {
  try {
    const raw = localStorage.getItem(INSTALLED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

export const setInstalledDirectoryPluginIds = (ids: string[]): string[] => {
  const unique = Array.from(new Set(ids));
  try {
    localStorage.setItem(INSTALLED_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota exceptions cleanly
  }
  return unique;
};

export const findDirectoryEntry = (pluginId?: string): BlockDirectoryEntry | undefined =>
  pluginId ? BLOCK_DIRECTORY_CATALOG.find((item) => item.pluginId === pluginId) : undefined;
