import { CustomPagePattern, EditorBlockType, CustomTemplateType } from '../types/customPageEditor.types';
import { createBlockId } from '../utils/blockTree';
import { SCHOOL_SECTION_PATTERNS } from './schoolSectionPatterns';

export interface StarterPatternEntry extends CustomPagePattern {
  isThemeStarter: true;
  blockTypes?: EditorBlockType[];
  templateAreas?: CustomTemplateType[];
  inserter?: boolean;
}


export interface PatternFilterContext {
  selectedBlockType?: EditorBlockType;
  isTemplateMode?: boolean;
  templateType?: CustomTemplateType;
}

export const filterPatternsForContext = (
  allPatterns: CustomPagePattern[],
  context: PatternFilterContext = {}
): CustomPagePattern[] => {
  const { selectedBlockType, isTemplateMode, templateType } = context;
  return allPatterns.filter((p) => {
    // Hide patterns explicitly marked as not insertable (template-only)
    if (p.inserter === false) return false;
    // Template area scoping
    if (isTemplateMode && templateType && Array.isArray(p.templateAreas) && p.templateAreas.length > 0) {
      if (!p.templateAreas.includes(templateType)) return false;
    }
    // Header/footer template parts: prioritize matching areas (non-scoped still shown)
    // Query patterns: only show when QUERY_LOOP selected (or inside query context)
    const isQueryPattern =
      (p.blockTypes && p.blockTypes.includes('QUERY_LOOP')) ||
      (p.title || '').toLowerCase().includes('query') ||
      (p.category || '').toLowerCase().includes('posts');
    if (isQueryPattern) {
      if (selectedBlockType !== 'QUERY_LOOP' && !isTemplateMode) return false;
    }
    // blockTypes filtering: if pattern declares blockTypes, show only when selected block matches
    if (Array.isArray(p.blockTypes) && p.blockTypes.length > 0 && selectedBlockType) {
      if (!p.blockTypes.includes(selectedBlockType)) return false;
    }
    return true;
  });
};

const mk = (
  slug: string,
  title: string,
  category: string,
  description: string,
  blocks: CustomPagePattern['blocks'],
  meta: Partial<Pick<StarterPatternEntry, 'blockTypes' | 'templateAreas' | 'inserter'>> = {}
): StarterPatternEntry => ({
  id: `starter-${slug}`,
  slug,
  title,
  category,
  description,
  isSynced: false,
  isThemeStarter: true,
  blocks,
  createdBy: 'system',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...meta,
});

