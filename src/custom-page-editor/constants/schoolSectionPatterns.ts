import { createBlockId } from '../utils/blockTree';
import type { StarterPatternEntry } from './starterPatterns';
import type { CustomPagePattern } from '../types/customPageEditor.types';

const mkSchool = (
  slug: string,
  title: string,
  description: string,
  blocks: CustomPagePattern['blocks']
): StarterPatternEntry => ({
  id: `school-${slug}`,
  slug,
  title,
  category: 'School Sections',
  description,
  isSynced: false,
  isThemeStarter: true,
  blocks,
  createdBy: 'system',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

export const SCHOOL_SECTION_PATTERNS: StarterPatternEntry[] = [
  // 1. School Hero Welcome Banner (HERO)
  mkSchool(
    'school-hero-welcome',
    'School Hero Welcome Banner',
    'Full-width welcome hero with headline, mission statement, and Apply / Tour buttons.',
    [
      {
        id: createBlockId(),
        type: 'COVER',
        content: {
          title: 'Inspiring Excellence in Every Student',
          subtitle:
            'Nurturing curiosity, character, and academic distinction from Kindergarten through Grade 12.',
          buttonText: 'Admissions Open 2026–27',
          buttonUrl: '/admissions',
          overlayOpacity: 55,
          minHeight: '360px',
        },
        styles: {
          color: { background: '#0f172a', text: '#ffffff' },
          dimensions: { padding: { top: '48px', bottom: '48px', left: '24px', right: '24px' } },
        },
      },
    ]
  ),

  // 2. Principal / Leadership Message (IMAGE_TEXT + QUOTE)
  mkSchool(
    'school-principal-message',
    'Principal & Leadership Message',
    '50/50 split layout featuring Principal portrait, welcome quote, and credentials.',
    [
      {
        id: createBlockId(),
        type: 'COLUMNS',
        content: { columnCount: 2 },
        styles: { dimensions: { padding: { top: '24px', bottom: '24px' } } },
        children: [
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'IMAGE',
                content: {
                  url: '',
                  alt: 'Principal Portrait',
                  caption: 'Dr. M. Sundaram — Principal',
                },
                styles: { border: { radius: '12px' } },
              },
            ],
          },
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'HEADING',
                content: { text: 'Message from the Principal', level: 2 },
                styles: { typography: { fontSize: '28px', fontWeight: '700' } },
              },
              {
                id: createBlockId(),
                type: 'QUOTE',
                content: {
                  text: 'Education is not just the learning of facts, but the training of the mind to think, care, and lead with integrity.',
                  citation: 'Principal, Academic Directorate',
                },
                styles: {},
              },
              {
                id: createBlockId(),
                type: 'PARAGRAPH',
                content: {
                  text: 'We partner closely with parents to provide a safe, joyful, and future-ready learning environment across academics, arts, and athletics.',
                },
                styles: {},
              },
            ],
          },
        ],
      },
    ]
  ),

  // 3. Academic Streams & Programs Grid (CARDS)
  mkSchool(
    'school-academic-streams',
    'Academic Streams & Programs Grid',
    '3-column card grid for Primary, High School, and Senior Secondary / Degree streams.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { padding: { top: '24px', bottom: '24px' } } },
        children: [
          {
            id: createBlockId(),
            type: 'HEADING',
            content: { text: 'Academic Wings & Programs', level: 2 },
            styles: { typography: { fontSize: '28px', fontWeight: '700', textAlign: 'center' } },
          },
          {
            id: createBlockId(),
            type: 'COLUMNS',
            content: { columnCount: 3 },
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: {
                  color: { background: '#f8fafc' },
                  border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
                  dimensions: { padding: { top: '20px', bottom: '20px', left: '20px', right: '20px' } },
                },
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Primary School (I–V)', level: 3 }, styles: {} },
                  {
                    id: createBlockId(),
                    type: 'PARAGRAPH',
                    content: { text: 'Activity-based foundational literacy, numeracy, storytelling, and creative exploration.' },
                    styles: {},
                  },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: {
                  color: { background: '#f8fafc' },
                  border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
                  dimensions: { padding: { top: '20px', bottom: '20px', left: '20px', right: '20px' } },
                },
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: 'High School (VI–X)', level: 3 }, styles: {} },
                  {
                    id: createBlockId(),
                    type: 'PARAGRAPH',
                    content: { text: 'STEM laboratories, coding, languages, Olympiad mentoring, and leadership clubs.' },
                    styles: {},
                  },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: {
                  color: { background: '#f8fafc' },
                  border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
                  dimensions: { padding: { top: '20px', bottom: '20px', left: '20px', right: '20px' } },
                },
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Senior Secondary (XI–XII)', level: 3 }, styles: {} },
                  {
                    id: createBlockId(),
                    type: 'PARAGRAPH',
                    content: { text: 'Science, Commerce, and Humanities streams with competitive exam and career counseling.' },
                    styles: {},
                  },
                ],
              },
            ],
          },
        ],
      },
    ]
  ),

  // 4. Admissions & Fee Structure Matrix (TABLE)
  mkSchool(
    'school-fee-structure-table',
    'Admissions & Fee Structure Matrix',
    'Structured fee schedule and seat intake table with Apply / Download CTA.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { padding: { top: '20px', bottom: '20px' } } },
        children: [
          {
            id: createBlockId(),
            type: 'HEADING',
            content: { text: 'Fee Structure & Seat Intake (2026–27)', level: 2 },
            styles: { typography: { fontSize: '24px', fontWeight: '700' } },
          },
          {
            id: createBlockId(),
            type: 'TABLE',
            content: {
              hasHeader: true,
              headers: ['Wing / Grade', 'Annual Tuition', 'Seat Capacity', 'Eligibility'],
              rows: [
                ['Kindergarten (LKG / UKG)', '₹32,000', '90 Seats', 'Age 3.5+ Years'],
                ['Primary (Grades I – V)', '₹38,500', '120 Seats', 'Birth Certificate & TC'],
                ['High School (Grades VI – X)', '₹44,000', '120 Seats', 'Previous Marksheet & Assessment'],
                ['Senior Secondary (XI – XII)', '₹52,000', '150 Seats', 'Grade X Board Marks'],
              ],
            },
            styles: {},
          },
          {
            id: createBlockId(),
            type: 'BUTTONS',
            content: {},
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'BUTTON',
                content: { text: 'Apply Online', url: '/admissions', variant: 'fill' },
                styles: { color: { background: '#2563eb', text: '#ffffff' } },
              },
            ],
          },
        ],
      },
    ]
  ),

  // 5. School Achievements & Stats Bar (STATS_COUNTER)
  mkSchool(
    'school-stats-counter',
    'School Achievements & Stats Bar',
    '4-column counter strip highlighting pass rate, students, faculty, and awards.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: {
          color: { background: '#1e3a8a', text: '#ffffff' },
          border: { radius: '14px' },
          dimensions: { padding: { top: '28px', bottom: '28px', left: '24px', right: '24px' } },
        },
        children: [
          {
            id: createBlockId(),
            type: 'COLUMNS',
            content: { columnCount: 4 },
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: {},
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: '100%', level: 2 }, styles: { typography: { textAlign: 'center', fontSize: '32px', fontWeight: '800' } } },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Board Pass Record' }, styles: { typography: { textAlign: 'center' } } },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: {},
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: '2,400+', level: 2 }, styles: { typography: { textAlign: 'center', fontSize: '32px', fontWeight: '800' } } },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Enrolled Students' }, styles: { typography: { textAlign: 'center' } } },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: {},
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: '145+', level: 2 }, styles: { typography: { textAlign: 'center', fontSize: '32px', fontWeight: '800' } } },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Qualified Educators' }, styles: { typography: { textAlign: 'center' } } },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: {},
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: '45+', level: 2 }, styles: { typography: { textAlign: 'center', fontSize: '32px', fontWeight: '800' } } },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Years of Excellence' }, styles: { typography: { textAlign: 'center' } } },
                ],
              },
            ],
          },
        ],
      },
    ]
  ),

  // 6. Circulars, Syllabus & PDF Downloads (DOCUMENTS)
  mkSchool(
    'school-circulars-downloads',
    'Circulars, Syllabus & PDF Downloads',
    'Notice board list for exam timetables, syllabus copies, and official circulars.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: {
          color: { background: '#f8fafc' },
          border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
          dimensions: { padding: { top: '24px', bottom: '24px', left: '24px', right: '24px' } },
        },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Official Circulars & Downloads', level: 2 }, styles: {} },
          {
            id: createBlockId(),
            type: 'LIST',
            content: { ordered: false },
            styles: {},
            children: [
              { id: createBlockId(), type: 'LIST_ITEM', content: { text: 'Academic Calendar & Holiday List 2026–27 (PDF)' }, styles: {} },
              { id: createBlockId(), type: 'LIST_ITEM', content: { text: 'Annual Examination Time Table — Grades I to XII' }, styles: {} },
              { id: createBlockId(), type: 'LIST_ITEM', content: { text: 'School Bus Routes & Transport Guidelines' }, styles: {} },
              { id: createBlockId(), type: 'LIST_ITEM', content: { text: 'Uniform, Book List & Code of Conduct Handbook' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'BUTTONS',
            content: {},
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'BUTTON',
                content: { text: 'Download Prospectus', url: '/downloads', variant: 'outline' },
                styles: {},
              },
            ],
          },
        ],
      },
    ]
  ),

  // 7. School Events & Academic Calendar (EVENTS / TIMELINE)
  mkSchool(
    'school-events-calendar',
    'School Events & Academic Calendar',
    '3-column upcoming events & celebrations showcase for parents and students.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { padding: { top: '20px', bottom: '20px' } } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Upcoming School Events', level: 2 }, styles: {} },
          {
            id: createBlockId(),
            type: 'COLUMNS',
            content: { columnCount: 3 },
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { border: { radius: '10px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '16px', bottom: '16px', left: '16px', right: '16px' } } },
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Science & Robotics Expo', level: 3 }, styles: {} },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: '14 Oct • Main Auditorium • Student innovation stalls and live demos.' }, styles: {} },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { border: { radius: '10px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '16px', bottom: '16px', left: '16px', right: '16px' } } },
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Annual Sports Meet', level: 3 }, styles: {} },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: '28 Nov • Athletics Ground • Track events, march-past, and house trophies.' }, styles: {} },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { border: { radius: '10px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '16px', bottom: '16px', left: '16px', right: '16px' } } },
                children: [
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Parents-Teachers Meet', level: 3 }, styles: {} },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: '12 Dec • 9:00 AM – 1:00 PM • Term-1 progress review and mentoring.' }, styles: {} },
                ],
              },
            ],
          },
        ],
      },
    ]
  ),

  // 8. Faculty & Teachers Directory (FACULTY)
  mkSchool(
    'school-faculty-directory',
    'Faculty & Teachers Directory',
    '3-column faculty showcase with portrait photo, subject specialty, and qualification.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { padding: { top: '20px', bottom: '20px' } } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Our Dedicated Faculty', level: 2 }, styles: {} },
          {
            id: createBlockId(),
            type: 'COLUMNS',
            content: { columnCount: 3 },
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { color: { background: '#ffffff' }, border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '16px', bottom: '16px', left: '16px', right: '16px' } } },
                children: [
                  { id: createBlockId(), type: 'IMAGE', content: { url: '', alt: 'Faculty portrait' }, styles: { border: { radius: '10px' } } },
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Mrs. Priya Krishnan', level: 3 }, styles: {} },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Head of Mathematics • M.Sc., B.Ed. • 16 Years Experience' }, styles: {} },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { color: { background: '#ffffff' }, border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '16px', bottom: '16px', left: '16px', right: '16px' } } },
                children: [
                  { id: createBlockId(), type: 'IMAGE', content: { url: '', alt: 'Faculty portrait' }, styles: { border: { radius: '10px' } } },
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Mr. Arvind Natarajan', level: 3 }, styles: {} },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Senior Physics & Robotics Lead • M.Phil. • 14 Years Experience' }, styles: {} },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { color: { background: '#ffffff' }, border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '16px', bottom: '16px', left: '16px', right: '16px' } } },
                children: [
                  { id: createBlockId(), type: 'IMAGE', content: { url: '', alt: 'Faculty portrait' }, styles: { border: { radius: '10px' } } },
                  { id: createBlockId(), type: 'HEADING', content: { text: 'Ms. Claire D’Souza', level: 3 }, styles: {} },
                  { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'English & Debate Coordinator • M.A., B.Ed. • 11 Years Experience' }, styles: {} },
                ],
              },
            ],
          },
        ],
      },
    ]
  ),

  // 9. Campus, Labs & Sports Gallery (GALLERY)
  mkSchool(
    'school-campus-gallery',
    'Campus, Labs & Sports Gallery',
    'Multi-photo gallery section for smart classrooms, library, labs, and playground.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { padding: { top: '20px', bottom: '20px' } } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Life on Campus', level: 2 }, styles: {} },
          {
            id: createBlockId(),
            type: 'GALLERY',
            content: { columns: 3, images: [] },
            styles: {},
          },
        ],
      },
    ]
  ),

  // 10. Parent & Student Testimonials (TESTIMONIALS)
  mkSchool(
    'school-testimonials',
    'Parent & Student Testimonials',
    '2-column endorsement quotes from parents and alumni.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { padding: { top: '20px', bottom: '20px' } } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'What Parents & Alumni Say', level: 2 }, styles: {} },
          {
            id: createBlockId(),
            type: 'COLUMNS',
            content: { columnCount: 2 },
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { color: { background: '#f8fafc' }, border: { radius: '12px' }, dimensions: { padding: { top: '18px', bottom: '18px', left: '18px', right: '18px' } } },
                children: [
                  {
                    id: createBlockId(),
                    type: 'QUOTE',
                    content: {
                      text: 'The teachers give personal attention to every child. My daughter gained tremendous confidence in both science and public speaking.',
                      citation: 'Mrs. Kavitha Ramesh — Parent (Grade VIII)',
                    },
                    styles: {},
                  },
                ],
              },
              {
                id: createBlockId(),
                type: 'COLUMN',
                content: {},
                styles: { color: { background: '#f8fafc' }, border: { radius: '12px' }, dimensions: { padding: { top: '18px', bottom: '18px', left: '18px', right: '18px' } } },
                children: [
                  {
                    id: createBlockId(),
                    type: 'QUOTE',
                    content: {
                      text: 'The discipline, lab facilities, and mentorship I received here prepared me directly for national engineering entrance exams.',
                      citation: 'Karthik Subramanian — Alumnus (Batch of 2022)',
                    },
                    styles: {},
                  },
                ],
              },
            ],
          },
        ],
      },
    ]
  ),

  // 11. Admissions & Transport FAQ (FAQ / ACCORDION)
  mkSchool(
    'school-admissions-faq',
    'Admissions & Transport FAQ',
    'Expandable Accordion answers for age criteria, bus routes, timings, and scholarships.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { padding: { top: '20px', bottom: '20px' } } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Admissions & Campus FAQs', level: 2 }, styles: {} },
          {
            id: createBlockId(),
            type: 'ACCORDION',
            content: {},
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'ACCORDION_ITEM',
                content: { openByDefault: true },
                styles: {},
                children: [
                  { id: createBlockId(), type: 'ACCORDION_HEADING', content: { text: 'What are the school timings and transport routes?' }, styles: {} },
                  {
                    id: createBlockId(),
                    type: 'ACCORDION_PANEL',
                    content: {},
                    styles: {},
                    children: [
                      { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Classes run from 8:30 AM to 3:15 PM (Monday to Friday) with GPS-enabled buses covering all major city zones.' }, styles: {} },
                    ],
                  },
                ],
              },
              {
                id: createBlockId(),
                type: 'ACCORDION_ITEM',
                content: { openByDefault: false },
                styles: {},
                children: [
                  { id: createBlockId(), type: 'ACCORDION_HEADING', content: { text: 'What documents are required at the time of admission?' }, styles: {} },
                  {
                    id: createBlockId(),
                    type: 'ACCORDION_PANEL',
                    content: {},
                    styles: {},
                    children: [
                      { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Birth certificate, Transfer Certificate (for Grade II & above), previous year report card, and 2 passport photographs.' }, styles: {} },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ]
  ),

  // 12. Contact Office & Campus Map (CONTACT + MAP)
  mkSchool(
    'school-contact-map',
    'Contact Office & Campus Map',
    '2-column contact details, office hours, phone/email, and campus map embed.',
    [
      {
        id: createBlockId(),
        type: 'COLUMNS',
        content: { columnCount: 2 },
        styles: { dimensions: { padding: { top: '24px', bottom: '24px' } } },
        children: [
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Visit Our Campus', level: 2 }, styles: {} },
              {
                id: createBlockId(),
                type: 'PARAGRAPH',
                content: {
                  text: 'Admissions Office: Mon–Sat, 8:30 AM – 4:30 PM\nPhone: +91 44 2815 0000 • Email: admissions@schoolcampus.edu.in',
                },
                styles: {},
              },
              {
                id: createBlockId(),
                type: 'BUTTONS',
                content: {},
                styles: {},
                children: [
                  {
                    id: createBlockId(),
                    type: 'BUTTON',
                    content: { text: 'Schedule a Campus Visit', url: '/contact', variant: 'fill' },
                    styles: {},
                  },
                ],
              },
            ],
          },
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              {
                id: createBlockId(),
                type: 'EMBED',
                content: {
                  url: 'https://maps.google.com',
                  caption: 'Interactive Campus Location Map',
                },
                styles: {},
              },
            ],
          },
        ],
      },
    ]
  ),
];