export const STARTER_THEME_PATTERNS: StarterPatternEntry[] = [
  ...SCHOOL_SECTION_PATTERNS,
  mk(
    'hero-welcome-banner',
    'College Hero & Callout Banner',
    'Banners',
    'Full-width Cover hero with centered headline, intro copy, and dual action buttons.',
    [
      {
        id: createBlockId(),
        type: 'COVER',
        content: {
          title: 'Shaping Tomorrow’s Leaders',
          subtitle: 'Accredited undergraduate, postgraduate, and research programs built for real-world impact.',
          buttonText: 'Apply for Admissions',
          buttonUrl: '/admissions',
          overlayOpacity: 55,
          minHeight: '360px',
        },
        styles: { align: 'full', color: { background: '#0f172a', text: '#ffffff' } },
      },
    ]
  ),
  mk(
    'featured-three-pillars',
    'Three-Column Academic Pillars',
    'Featured',
    '3-column grid highlighting Research, Faculty Mentorship, and Placement Outcomes.',
    [
      {
        id: createBlockId(),
        type: 'GRID',
        content: {},
        layout: { type: 'grid', gridMode: 'auto', minColumnWidth: '220px', maxColumns: 3 },
        styles: { dimensions: { blockGap: '20px', padding: { top: '24px', bottom: '24px', left: '16px', right: '16px' } } },
        children: [
          {
            id: createBlockId(),
            type: 'GROUP',
            content: {},
            styles: {
              color: { background: '#f8fafc' },
              border: { width: '1px', style: 'solid', color: '#e2e8f0', radius: '12px' },
              dimensions: { padding: { top: '20px', right: '20px', bottom: '20px', left: '20px' } },
            },
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'NAAC Accredited', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Recognized academic benchmarks and modern laboratories across departments.' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'GROUP',
            content: {},
            styles: {
              color: { background: '#f8fafc' },
              border: { width: '1px', style: 'solid', color: '#e2e8f0', radius: '12px' },
              dimensions: { padding: { top: '20px', right: '20px', bottom: '20px', left: '20px' } },
            },
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Industry Mentors', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Hands-on capstone projects guided by experienced faculty and practitioners.' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'GROUP',
            content: {},
            styles: {
              color: { background: '#f8fafc' },
              border: { width: '1px', style: 'solid', color: '#e2e8f0', radius: '12px' },
              dimensions: { padding: { top: '20px', right: '20px', bottom: '20px', left: '20px' } },
            },
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Global Placements', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Dedicated career cell connecting graduates with leading organizations.' }, styles: {} },
            ],
          },
        ],
      },
    ]
  ),
  mk(
    'admissions-cta-strip',
    'Admissions Subscribe / Enquiry Callout',
    'Call to Action',
    'Constrained Group CTA banner with action buttons ready for admissions or campus visits.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        layout: { type: 'constrained', contentSize: '840px' },
        styles: {
          color: { background: '#eff6ff', text: '#0f172a' },
          border: { width: '1px', style: 'solid', color: '#bfdbfe', radius: '16px' },
          dimensions: { padding: { top: '28px', right: '28px', bottom: '28px', left: '28px' }, blockGap: '14px' },
        },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Ready to Join Our Next Academic Cohort?', level: 2 }, styles: {} },
          { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Download our latest prospectus or schedule a guided campus tour with admissions counselors.' }, styles: {} },
          {
            id: createBlockId(),
            type: 'BUTTONS',
            content: {},
            layout: { type: 'flex', direction: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
            styles: { dimensions: { blockGap: '12px' } },
            children: [
              { id: createBlockId(), type: 'BUTTON', content: { text: 'Start Application', url: '/admissions' }, styles: {} },
              { id: createBlockId(), type: 'BUTTON', content: { text: 'Contact Admissions', url: '/contact', variant: 'outline' }, styles: {} },
            ],
          },
        ],
      },
    ]
  ),
  mk(
    'department-faq-accordion',
    'Department FAQ Accordion',
    'Text',
    'Structured expandable FAQ block for eligibility, scholarships, and syllabus enquiries.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { blockGap: '12px', padding: { top: '16px', bottom: '16px', left: '12px', right: '12px' } } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Frequently Asked Questions', level: 2 }, styles: {} },
          {
            id: createBlockId(),
            type: 'ACCORDION',
            content: {
              items: [
                { title: 'What are the eligibility requirements?', body: 'Applicants must meet academic merit prerequisites specified per degree program.' },
                { title: 'Are scholarships available for meritorious students?', body: 'Yes, need-based and merit scholarships are awarded each semester.' },
              ],
            },
            styles: {},
          },
        ],
      },
    ]
  ),
  mk(
    'testimonial-quote-callout',
    'Alumni Quote Highlight',
    'Featured',
    'Editorial quote spotlight for alumni, dean, or student voices.',
    [
      {
        id: createBlockId(),
        type: 'QUOTE',
        content: {
          text: 'Our college labs and faculty mentors gave me the confidence and research portfolio to launch my career.',
          citation: 'Alumni Class of 2025',
        },
        styles: {
          color: { background: '#f8fafc' },
          dimensions: { padding: { top: '20px', right: '24px', bottom: '20px', left: '24px' } },
          border: { radius: '12px' },
        },
      },
    ]
  ),
  mk(
    'campus-posts-grid',
    'Campus Updates Query Cards',
    'Posts',
    'Dynamic Custom Pages / Updates grid card layout.',
    [
      {
        id: createBlockId(),
        type: 'QUERY_LOOP',
        content: {
          sourceMode: 'pages',
          layoutMode: 'grid',
          columns: 3,
          perPage: 6,
          showImage: true,
          showDate: true,
          showExcerpt: true,
        },
        styles: {},
      },
    ]
  ),

  // ── Pages (§15.1) ───────────────────────────────────────────────────────
  mk(
    'page-blog-home',
    'Page Blog Home',
    'Pages',
    'Opening intro, dynamic latest updates query loop, and a call-to-action strip.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        layout: { type: 'constrained', contentSize: '960px' },
        styles: { dimensions: { blockGap: '20px', padding: { top: '24px', bottom: '24px', left: '16px', right: '16px' } } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Latest Updates', level: 2 }, styles: {} },
          { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Stay informed with news, events, and announcements from across the campus.' }, styles: {} },
          {
            id: createBlockId(),
            type: 'QUERY_LOOP',
            content: { sourceMode: 'pages', layoutMode: 'grid', columns: 3, perPage: 6, showImage: true, showDate: true, showExcerpt: true },
            styles: {},
          },
          {
            id: createBlockId(),
            type: 'GROUP',
            content: {},
            styles: { color: { background: '#eff6ff' }, border: { radius: '14px', width: '1px', style: 'solid', color: '#bfdbfe' }, dimensions: { padding: { top: '20px', right: '20px', bottom: '20px', left: '20px' } } },
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Subscribe to Campus Updates', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'BUTTON', content: { text: 'Contact Us', url: '/contact' }, styles: {} },
            ],
          },
        ],
      },
    ]
  ),
  mk(
    'page-bio-card',
    'Page Bio Card',
    'Pages',
    'Portrait image, short biography group, and social icon links.',
    [
      {
        id: createBlockId(),
        type: 'COLUMNS',
        content: { columnWidths: [35, 65], stackOnMobile: true },
        styles: { dimensions: { blockGap: '24px' } },
        children: [
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              { id: createBlockId(), type: 'IMAGE', content: { url: '', alt: 'Portrait' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'About the Author', level: 2 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Add a short biography or department overview here.' }, styles: {} },
              {
                id: createBlockId(),
                type: 'SOCIAL_ICONS',
                content: { size: 'medium', openInNewTab: true },
                styles: {},
                children: [
                  { id: createBlockId(), type: 'SOCIAL_ICON', content: { service: 'twitter', url: '#', label: 'Twitter' }, styles: {} },
                  { id: createBlockId(), type: 'SOCIAL_ICON', content: { service: 'linkedin', url: '#', label: 'LinkedIn' }, styles: {} },
                ],
              },
            ],
          },
        ],
      },
    ]
  ),
  mk(
    'coming-soon-cover',
    'Coming Soon',
    'Pages',
    'Full-height Cover hero with headline, note, and action button.',
    [
      {
        id: createBlockId(),
        type: 'COVER',
        content: { backgroundType: 'color', overlayOpacity: 40, fullHeight: true, contentPosition: 'center-center' },
        styles: { color: { background: '#0f172a', text: '#ffffff' } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Coming Soon', level: 1 }, styles: {} },
          { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'This page is being prepared. Please check back later.' }, styles: {} },
          { id: createBlockId(), type: 'BUTTON', content: { text: 'Contact Us', url: '/contact' }, styles: {} },
        ],
      },
    ]
  ),
  mk(
    'staff-profile-page',
    'Staff / Faculty Profile Page',
    'Pages',
    'Full academic staff profile with hero banner, 33/67 photo & bio split, qualifications table, and expandable tabs.',
    [
      {
        id: createBlockId(),
        type: 'COVER',
        content: { backgroundType: 'color', overlayOpacity: 75, overlayColor: '#0f172a', contentPosition: 'center-left' },
        styles: {
          color: { background: '#0f172a', text: '#ffffff' },
          dimensions: { minHeight: '220px', padding: { top: '32px', right: '32px', bottom: '32px', left: '32px' } },
          border: { radius: '16px' },
        },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Faculty & Staff Profile', level: 1 }, styles: { color: { text: '#ffffff' } } },
          { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Department of Computer Science · Academic Leadership & Research' }, styles: { color: { text: '#cbd5e1' } } },
        ],
      },
      {
        id: createBlockId(),
        type: 'COLUMNS',
        content: { columnWidths: [33.3, 66.7], stackOnMobile: true },
        styles: { dimensions: { margin: { top: '24px' } } },
        children: [
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              { id: createBlockId(), type: 'IMAGE', content: { url: '', alt: 'Staff portrait photograph', showCaption: false }, styles: { border: { radius: '14px' } } },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Email: faculty@college.edu\nOffice: Block A, Room 204\nConsultation: Mon–Fri, 2:00–4:00 PM' }, styles: { dimensions: { padding: { top: '12px', right: '14px', bottom: '12px', left: '14px' } }, color: { background: '#f8fafc' }, border: { radius: '10px', width: '1px', style: 'solid', color: '#e2e8f0' } } },
              { id: createBlockId(), type: 'BUTTON', content: { text: 'Download Curriculum Vitae', url: '#' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'COLUMN',
            content: {},
            styles: {},
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Dr. A. Kumar, Ph.D.', level: 2 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Professor & Head of Department with 16+ years of teaching and funded research experience in Distributed Systems, Applied AI, and Educational Technology.' }, styles: {} },
              { id: createBlockId(), type: 'HEADING', content: { text: 'Academic Qualifications', level: 3 }, styles: {} },
              {
                id: createBlockId(),
                type: 'TABLE',
                content: {
                  headers: ['Degree', 'Specialization', 'Institution', 'Year'],
                  rows: [
                    ['Ph.D.', 'Computer Science & Engineering', 'Anna University', '2014'],
                    ['M.E.', 'Software Engineering', 'PSG College of Technology', '2009'],
                    ['B.E.', 'Computer Science', 'Bharathiar University', '2007'],
                  ],
                  striped: true,
                },
                styles: {},
              },
              {
                id: createBlockId(),
                type: 'ACCORDION',
                content: {
                  items: [
                    { title: 'Selected Research Publications', body: 'Published 34+ peer-reviewed journal papers in IEEE, Springer, and Elsevier indexed conferences.' },
                    { title: 'Courses Taught', body: 'Data Structures, Cloud Architecture, Machine Learning Systems, and Research Methodology.' },
                    { title: 'Awards & Memberships', body: 'Senior Member IEEE, Best Faculty Researcher Award (2023).' },
                  ],
                },
                styles: {},
              },
            ],
          },
        ],
      },
    ]
  ),

  // ── Posts / Archive (§15.2 & §15.11) ────────────────────────────────────
  mk(
    'archive-standard-card',
    'Archive Standard',
    'Posts',
    'Image, post title, date, excerpt, and read more link.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '16px', right: '16px', bottom: '16px', left: '16px' } } },
        children: [
          { id: createBlockId(), type: 'POST_FEATURED_IMAGE', content: { aspectRatio: '16:9', objectFit: 'cover' }, styles: {} },
          { id: createBlockId(), type: 'POST_TITLE', content: { level: 3, isLink: true }, styles: {} },
          { id: createBlockId(), type: 'POST_DATE', content: { format: 'date' }, styles: {} },
          { id: createBlockId(), type: 'POST_EXCERPT', content: { moreText: 'Read more' }, styles: {} },
          { id: createBlockId(), type: 'READ_MORE', content: { content: 'Read More' }, styles: {} },
        ],
      },
    ],
    { blockTypes: ['QUERY_LOOP'] }
  ),
  mk(
    'archive-grid',
    'Archive Grid',
    'Posts',
    'Three-column dynamic query loop grid for archives.',
    [
      {
        id: createBlockId(),
        type: 'QUERY_LOOP',
        content: { sourceMode: 'pages', layoutMode: 'grid', columns: 3, perPage: 9, showImage: true, showDate: true, showExcerpt: true },
        styles: {},
      },
    ],
    { blockTypes: ['QUERY_LOOP'] }
  ),

  // ── Post formats (§15.3) ────────────────────────────────────────────────
  mk(
    'format-audio',
    'Format Audio',
    'Post formats',
    'Artwork thumbnail, heading, and an embedded audio player.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { blockGap: '12px' } },
        children: [
          { id: createBlockId(), type: 'IMAGE', content: { url: '', alt: 'Episode artwork' }, styles: {} },
          { id: createBlockId(), type: 'HEADING', content: { text: 'Audio Post Title', level: 2 }, styles: {} },
          { id: createBlockId(), type: 'AUDIO', content: { url: '', caption: '' }, styles: {} },
        ],
      },
    ],
    { blockTypes: ['AUDIO'] }
  ),
  mk(
    'format-link',
    'Format Link',
    'Post formats',
    'Highlighted external or internal link strip.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { color: { background: '#f8fafc' }, border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' }, dimensions: { padding: { top: '18px', right: '18px', bottom: '18px', left: '18px' } } },
        children: [
          { id: createBlockId(), type: 'BUTTON', content: { text: 'Read the linked article', url: '#', variant: 'outline' }, styles: {} },
        ],
      },
    ]
  ),

  // ── About / Contact / Gallery (§15.4–§15.6, §15.10) ────────────────────
  mk(
    'about-row',
    'About Row',
    'About',
    'Image and text columns for department or campus introductions.',
    [
      {
        id: createBlockId(),
        type: 'MEDIA_TEXT',
        content: { mediaType: 'image', mediaUrl: '', mediaPosition: 'left', mediaWidth: 45 },
        styles: {},
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'About Our Campus', level: 2 }, styles: {} },
          { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Describe your institution, vision, and academic strengths here.' }, styles: {} },
        ],
      },
    ]
  ),
  mk(
    'contact-centered-hero',
    'Contact Centered Hero',
    'Contact',
    'Centered contact heading with details and a primary action.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { blockGap: '14px', padding: { top: '28px', bottom: '28px' } }, typography: { textAlign: 'center' } },
        children: [
          { id: createBlockId(), type: 'HEADING', content: { text: 'Contact Us', level: 1 }, styles: {} },
          { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Reach the admissions office for course details and campus visits.' }, styles: {} },
          { id: createBlockId(), type: 'BUTTON', content: { text: 'Send Enquiry', url: '/contact' }, styles: {} },
        ],
      },
    ]
  ),
  mk(
    'gallery-grid',
    'Gallery Grid',
    'Gallery',
    'Responsive image gallery grid.',
    [
      { id: createBlockId(), type: 'GALLERY', content: { columns: 3, gap: '12px', variation: 'grid', linkType: 'lightbox' }, styles: {}, children: [] },
    ],
    { blockTypes: ['GALLERY', 'IMAGE'] }
  ),
  mk(
    'alternating-media-text',
    'Alternating Media & Text',
    'Featured',
    'Media and text rows for campus facilities or highlights.',
    [
      {
        id: createBlockId(),
        type: 'GROUP',
        content: {},
        styles: { dimensions: { blockGap: '24px' } },
        children: [
          {
            id: createBlockId(),
            type: 'MEDIA_TEXT',
            content: { mediaType: 'image', mediaUrl: '', mediaPosition: 'left', mediaWidth: 45 },
            styles: {},
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Modern Laboratories', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Hands-on research spaces for students and faculty.' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'MEDIA_TEXT',
            content: { mediaType: 'image', mediaUrl: '', mediaPosition: 'right', mediaWidth: 45 },
            styles: {},
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Student Support', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Mentoring, counseling, and career guidance for every student.' }, styles: {} },
            ],
          },
        ],
      },
    ]
  ),

  // ── Header & Footer (§15.7–§15.8) ───────────────────────────────────────
  ({
    ...mk(
      'header-default',
      'Header Default',
      'Header',
      'Site logo, title, and primary navigation.',
      [
        {
          id: createBlockId(),
          type: 'GROUP',
          content: {},
          layout: { type: 'flex', direction: 'row', justifyContent: 'space-between', alignItems: 'center' },
          styles: { dimensions: { padding: { top: '12px', right: '24px', bottom: '12px', left: '24px' } } },
          children: [
            { id: createBlockId(), type: 'SITE_LOGO', content: {}, styles: {} },
            { id: createBlockId(), type: 'SITE_TITLE', content: { level: 3 }, styles: {} },
            { id: createBlockId(), type: 'NAVIGATION', content: {}, styles: {} },
          ],
        },
      ]
    ),
    templateAreas: ['HEADER'] as CustomTemplateType[],
  }),
  ({
    ...mk(
      'header-sticky',
      'Header Sticky',
      'Header',
      'Sticky header group with logo and navigation.',
      [
        {
          id: createBlockId(),
          type: 'GROUP',
          content: {},
          layout: { type: 'flex', direction: 'row', justifyContent: 'space-between', alignItems: 'center' },
          styles: { position: { type: 'sticky', top: '0px', zIndex: 30 }, dimensions: { padding: { top: '12px', right: '24px', bottom: '12px', left: '24px' } } },
          children: [
            { id: createBlockId(), type: 'SITE_LOGO', content: {}, styles: {} },
            { id: createBlockId(), type: 'NAVIGATION', content: {}, styles: {} },
          ],
        },
      ]
    ),
    templateAreas: ['HEADER'] as CustomTemplateType[],
  }),
  ({
    ...mk(
      'footer-default',
      'Footer Default',
      'Footer',
      'Footer with site title, short note, and social icons.',
      [
        {
          id: createBlockId(),
          type: 'GROUP',
          content: {},
          styles: { color: { background: '#0f172a', text: '#f8fafc' }, dimensions: { padding: { top: '28px', right: '24px', bottom: '28px', left: '24px' }, blockGap: '12px' } },
          children: [
            { id: createBlockId(), type: 'SITE_TITLE', content: { level: 3 }, styles: {} },
            { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Official college portal.' }, styles: {} },
            {
              id: createBlockId(),
              type: 'SOCIAL_ICONS',
              content: { size: 'small', openInNewTab: true },
              styles: {},
              children: [
                { id: createBlockId(), type: 'SOCIAL_ICON', content: { service: 'twitter', url: '#', label: 'Twitter' }, styles: {} },
              ],
            },
          ],
        },
      ]
    ),
    templateAreas: ['FOOTER'] as CustomTemplateType[],
  }),

  // ── Hidden Template Blueprints (§15.12) ────────────────────────────────
  ({
    ...mk(
      'template-default-page',
      'Default Page Template',
      'Templates',
      'Page title followed by the page content slot.',
      [
        { id: createBlockId(), type: 'POST_TITLE', content: { level: 1 }, styles: {} },
        { id: createBlockId(), type: 'POST_CONTENT', content: {}, styles: {} },
      ]
    ),
    inserter: false,
    templateAreas: ['PAGE'] as CustomTemplateType[],
  }),
  ({
    ...mk(
      'template-pages-sidebar',
      'Pages Sidebar Template',
      'Templates',
      'Two-column page template with content slot and sidebar widgets.',
      [
        {
          id: createBlockId(),
          type: 'COLUMNS',
          content: { columnWidths: [70, 30], stackOnMobile: true },
          styles: { dimensions: { blockGap: '32px' } },
          children: [
            {
              id: createBlockId(),
              type: 'COLUMN',
              content: {},
              styles: {},
              children: [
                { id: createBlockId(), type: 'POST_CONTENT', content: {}, styles: {} },
              ],
            },
            {
              id: createBlockId(),
              type: 'COLUMN',
              content: {},
              styles: {},
              children: [
                { id: createBlockId(), type: 'WIDGET_GROUP', content: { title: 'Sidebar' }, styles: {}, children: [
                  { id: createBlockId(), type: 'SEARCH', content: {}, styles: {} },
                  { id: createBlockId(), type: 'LATEST_POSTS', content: {}, styles: {} },
                ] },
              ],
            },
          ],
        },
      ]
    ),
    inserter: false,
    templateAreas: ['PAGE'] as CustomTemplateType[],
  }),
  ({
    ...mk(
      'template-pages-no-title',
      'Pages No Title Template',
      'Templates',
      'Page content slot without a page title header.',
      [
        {
          id: createBlockId(),
          type: 'GROUP',
          content: {},
          layout: { type: 'constrained', contentSize: '840px' },
          styles: {},
          children: [
            { id: createBlockId(), type: 'POST_CONTENT', content: {}, styles: {} },
          ],
        },
      ]
    ),
    inserter: false,
    templateAreas: ['PAGE'] as CustomTemplateType[],
  }),
];
