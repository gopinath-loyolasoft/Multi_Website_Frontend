import {
  EditorBlock,
  EditorBlockCategory,
  EditorBlockSupports,
  EditorBlockType,
} from '../types/customPageEditor.types';
import { createBlockId } from '../utils/blockTree';
import {
  WP_CORE_BLOCK_SCHEMAS,
  WpBlockStyleVariation,
  WpCoreBlockSchema,
} from './wpCoreBlockSchemas';

export interface BlockCatalogEntry {
  type: EditorBlockType;
  label: string;
  category: EditorBlockCategory;
  description: string;
  keywords: string[];
  isContainer?: boolean;
  isChildOnly?: boolean;
  parentTypes?: EditorBlockType[];
  allowedChildTypes?: EditorBlockType[];
  defaultChildType?: EditorBlockType;
  supports?: EditorBlockSupports;
  iconName: string;
  createDefault: () => EditorBlock;
}

export const getAllowedChildTypes = (
  parentType: EditorBlockType,
  explicitAllowed?: EditorBlockType[]
): EditorBlockType[] => {
  if (explicitAllowed && explicitAllowed.length > 0) return explicitAllowed;
  const schemaAllowed = findCatalogEntry(parentType)?.allowedChildTypes;
  if (schemaAllowed && schemaAllowed.length > 0) return schemaAllowed;
  return BLOCK_CATALOG.filter((b) => !b.isChildOnly).map((b) => b.type);
};

const baseBlock = (
  type: EditorBlockType,
  content: Record<string, any> = {},
  extra: Partial<EditorBlock> = {}
): EditorBlock => ({
  id: createBlockId(),
  type,
  content,
  styles: extra.styles || {},
  layout: extra.layout,
  children: extra.children,
  label: extra.label,
  patternId: extra.patternId,
});

export const BLOCK_CATALOG: BlockCatalogEntry[] = [
  // ── Text Blocks ──────────────────────────────────────────────────────────────
  {
    type: 'TEXT_BLOCK',
    label: 'Text Block',
    category: 'Text',
    description: 'Editable text field with font family, sizes & styling.',
    keywords: ['text', 'text block', 'field', 'editable', 'label'],
    iconName: 'Type',
    createDefault: () =>
      baseBlock('TEXT_BLOCK', { text: 'Double click to edit' }, {
        styles: { typography: { fontFamily: 'Calibri', fontSize: '16px', lineHeight: '1.5' } },
      }),
  },
  {
    type: 'HEADING',
    label: 'Heading',
    category: 'Text',
    description: 'Introduce new sections with H1–H6 headings.',
    keywords: ['heading', 'title', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle'],
    iconName: 'Heading',
    createDefault: () =>
      baseBlock('HEADING', { text: 'Section Heading', level: 2 }, {
        styles: { typography: { fontSize: '32px', fontWeight: '700', lineHeight: '1.25' } },
      }),
  },
  {
    type: 'PARAGRAPH',
    label: 'Paragraph',
    category: 'Text',
    description: 'Start with the basic building block of all narrative text.',
    keywords: ['text', 'paragraph', 'body', 'p'],
    iconName: 'AlignLeft',
    createDefault: () =>
      baseBlock('PARAGRAPH', { text: 'Write compelling content for your college website here.' }, {
        styles: { typography: { fontSize: '16px', lineHeight: '1.65' } },
      }),
  },
  {
    type: 'LIST',
    label: 'List',
    category: 'Text',
    description: 'Create bulleted or numbered lists.',
    keywords: ['list', 'bullets', 'ul', 'ol', 'steps'],
    isContainer: true,
    iconName: 'List',
    createDefault: () =>
      baseBlock(
        'LIST',
        { ordered: false, listStyleType: 'disc' },
        {
          children: [
            baseBlock('LIST_ITEM', { text: 'NAAC Accredited Programs', richText: '' }),
            baseBlock('LIST_ITEM', { text: 'Modern Research Laboratories', richText: '' }),
            baseBlock('LIST_ITEM', { text: '100% Placement Support', richText: '' }),
          ],
        }
      ),
  },
  {
    type: 'LIST_ITEM',
    label: 'List Item',
    category: 'Text',
    description: 'One item inside a List block. Supports indent, rich text, and per-item styles.',
    keywords: ['list item', 'li', 'bullet'],
    isChildOnly: true,
    iconName: 'List',
    createDefault: () => baseBlock('LIST_ITEM', { text: 'List item', richText: '', level: 0 }),
  },
  {
    type: 'QUOTE',
    label: 'Quote',
    category: 'Text',
    description: 'Highlight leadership quotes or student testimonials.',
    keywords: ['quote', 'blockquote', 'citation', 'message'],
    iconName: 'Quote',
    createDefault: () =>
      baseBlock('QUOTE', {
        text: 'Education is the most powerful weapon which you can use to change the world.',
        citation: 'Principal / Chancellor',
      }),
  },
  {
    type: 'PULLQUOTE',
    label: 'Pullquote',
    category: 'Text',
    description: 'Emphasize an editorial excerpt with distinct top and bottom rules.',
    keywords: ['pullquote', 'quote', 'callout', 'blockquote'],
    iconName: 'Quote',
    createDefault: () =>
      baseBlock('PULLQUOTE', {
        text: 'Empowering scholars to innovate with purpose and integrity.',
        citation: 'Academic Vision 2030',
      }),
  },
  {
    type: 'CLASSIC',
    label: 'Classic',
    category: 'Text',
    description: 'Legacy rich-text HTML block compatible with classic WordPress formatting.',
    keywords: ['classic', 'rich text', 'html', 'wysiwyg'],
    iconName: 'FileText',
    createDefault: () =>
      baseBlock('CLASSIC', {
        html: '<p>Classic rich-text content block. Edit markup or switch cleanly to native blocks.</p>',
      }),
  },
  {
    type: 'FOOTNOTES',
    label: 'Footnotes',
    category: 'Text',
    description: 'Numbered citation references and academic footnotes section.',
    keywords: ['footnotes', 'citations', 'references', 'notes'],
    iconName: 'BookOpen',
    createDefault: () =>
      baseBlock('FOOTNOTES', {
        items: ['NAAC Accreditation Report (Cycle III).', 'Annual Institutional Placement Review.'],
      }),
  },
  {
    type: 'DETAILS',
    label: 'Details',
    category: 'Text',
    description: 'Hide and reveal additional text behind a summary toggle.',
    keywords: ['details', 'summary', 'toggle', 'faq', 'disclosure'],
    isContainer: true,
    iconName: 'ChevronDownSquare',
    createDefault: () =>
      baseBlock(
        'DETAILS',
        {
          summary: 'Click to view eligibility details',
          openByDefault: false,
          name: '',
        },
        {
          children: [
            baseBlock('PARAGRAPH', {
              text: 'Minimum 60% aggregate in Physics, Chemistry, and Mathematics.',
            }),
          ],
        }
      ),
  },
  {
    type: 'CODE',
    label: 'Code',
    category: 'Text',
    description: 'Display formatted code snippets.',
    keywords: ['code', 'snippet', 'programming'],
    iconName: 'Code2',
    createDefault: () =>
      baseBlock('CODE', { code: '// Sample syllabus snippet\nprint("Hello Campus")' }),
  },
  {
    type: 'PREFORMATTED',
    label: 'Preformatted',
    category: 'Text',
    description: 'Preserve spaces, tabs, and line breaks verbatim.',
    keywords: ['preformatted', 'pre', 'whitespace'],
    iconName: 'FileText',
    createDefault: () =>
      baseBlock('PREFORMATTED', { text: 'Schedule Timings:\n  Morning: 09:00 AM\n  Evening: 04:00 PM' }),
  },
  {
    type: 'POETRY',
    label: 'Poetry',
    category: 'Text',
    description: 'Display poetry, lyrics, and literary text with preserved spaces and line breaks.',
    keywords: ['poetry', 'verse', 'poem', 'lyrics'],
    iconName: 'Feather',
    createDefault: () =>
      baseBlock('POETRY', { text: 'Knowledge lights the path ahead,\nWhere curiosity is led.' }),
  },
  {
    type: 'MATH',
    label: 'Math',
    category: 'Text',
    description: 'Display mathematical notation with LaTeX or MathML.',
    keywords: ['math', 'latex', 'mathml', 'equation', 'formula'],
    iconName: 'Sigma',
    createDefault: () =>
      baseBlock('MATH', {
        format: 'latex',
        expression: 'E = mc^2',
      }),
  },

  // ── Design & Layout Blocks ───────────────────────────────────────────────────
  {
    type: 'GROUP',
    label: 'Group',
    category: 'Design',
    description: 'Gather blocks inside a styled container with background, padding, and borders.',
    keywords: ['group', 'container', 'section', 'box', 'wrapper'],
    isContainer: true,
    iconName: 'BoxSelect',
    createDefault: () =>
      baseBlock(
        'GROUP',
        {},
        {
          layout: { type: 'constrained', contentSize: '1120px' },
          styles: {
            dimensions: {
              padding: { top: '32px', right: '24px', bottom: '32px', left: '24px' },
              blockGap: '16px',
            },
            color: { background: '#f8fafc' },
            border: { radius: '12px' },
          },
          children: [
            baseBlock('HEADING', { text: 'Grouped Section Title', level: 2 }),
            baseBlock('PARAGRAPH', { text: 'Add any blocks inside this Group container.' }),
          ],
        }
      ),
  },
  {
    type: 'ROW',
    label: 'Row',
    category: 'Design',
    description: 'Arrange child blocks horizontally in a flexible row.',
    keywords: ['row', 'flex', 'horizontal', 'inline'],
    isContainer: true,
    iconName: 'Columns2',
    createDefault: () =>
      baseBlock(
        'ROW',
        {},
        {
          layout: { type: 'flex', direction: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
          styles: { dimensions: { blockGap: '16px' } },
          children: [
            baseBlock('PARAGRAPH', { text: 'Left item inside Row' }),
            baseBlock('BUTTON', { text: 'Action', url: '/admissions' }),
          ],
        }
      ),
  },
  {
    type: 'STACK',
    label: 'Stack',
    category: 'Design',
    description: 'Stack child blocks vertically with consistent spacing.',
    keywords: ['stack', 'vertical', 'flex column'],
    isContainer: true,
    iconName: 'Rows3',
    createDefault: () =>
      baseBlock(
        'STACK',
        {},
        {
          layout: { type: 'flex', direction: 'column', alignItems: 'stretch' },
          styles: { dimensions: { blockGap: '16px' } },
          children: [
            baseBlock('HEADING', { text: 'Stacked Block', level: 3 }),
            baseBlock('PARAGRAPH', { text: 'Clean vertical stack layout.' }),
          ],
        }
      ),
  },
  {
    type: 'GRID',
    label: 'Grid',
    category: 'Design',
    description: 'Display cards or blocks in a responsive multi-column CSS grid.',
    keywords: ['grid', 'cards', 'matrix', 'responsive'],
    isContainer: true,
    iconName: 'LayoutGrid',
    createDefault: () =>
      baseBlock(
        'GRID',
        {},
        {
          layout: { type: 'grid', columns: 3, minColumnWidth: '240px' },
          styles: { dimensions: { blockGap: '20px' } },
          children: [
            baseBlock('GROUP', {}, {
              styles: { dimensions: { padding: { top: '20px', right: '20px', bottom: '20px', left: '20px' } }, color: { background: '#ffffff' }, border: { width: '1px', style: 'solid', color: '#e2e8f0', radius: '12px' } },
              children: [baseBlock('HEADING', { text: 'Card 1', level: 4 }), baseBlock('PARAGRAPH', { text: 'Description here.' })],
            }),
            baseBlock('GROUP', {}, {
              styles: { dimensions: { padding: { top: '20px', right: '20px', bottom: '20px', left: '20px' } }, color: { background: '#ffffff' }, border: { width: '1px', style: 'solid', color: '#e2e8f0', radius: '12px' } },
              children: [baseBlock('HEADING', { text: 'Card 2', level: 4 }), baseBlock('PARAGRAPH', { text: 'Description here.' })],
            }),
            baseBlock('GROUP', {}, {
              styles: { dimensions: { padding: { top: '20px', right: '20px', bottom: '20px', left: '20px' } }, color: { background: '#ffffff' }, border: { width: '1px', style: 'solid', color: '#e2e8f0', radius: '12px' } },
              children: [baseBlock('HEADING', { text: 'Card 3', level: 4 }), baseBlock('PARAGRAPH', { text: 'Description here.' })],
            }),
          ],
        }
      ),
  },
  {
    type: 'COLUMNS',
    label: 'Columns',
    category: 'Design',
    description: 'Split content cleanly into customizable side-by-side columns.',
    keywords: ['columns', '2 column', 'split', 'layout'],
    isContainer: true,
    iconName: 'Columns3',
    createDefault: () =>
      baseBlock(
        'COLUMNS',
        { columnCount: 2 },
        {
          layout: { type: 'grid', columns: 2 },
          styles: { dimensions: { blockGap: '24px' } },
          children: [
            baseBlock('COLUMN', { widthPercent: 50 }, {
              children: [baseBlock('HEADING', { text: 'Left Column', level: 3 }), baseBlock('PARAGRAPH', { text: 'Column content...' })],
            }),
            baseBlock('COLUMN', { widthPercent: 50 }, {
              children: [baseBlock('HEADING', { text: 'Right Column', level: 3 }), baseBlock('PARAGRAPH', { text: 'Column content...' })],
            }),
          ],
        }
      ),
  },
  {
    type: 'COLUMN',
    label: 'Column',
    category: 'Design',
    description: 'One column inside a Columns block.',
    keywords: ['column', 'col'],
    isContainer: true,
    isChildOnly: true,
    iconName: 'Columns3',
    createDefault: () =>
      baseBlock(
        'COLUMN',
        { widthPercent: 50 },
        {
          layout: { type: 'flow' },
          children: [baseBlock('PARAGRAPH', { text: 'Column content...' })],
        }
      ),
  },
  {
    type: 'BUTTONS',
    label: 'Buttons',
    category: 'Design',
    description: 'Prompt visitors to take action with one or more styled buttons.',
    keywords: ['buttons', 'cta', 'action', 'link'],
    isContainer: true,
    iconName: 'MousePointerClick',
    createDefault: () =>
      baseBlock(
        'BUTTONS',
        {},
        {
          layout: { type: 'flex', direction: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
          styles: { dimensions: { blockGap: '12px' } },
          children: [
            baseBlock('BUTTON', { text: 'Apply Now', url: '/admissions', variant: 'fill', openInNewTab: false }),
          ],
        }
      ),
  },
  {
    type: 'BUTTON',
    label: 'Button',
    category: 'Design',
    description: 'Single call-to-action button. WordPress deprecated standalone Button; use it as a child of Buttons.',
    keywords: ['button', 'cta', 'link'],
    iconName: 'SquareArrowOutUpRight',
    createDefault: () =>
      baseBlock('BUTTON', { text: 'Learn More', url: '/contact', variant: 'fill', openInNewTab: false }, {
        styles: {
          color: { background: '#1d4ed8', text: '#ffffff' },
          border: { radius: '8px' },
          dimensions: { padding: { top: '12px', right: '24px', bottom: '12px', left: '24px' } },
        },
      }),
  },
  {
    type: 'ACCORDION',
    label: 'Accordion',
    category: 'Design',
    description: 'Expandable FAQ or program syllabus accordion items.',
    keywords: ['accordion', 'faq', 'collapse', 'expand'],
    isContainer: true,
    allowedChildTypes: ['ACCORDION_ITEM'],
    iconName: 'ListCollapse',
    createDefault: () =>
      baseBlock(
        'ACCORDION',
        { autoClose: true, showIcon: true, iconPosition: 'right', headingLevel: 3 },
        {
          layout: { type: 'constrained', contentSize: '1120px' },
          children: [
            baseBlock(
              'ACCORDION_ITEM',
              { title: 'How do I apply for UG admissions?', initiallyOpen: false },
              {
                children: [
                  baseBlock('PARAGRAPH', {
                    text: 'Submit the online inquiry form via the Admissions portal.',
                  }),
                ],
              }
            ),
            baseBlock(
              'ACCORDION_ITEM',
              { title: 'Are merit scholarships available?', initiallyOpen: false },
              {
                children: [
                  baseBlock('PARAGRAPH', {
                    text: 'Yes, scholarships cover up to 100% tuition for top rank holders.',
                  }),
                ],
              }
            ),
          ],
        }
      ),
  },
  {
    type: 'ACCORDION_ITEM',
    label: 'Accordion Item',
    category: 'Design',
    description: 'One accordion heading and its collapsible content panel.',
    keywords: ['accordion item', 'panel', 'faq'],
    isContainer: true,
    isChildOnly: true,
    iconName: 'ListCollapse',
    createDefault: () =>
      baseBlock(
        'ACCORDION_ITEM',
        { title: 'New Accordion Question', initiallyOpen: false },
        { children: [baseBlock('PARAGRAPH', { text: 'Write detailed answer here...' })] }
      ),
  },
  {
    type: 'SEPARATOR',
    label: 'Separator',
    category: 'Design',
    description: 'Create a visual break between sections with a horizontal divider.',
    keywords: ['separator', 'divider', 'hr', 'line'],
    iconName: 'Minus',
    createDefault: () =>
      baseBlock('SEPARATOR', { styleVariant: 'default', align: 'left' }, {
        styles: { color: { text: '#cbd5e1' }, dimensions: { margin: { top: '24px', bottom: '24px' } } },
      }),
  },
  {
    type: 'SPACER',
    label: 'Spacer',
    category: 'Design',
    description: 'Add controlled vertical breathing room between blocks.',
    keywords: ['spacer', 'gap', 'height', 'padding'],
    iconName: 'MoveVertical',
    createDefault: () => baseBlock('SPACER', { height: '48px' }),
  },
  {
    type: 'MORE',
    label: 'More',
    category: 'Design',
    description: 'Mark a Read More excerpt break between teaser and full content.',
    keywords: ['more', 'read more', 'teaser', 'excerpt', 'break'],
    iconName: 'Scissors',
    createDefault: () => baseBlock('MORE', { text: 'Read more', hideTeaser: false }),
  },
  {
    type: 'PAGE_BREAK',
    label: 'Page Break',
    category: 'Design',
    description: 'Split long multi-part handbooks or syllabi across logical pages.',
    keywords: ['page break', 'nextpage', 'pagination', 'split'],
    iconName: 'SplitSquareHorizontal',
    createDefault: () => baseBlock('PAGE_BREAK', { label: 'Page Break' }),
  },

  // ── Media Blocks ─────────────────────────────────────────────────────────────
  {
    type: 'IMAGE',
    label: 'Image',
    category: 'Media',
    description: 'Insert an image from Media Library or live URL with caption and aspect controls.',
    keywords: ['image', 'photo', 'picture', 'media'],
    iconName: 'Image',
    createDefault: () =>
      baseBlock('IMAGE', {
        url: '',
        originalUrl: '',
        alt: 'Campus photograph',
        decorative: false,
        titleAttr: '',
        caption: '',
        captionHtml: '',
        showCaption: false,
        aspectRatio: 'auto',
        objectFit: 'cover',
        focalPoint: { x: 50, y: 50 },
        resolution: 'full',
        linkType: 'none',
        linkUrl: '',
        openInNewTab: false,
        editDescription: '',
      }, {
        styles: { border: { radius: '12px' } },
      }),
  },
  {
    type: 'COVER',
    label: 'Cover',
    category: 'Media',
    description: 'Hero banner with background image or gradient and overlay text blocks.',
    keywords: ['cover', 'hero', 'banner', 'overlay'],
    isContainer: true,
    iconName: 'ImagePlus',
    createDefault: () =>
      baseBlock(
        'COVER',
        {
          backgroundType: 'image',
          backgroundImage: '',
          backgroundVideo: '',
          videoPoster: '',
          useFeaturedImage: false,
          overlayColor: '#0f172a',
          overlayOpacity: 55,
          fixedBackground: false,
          repeatedBackground: false,
          focalPoint: { x: 50, y: 50 },
          alt: '',
          resolution: 'full',
          contentPosition: 'center-center',
          fullHeight: false,
          videoAutoplay: true,
          videoLoop: true,
          videoMuted: true,
        },
        {
          styles: {
            color: { text: '#ffffff', background: '#0f172a' },
            dimensions: { minHeight: '360px', padding: { top: '64px', right: '32px', bottom: '64px', left: '32px' } },
            border: { radius: '16px' },
          },
          children: [
            baseBlock('HEADING', { text: 'Discover Excellence at Our Campus', level: 1 }),
            baseBlock('PARAGRAPH', { text: 'Empowering future leaders through research and innovation.' }),
            baseBlock('BUTTON', { text: 'Explore Programs', url: '/courses', variant: 'fill' }),
          ],
        }
      ),
  },
  {
    type: 'GALLERY',
    label: 'Gallery',
    category: 'Media',
    description: 'Display multiple campus photographs in a responsive column grid.',
    keywords: ['gallery', 'photos', 'grid', 'images'],
    isContainer: true,
    iconName: 'Images',
    createDefault: () =>
      baseBlock(
        'GALLERY',
        {
          columns: 3,
          gap: '16px',
          images: [],
          variation: 'default',
          orderBy: 'custom',
          resolution: 'full',
          openInNewTab: false,
          aspectRatio: 'auto',
          cropImages: true,
          linkType: 'none',
          lightboxNavType: 'both',
          caption: '',
          captionHtml: '',
          showCaption: false,
          gridMaxColumns: 4,
          gridMinColumnWidth: '180px',
          dynamicSource: false,
        },
        { children: [] }
      ),
  },
  {
    type: 'MEDIA_TEXT',
    label: 'Media & Text',
    category: 'Media',
    description: 'Place an image or video alongside rich text content in a two-column layout.',
    keywords: ['media text', 'split', 'image text'],
    isContainer: true,
    iconName: 'PanelLeft',
    createDefault: () =>
      baseBlock(
        'MEDIA_TEXT',
        {
          mediaType: 'image',
          mediaUrl: '',
          mediaPosition: 'left',
          mediaWidth: 48,
          stackOnMobile: true,
          cropToFill: false,
          focalPoint: { x: 50, y: 50 },
          mediaAlt: '',
          mediaResolution: 'full',
          mediaLinkType: 'none',
          mediaLinkUrl: '',
          mediaOpenInNewTab: false,
          verticalAlign: 'center',
          mediaPoster: '',
        },
        {
        children: [
          baseBlock('HEADING', { text: 'Feature Spotlight', level: 3 }),
          baseBlock('PARAGRAPH', { text: 'Describe your campus facilities or academic highlights here.' }),
        ],
      }),
  },
  {
    type: 'VIDEO',
    label: 'Video',
    category: 'Media',
    description: 'Embed uploaded MP4/WebM campus videos with playback controls.',
    keywords: ['video', 'mp4', 'player'],
    iconName: 'Video',
    createDefault: () =>
      baseBlock('VIDEO', {
        url: '',
        posterUrl: '',
        controls: true,
        autoplay: false,
        loop: false,
        muted: false,
        playsInline: true,
        preload: 'metadata',
        caption: '',
        captionHtml: '',
        showCaption: false,
        tracks: [],
      }),
  },
  {
    type: 'AUDIO',
    label: 'Audio',
    category: 'Media',
    description: 'Embed campus podcasts, lectures, or audio clips.',
    keywords: ['audio', 'mp3', 'sound', 'podcast'],
    iconName: 'Volume2',
    createDefault: () =>
      baseBlock('AUDIO', {
        url: '',
        caption: '',
        captionHtml: '',
        showCaption: false,
        autoplay: false,
        loop: false,
        controls: true,
        preload: 'metadata',
      }),
  },
  {
    type: 'FILE',
    label: 'File',
    category: 'Media',
    description: 'Provide a downloadable prospectus, syllabus PDF, or circular.',
    keywords: ['file', 'pdf', 'download', 'document', 'syllabus'],
    iconName: 'FileDown',
    createDefault: () =>
      baseBlock('FILE', {
        url: '',
        fileName: '',
        label: 'Download Academic Prospectus (PDF)',
        labelHtml: '',
        showDownloadButton: true,
        linkTo: 'media',
        openInNewTab: false,
        pdfEmbed: false,
        pdfHeight: 600,
      }),
  },
  {
    type: 'ICON',
    label: 'Icon',
    category: 'Media',
    description: 'Display a scalable vector icon with custom size and color.',
    keywords: ['icon', 'badge', 'symbol'],
    iconName: 'Sparkles',
    createDefault: () =>
      baseBlock('ICON', {
        iconName: 'GraduationCap',
        size: 36,
        label: '',
        flipHorizontal: false,
        flipVertical: false,
        rotate: 0,
      }),
  },
  {
    type: 'PLAYLIST',
    label: 'Playlist',
    category: 'Media',
    description: 'Play collected audio tracks in one waveform player.',
    keywords: ['playlist', 'audio', 'tracks', 'music', 'podcast', 'waveform'],
    iconName: 'Volume2',
    createDefault: () =>
      baseBlock('PLAYLIST', {
        tracks: [],
        playOrder: 'sequential',
        showImages: true,
        showArtist: true,
        showTrackNumbers: true,
        showTrackLength: true,
        waveformStyle: 'bars',
        waveformColor: '#2563eb',
        waveformBg: 'linear-gradient(90deg, #e2e8f0, #f8fafc)',
      }),
  },

  // ── Theme Blocks (100% Pure WordPress / Custom Page Editor Owned) ────────────
  {
    type: 'SITE_LOGO',
    label: 'Site Logo',
    category: 'Theme & College',
    description: 'Displays the college brand logo mark and optional site name.',
    keywords: ['logo', 'identity', 'brand'],
    iconName: 'GraduationCap',
    createDefault: () => baseBlock('SITE_LOGO', { width: '56px', showTitle: true }),
  },
  {
    type: 'SITE_TITLE',
    label: 'Site Title',
    category: 'Theme & College',
    description: 'Displays the institution title for header or footer templates.',
    keywords: ['site title', 'brand', 'header'],
    iconName: 'Type',
    createDefault: () => baseBlock('SITE_TITLE', { customTitle: '', tag: 'h2' }),
  },
  {
    type: 'SITE_TAGLINE',
    label: 'Site Tagline',
    category: 'Theme & College',
    description: 'Displays your site subtitle/tagline synced with Global Site Identity.',
    keywords: ['tagline', 'subtitle', 'motto', 'identity'],
    iconName: 'AlignLeft',
    createDefault: () => baseBlock('SITE_TAGLINE', { customTagline: '' }),
  },
  {
    type: 'NAVIGATION',
    label: 'Navigation',
    category: 'Theme & College',
    description: 'Build a horizontal or vertical menu linking custom pages or URLs.',
    keywords: ['navigation', 'menu', 'navbar', 'links'],
    iconName: 'Menu',
    createDefault: () =>
      baseBlock('NAVIGATION', {
        orientation: 'horizontal',
        items: [
          { label: 'Home', url: '/' },
          { label: 'Admissions', url: '/admissions-2027' },
          { label: 'Contact', url: '#contact' },
        ],
      }),
  },
  {
    type: 'BREADCRUMBS',
    label: 'Breadcrumbs',
    category: 'Theme & College',
    description: 'Show hierarchical page navigation trail.',
    keywords: ['breadcrumbs', 'navigation', 'path'],
    iconName: 'ChevronRight',
    createDefault: () => baseBlock('BREADCRUMBS', { separator: '/', rootLabel: 'Home' }),
  },
  {
    type: 'QUERY_LOOP',
    label: 'Query Loop',
    category: 'Theme & College',
    description: 'Repeatable card grid for highlights, updates, events, or announcements configured inside this page.',
    keywords: ['query loop', 'cards', 'grid', 'posts', 'highlights'],
    iconName: 'LayoutGrid',
    createDefault: () =>
      baseBlock('QUERY_LOOP', {
        columns: 3,
        showImage: true,
        showDate: true,
        items: [
          {
            title: 'Research Innovation Grants Open',
            date: '2026-12-01',
            excerpt: 'Submit faculty and student project proposals before January 15.',
            imageUrl: '',
            linkUrl: '#',
          },
          {
            title: 'Annual Convocation Ceremony',
            date: '2026-12-18',
            excerpt: 'Celebration of graduating scholars at the Main Auditorium.',
            imageUrl: '',
            linkUrl: '#',
          },
          {
            title: 'Industry Partnership Summit',
            date: '2027-01-10',
            excerpt: 'Top recruiters and alumni mentors join our campus symposium.',
            imageUrl: '',
            linkUrl: '#',
          },
        ],
      }),
  },
  {
    type: 'CUSTOM_FIELDS',
    label: 'Custom Fields',
    category: 'Theme & College',
    description: 'Display page custom field key/value metadata automatically (all fields or a selected key).',
    keywords: ['custom fields', 'metadata', 'meta', 'the_meta', 'key', 'value'],
    iconName: 'Tag',
    createDefault: () =>
      baseBlock('CUSTOM_FIELDS', {
        mode: 'all',
        keyFilter: '',
        layoutStyle: 'list',
        excludeHiddenKeys: true,
        emptyText: 'No custom fields assigned to this page yet.',
      }),
  },
  {
    type: 'TEMPLATE_PART',
    label: 'Template Part',
    category: 'Theme & College',
    description: 'Embed a synced structural Header, Footer, or Partial template part across templates or pages.',
    keywords: ['template part', 'header', 'footer', 'partial', 'structure'],
    iconName: 'LayoutTemplate',
    createDefault: () =>
      baseBlock('TEMPLATE_PART', {
        title: 'Template Part',
        area: 'header',
        templatePartId: '',
      }),
  },

  // ── Widget & Embed Blocks ────────────────────────────────────────────────────
  {
    type: 'SEARCH',
    label: 'Search',
    category: 'Widgets',
    description: 'Add a customizable search box with button position controls.',
    keywords: ['search', 'find'],
    iconName: 'Search',
    createDefault: () => baseBlock('SEARCH', { placeholder: 'Search this page...', buttonText: 'Search', buttonPosition: 'outside' }),
  },
  {
    type: 'TABLE',
    label: 'Table',
    category: 'Widgets',
    description: 'Structured rows and columns for fee schedules or academic calendars.',
    keywords: ['table', 'rows', 'columns', 'schedule', 'fees'],
    iconName: 'Table',
    createDefault: () =>
      baseBlock('TABLE', {
        headers: ['Program', 'Duration', 'Eligibility'],
        rows: [
          ['B.Tech Computer Science', '4 Years', '10+2 PCM (60%)'],
          ['M.B.A.', '2 Years', 'Any Graduation (55%)'],
        ],
        striped: true,
      }),
  },
  {
    type: 'PAGE_LIST',
    label: 'Page List',
    category: 'Widgets',
    description: 'Automatically lists published pages created in Custom Page Editor.',
    keywords: ['pages list', 'menu', 'directory'],
    iconName: 'Files',
    createDefault: () => baseBlock('PAGE_LIST', { layout: 'vertical' }),
  },
  {
    type: 'CALENDAR',
    label: 'Calendar',
    category: 'Widgets',
    description: 'Display a clean visual monthly calendar with optional highlight date.',
    keywords: ['calendar', 'month', 'date'],
    iconName: 'CalendarDays',
    createDefault: () => baseBlock('CALENDAR', { caption: 'Academic Calendar', highlightDay: 15 }),
  },
  {
    type: 'CATEGORIES_LIST',
    label: 'Categories List',
    category: 'Widgets',
    description: 'Display custom category links or dropdown.',
    keywords: ['categories', 'taxonomy', 'tags'],
    iconName: 'Tags',
    createDefault: () =>
      baseBlock('CATEGORIES_LIST', {
        displayAsDropdown: false,
        showCounts: true,
        items: [
          { name: 'Academics', count: 6, url: '#' },
          { name: 'Admissions', count: 3, url: '#' },
          { name: 'Research', count: 4, url: '#' },
        ],
      }),
  },
  {
    type: 'ARCHIVES',
    label: 'Archives',
    category: 'Widgets',
    description: 'Display monthly or yearly archive links.',
    keywords: ['archives', 'monthly', 'history'],
    iconName: 'Archive',
    createDefault: () =>
      baseBlock('ARCHIVES', {
        displayAsDropdown: false,
        showCounts: true,
        items: ['December 2026 (4)', 'November 2026 (7)', 'October 2026 (5)'],
      }),
  },
  {
    type: 'RSS',
    label: 'RSS',
    category: 'Widgets',
    description: 'Display entries from a curated RSS or campus feed list.',
    keywords: ['rss', 'feed', 'syndication', 'news'],
    iconName: 'Rss',
    createDefault: () =>
      baseBlock('RSS', {
        feedTitle: 'Campus Research & Academic Feed',
        items: [
          { title: 'AI Research Lab Annual Symposium', date: '2026-12-10', url: '#' },
          { title: 'Spring Semester Course Registration Notice', date: '2026-12-04', url: '#' },
        ],
        showDate: true,
      }),
  },
  {
    type: 'SOCIAL_ICONS',
    label: 'Social Icons',
    category: 'Widgets',
    description: 'Add links to your college social channels and official profiles.',
    keywords: ['social', 'icons', 'links', 'youtube', 'linkedin', 'instagram'],
    iconName: 'Share2',
    createDefault: () =>
      baseBlock('SOCIAL_ICONS', {
        links: [
          { network: 'Website', url: '/' },
          { network: 'LinkedIn', url: 'https://linkedin.com' },
          { network: 'YouTube', url: 'https://youtube.com' },
        ],
        iconStyle: 'filled',
        showLabels: false,
        size: 20,
        openInNewTab: true,
      }),
  },
  {
    type: 'TAG_CLOUD',
    label: 'Tag Cloud',
    category: 'Widgets',
    description: 'Display tags in a cloud where larger text means more posts.',
    keywords: ['tag cloud', 'tags', 'taxonomy', 'keywords'],
    iconName: 'Tag',
    createDefault: () =>
      baseBlock('TAG_CLOUD', {
        showCounts: false,
        smallest: 12,
        largest: 24,
        unit: 'px',
        numberOfTags: 20,
        order: 'name-asc',
        items: [
          { name: 'Admissions', count: 8, url: '#' },
          { name: 'Research', count: 12, url: '#' },
          { name: 'Campus Life', count: 5, url: '#' },
          { name: 'Placements', count: 9, url: '#' },
          { name: 'Scholarships', count: 4, url: '#' },
        ],
      }),
  },
  {
    type: 'LATEST_POSTS',
    label: 'Latest Posts',
    category: 'Widgets',
    description: 'Show your most recent posts in a list or grid.',
    keywords: ['latest posts', 'recent posts', 'blog', 'news'],
    iconName: 'FileText',
    createDefault: () =>
      baseBlock('LATEST_POSTS', {
        displayLayout: 'list',
        content: 'excerpt',
        excerptLength: 40,
        showAuthor: false,
        showDate: true,
        showFeaturedImage: true,
        numberOfPosts: 5,
        orderBy: 'newest',
        columns: 2,
        items: [
          { title: 'Spring Semester Admissions Open', date: '2026-12-10', excerpt: 'Applications are now open for all undergraduate programs.', imageUrl: '', author: 'Admissions Office', url: '#' },
          { title: 'Research Symposium 2026 Highlights', date: '2026-12-04', excerpt: 'Students presented 40 papers across engineering and sciences.', imageUrl: '', author: 'Research Cell', url: '#' },
          { title: 'Campus Placement Drive Results', date: '2026-11-28', excerpt: 'Top recruiters visited campus and selected 120 students.', imageUrl: '', author: 'Placement Cell', url: '#' },
        ],
      }),
  },
  {
    type: 'LATEST_COMMENTS',
    label: 'Latest Comments',
    category: 'Widgets',
    description: 'Show the most recent reader comments on your site.',
    keywords: ['latest comments', 'recent comments', 'discussion'],
    iconName: 'FileText',
    createDefault: () =>
      baseBlock('LATEST_COMMENTS', {
        showAvatar: true,
        showDate: true,
        showExcerpt: true,
        numberOfComments: 5,
        items: [
          { author: 'Aarav Sharma', date: '2026-12-12', excerpt: 'Great article about the new research lab facilities.', url: '#', avatarUrl: '' },
          { author: 'Priya Nair', date: '2026-12-10', excerpt: 'When is the next open house event?', url: '#', avatarUrl: '' },
        ],
      }),
  },
  {
    type: 'SHORTCODE',
    label: 'Shortcode',
    category: 'Widgets',
    description: 'Render dynamic tokens such as [site_name] or [current_year].',
    keywords: ['shortcode', 'token', 'dynamic'],
    iconName: 'Braces',
    createDefault: () => baseBlock('SHORTCODE', { code: '© [current_year] [site_name]. All Rights Reserved.' }),
  },
  {
    type: 'CUSTOM_HTML',
    label: 'Custom HTML',
    category: 'Widgets',
    description: 'Insert sanitized custom HTML markup for specialized widgets.',
    keywords: ['html', 'custom', 'markup'],
    iconName: 'FileCode2',
    createDefault: () =>
      baseBlock('CUSTOM_HTML', { html: '<div class="p-4 rounded-xl bg-blue-50 text-blue-900">Custom HTML Content</div>' }),
  },
  {
    type: 'TABS',
    label: 'Tabs',
    category: 'Design',
    description: 'A tabbed layout with tab list and panels.',
    keywords: ['tabs', 'tabbed', 'panels'],
    isContainer: true,
    iconName: 'PanelTop',
    createDefault: () =>
      baseBlock(
        'TABS',
        { activeTab: 0 },
        {
          children: [
            baseBlock('TAB_LIST', {}, { children: [] }),
            baseBlock('TAB_PANELS', {}, {
              children: [
                baseBlock('TAB_PANEL', { title: 'Overview' }, { children: [baseBlock('PARAGRAPH', { text: 'Tab panel content.' })] }),
                baseBlock('TAB_PANEL', { title: 'Admissions' }, { children: [baseBlock('PARAGRAPH', { text: 'Tab panel content.' })] }),
              ],
            }),
          ],
        }
      ),
  },
  {
    type: 'TAB_PANEL',
    label: 'Tab Panel',
    category: 'Design',
    description: 'One tab content panel.',
    keywords: ['tab panel', 'tab'],
    isContainer: true,
    isChildOnly: true,
    iconName: 'PanelTop',
    createDefault: () => baseBlock('TAB_PANEL', { title: 'Tab' }, { children: [baseBlock('PARAGRAPH', { text: 'Tab content.' })] }),
  },
  {
    type: 'NAVIGATION_OVERLAY_CLOSE',
    label: 'Navigation Overlay Close',
    category: 'Design',
    description: 'Close button for the navigation overlay.',
    keywords: ['close', 'overlay', 'navigation'],
    iconName: 'X',
    createDefault: () => baseBlock('NAVIGATION_OVERLAY_CLOSE', { displayMode: 'icon' }),
  },
  {
    type: 'AVATAR',
    label: 'Avatar',
    category: 'Theme & College',
    description: 'Displays a user avatar image.',
    keywords: ['avatar', 'user', 'profile'],
    iconName: 'User',
    createDefault: () => baseBlock('AVATAR', { size: 48 }),
  },
  {
    type: 'LOGIN_OUT',
    label: 'Login/out',
    category: 'Theme & College',
    description: 'Login or logout link/form.',
    keywords: ['login', 'logout', 'auth'],
    iconName: 'LogIn',
    createDefault: () => baseBlock('LOGIN_OUT', { displayAsForm: false }),
  },
  {
    type: 'TIME_TO_READ',
    label: 'Time to Read',
    category: 'Theme & College',
    description: 'Estimated reading time.',
    keywords: ['time to read', 'reading time'],
    iconName: 'Timer',
    createDefault: () => baseBlock('TIME_TO_READ', { mode: 'number', wordsPerMinute: 200 }),
  },
  {
    type: 'LEGACY_WIDGET',
    label: 'Legacy Widget',
    category: 'Widgets',
    description: 'A classic widget from the widget library.',
    keywords: ['legacy widget', 'widget'],
    iconName: 'BoxSelect',
    createDefault: () => baseBlock('LEGACY_WIDGET', { widget: '' }),
  },
  {
    type: 'WIDGET_GROUP',
    label: 'Widget Group',
    category: 'Widgets',
    description: 'A widget-area group.',
    keywords: ['widget group', 'widget area'],
    isContainer: true,
    iconName: 'BoxSelect',
    createDefault: () => baseBlock('WIDGET_GROUP', { title: '' }, { children: [] }),
  },
  {
    type: 'TAB_LIST',
    label: 'Tab List',
    category: 'Design',
    description: 'Row of tab buttons.',
    keywords: ['tab list', 'tabs'],
    isContainer: true,
    isChildOnly: true,
    iconName: 'PanelTop',
    createDefault: () => baseBlock('TAB_LIST', {}, { children: [] }),
  },
  {
    type: 'TAB_PANELS',
    label: 'Tab Panels',
    category: 'Design',
    description: 'Holds tab panels.',
    keywords: ['tab panels', 'tabs'],
    isContainer: true,
    isChildOnly: true,
    iconName: 'PanelTop',
    createDefault: () => baseBlock('TAB_PANELS', {}, { children: [] }),
  },
  {
    type: 'ACCORDION_HEADING',
    label: 'Accordion Heading',
    category: 'Design',
    description: 'Clickable accordion heading.',
    keywords: ['accordion heading'],
    isChildOnly: true,
    iconName: 'ListCollapse',
    createDefault: () => baseBlock('ACCORDION_HEADING', { text: 'Question', level: 3 }),
  },
  {
    type: 'ACCORDION_PANEL',
    label: 'Accordion Panel',
    category: 'Design',
    description: 'Collapsible accordion content.',
    keywords: ['accordion panel'],
    isContainer: true,
    isChildOnly: true,
    iconName: 'ListCollapse',
    createDefault: () => baseBlock('ACCORDION_PANEL', {}, { children: [baseBlock('PARAGRAPH', { text: 'Answer' })] }),
  },
  {
    type: 'SOCIAL_ICON',
    label: 'Social Icon',
    category: 'Widgets',
    description: 'One social icon link.',
    keywords: ['social icon'],
    isChildOnly: true,
    iconName: 'Share2',
    createDefault: () => baseBlock('SOCIAL_ICON', { network: 'Website', url: '/' }),
  },
  {
    type: 'HOME_LINK',
    label: 'Home Link',
    category: 'Theme & College',
    description: 'Home menu item.',
    keywords: ['home link'],
    isChildOnly: true,
    iconName: 'Home',
    createDefault: () => baseBlock('HOME_LINK', { label: 'Home', url: '/' }),
  },
  {
    type: 'NAVIGATION_LINK',
    label: 'Navigation Link',
    category: 'Theme & College',
    description: 'Menu link.',
    keywords: ['nav link'],
    isChildOnly: true,
    iconName: 'Link2',
    createDefault: () => baseBlock('NAVIGATION_LINK', { label: 'Link', url: '/' }),
  },
  {
    type: 'NAVIGATION_SUBMENU',
    label: 'Submenu',
    category: 'Theme & College',
    description: 'Dropdown submenu.',
    keywords: ['submenu'],
    isContainer: true,
    isChildOnly: true,
    iconName: 'ChevronDown',
    createDefault: () => baseBlock('NAVIGATION_SUBMENU', { label: 'Submenu' }, { children: [] }),
  },
  {
    type: 'PLAYLIST_TRACK',
    label: 'Playlist Track',
    category: 'Media',
    description: 'One audio track.',
    keywords: ['track'],
    isChildOnly: true,
    iconName: 'Music',
    createDefault: () => baseBlock('PLAYLIST_TRACK', { title: 'Track', url: '' }),
  },
  {
    type: 'EMBED',
    label: 'Embed',
    category: 'Embeds',
    description: 'Safely embed trusted external content (YouTube, Vimeo, Google Maps, Spotify).',
    keywords: ['embed', 'youtube', 'vimeo', 'map', 'video'],
    iconName: 'Globe',
    createDefault: () => baseBlock('EMBED', { url: '', aspectRatio: '16:9', caption: '' }),
  },
  ...(
    [
      // Top-Level WordPress Theme Blocks (§13.4)
      { type: 'POST_TITLE', label: 'Title', iconName: 'Heading', keywords: ['post title', 'title'], defaultContent: { level: 2, isLink: false } },
      { type: 'POST_CONTENT', label: 'Content', iconName: 'FileText', keywords: ['post content', 'content', 'template slot'], defaultContent: {} },
      { type: 'POST_EXCERPT', label: 'Excerpt', iconName: 'AlignLeft', keywords: ['excerpt', 'summary'], defaultContent: { showMoreLink: true, moreText: 'Read more' } },
      { type: 'POST_DATE', label: 'Date', iconName: 'CalendarDays', keywords: ['date', 'published'], defaultContent: { format: 'date' } },
      { type: 'POST_FEATURED_IMAGE', label: 'Featured Image', iconName: 'Image', keywords: ['featured image', 'thumbnail'], defaultContent: { aspectRatio: '16:9', objectFit: 'cover' } },
      { type: 'AUTHOR_NAME', label: 'Author Name', iconName: 'Type', keywords: ['author', 'byline'], defaultContent: {} },
      { type: 'AUTHOR_BIOGRAPHY', label: 'Author Biography', iconName: 'AlignLeft', keywords: ['author bio', 'biography'], defaultContent: {} },
      { type: 'POST_TERMS', label: 'Post Terms', iconName: 'Tags', keywords: ['categories', 'tags', 'terms'], defaultContent: { taxonomy: 'category', separator: ', ' } },
      { type: 'POST_NAVIGATION_LINK', label: 'Post Navigation Link', iconName: 'SquareArrowOutUpRight', keywords: ['next post', 'previous post'], defaultContent: { linkType: 'next', label: 'Next Page' } },
      { type: 'READ_MORE', label: 'Read More', iconName: 'SquareArrowOutUpRight', keywords: ['read more', 'link'], defaultContent: { content: 'Read more' } },
      { type: 'QUERY_TITLE', label: 'Query Title', iconName: 'Heading', keywords: ['archive title', 'query title'], defaultContent: { level: 2 } },
      { type: 'QUERY_TOTAL', label: 'Query Total', iconName: 'Sigma', keywords: ['results count', 'total'], defaultContent: { displayType: 'total' } },
      { type: 'POST_TEMPLATE', label: 'Post Template', iconName: 'LayoutGrid', keywords: ['post template', 'loop'], isContainer: true, allowedChildTypes: ['POST_TITLE', 'POST_EXCERPT', 'POST_DATE', 'POST_FEATURED_IMAGE', 'READ_MORE'], defaultContent: {} },
      { type: 'PAGINATION', label: 'Pagination', iconName: 'ChevronRight', keywords: ['pagination', 'pages', 'next', 'previous'], isContainer: true, allowedChildTypes: ['QUERY_PAGINATION_PREVIOUS', 'QUERY_PAGINATION_PAGE_NUMBERS', 'QUERY_PAGINATION_NEXT'], defaultContent: {} },
      { type: 'NO_RESULTS', label: 'No Results', iconName: 'FileText', keywords: ['no results', 'empty'], isContainer: true, defaultContent: { text: 'No matching results found.' } },
      { type: 'TERMS_QUERY', label: 'Terms Query', iconName: 'FolderTree', keywords: ['terms query', 'categories list'], isContainer: true, allowedChildTypes: ['TERM_TEMPLATE'], defaultContent: { taxonomy: 'category', perPage: 6 } },
      { type: 'TERM_TEMPLATE', label: 'Term Template', iconName: 'LayoutGrid', keywords: ['term template'], isContainer: true, allowedChildTypes: ['TERM_NAME', 'TERM_COUNT', 'TERM_DESCRIPTION'], defaultContent: {} },
      { type: 'TERM_NAME', label: 'Term Name', iconName: 'Tag', keywords: ['term name', 'category'], defaultContent: { level: 3 } },
      { type: 'TERM_COUNT', label: 'Term Count', iconName: 'Sigma', keywords: ['term count'], defaultContent: { showBrackets: true } },
      { type: 'TERM_DESCRIPTION', label: 'Term Description', iconName: 'AlignLeft', keywords: ['term description'], defaultContent: {} },
      { type: 'COMMENTS', label: 'Comments', iconName: 'MessageSquare', keywords: ['comments', 'discussion'], isContainer: true, allowedChildTypes: ['COMMENTS_TITLE', 'COMMENT_TEMPLATE', 'COMMENTS_PAGINATION', 'COMMENTS_FORM'], defaultContent: {} },
      { type: 'COMMENTS_TITLE', label: 'Comments Title', iconName: 'Heading', keywords: ['comments title'], defaultContent: { showPostTitle: true, showCount: true } },
      { type: 'COMMENTS_COUNT', label: 'Comments Count', iconName: 'Sigma', keywords: ['comments count'], defaultContent: {} },
      { type: 'COMMENTS_FORM', label: 'Comments Form', iconName: 'MessageSquare', keywords: ['comment form'], defaultContent: {} },
      { type: 'COMMENTS_LINK', label: 'Comments Link', iconName: 'Link2', keywords: ['comments link'], defaultContent: {} },
      // Child-Only Theme / Pagination / Comment Blocks (§13.7)
      { type: 'COMMENT_TEMPLATE', label: 'Comment Template', iconName: 'LayoutGrid', keywords: ['comment template'], isContainer: true, isChildOnly: true, defaultContent: {} },
      { type: 'COMMENT_AUTHOR_NAME', label: 'Comment Author Name', iconName: 'Type', keywords: ['comment author'], isChildOnly: true, defaultContent: {} },
      { type: 'COMMENT_CONTENT', label: 'Comment Content', iconName: 'AlignLeft', keywords: ['comment content'], isChildOnly: true, defaultContent: {} },
      { type: 'COMMENT_DATE', label: 'Comment Date', iconName: 'CalendarDays', keywords: ['comment date'], isChildOnly: true, defaultContent: {} },
      { type: 'COMMENT_EDIT_LINK', label: 'Comment Edit Link', iconName: 'Link2', keywords: ['comment edit'], isChildOnly: true, defaultContent: {} },
      { type: 'COMMENT_REPLY_LINK', label: 'Comment Reply Link', iconName: 'Link2', keywords: ['comment reply'], isChildOnly: true, defaultContent: {} },
      { type: 'COMMENTS_PAGINATION', label: 'Comments Pagination', iconName: 'ChevronRight', keywords: ['comments pagination'], isContainer: true, isChildOnly: true, defaultContent: {} },
      { type: 'COMMENTS_NEXT_PAGE', label: 'Comments Next Page', iconName: 'ChevronRight', keywords: ['comments next'], isChildOnly: true, defaultContent: {} },
      { type: 'COMMENTS_PAGE_NUMBERS', label: 'Comments Page Numbers', iconName: 'List', keywords: ['comments numbers'], isChildOnly: true, defaultContent: {} },
      { type: 'COMMENTS_PREVIOUS_PAGE', label: 'Comments Previous Page', iconName: 'ChevronRight', keywords: ['comments previous'], isChildOnly: true, defaultContent: {} },
      { type: 'QUERY_PAGINATION_NEXT', label: 'Next Page', iconName: 'ChevronRight', keywords: ['next page', 'pagination'], isChildOnly: true, defaultContent: { label: 'Next Page' } },
      { type: 'QUERY_PAGINATION_PAGE_NUMBERS', label: 'Page Numbers', iconName: 'List', keywords: ['page numbers', 'pagination'], isChildOnly: true, defaultContent: {} },
      { type: 'QUERY_PAGINATION_PREVIOUS', label: 'Previous Page', iconName: 'ChevronRight', keywords: ['previous page', 'pagination'], isChildOnly: true, defaultContent: { label: 'Previous Page' } },
    ] as {
      type: EditorBlockType;
      label: string;
      iconName: string;
      keywords: string[];
      isContainer?: boolean;
      isChildOnly?: boolean;
      allowedChildTypes?: EditorBlockType[];
      defaultContent: Record<string, any>;
    }[]
  ).map((spec) => ({
    type: spec.type,
    label: spec.label,
    category: 'Theme & College' as EditorBlockCategory,
    description: `WordPress ${spec.label} block for dynamic templates & pages.`,
    keywords: spec.keywords,
    iconName: spec.iconName,
    ...(spec.isContainer ? { isContainer: true } : {}),
    ...(spec.isChildOnly ? { isChildOnly: true } : {}),
    ...(spec.allowedChildTypes ? { allowedChildTypes: spec.allowedChildTypes } : {}),
    createDefault: () => baseBlock(spec.type, { ...spec.defaultContent }),
  })),
];

export const BLOCK_CATEGORIES: EditorBlockCategory[] = [
  'Text',
  'Design',
  'Media',
  'Theme & College',
  'Widgets',
  'Embeds',
];

export const findCatalogEntry = (type: EditorBlockType): BlockCatalogEntry | undefined =>
  BLOCK_CATALOG.find((item) => item.type === type);

export const WP_BLOCK_FOLDER_MAP: Record<EditorBlockType, string> = {
  TEXT_BLOCK: 'paragraph',
  PARAGRAPH: 'paragraph',
  HEADING: 'heading',
  LIST: 'list',
  LIST_ITEM: 'list-item',
  QUOTE: 'quote',
  PULLQUOTE: 'pullquote',
  CODE: 'code',
  PREFORMATTED: 'preformatted',
  DETAILS: 'details',
  FOOTNOTES: 'footnotes',
  POETRY: 'verse',
  MATH: 'math',
  CLASSIC: 'freeform',
  GROUP: 'group',
  ROW: 'group',
  STACK: 'group',
  GRID: 'group',
  COLUMNS: 'columns',
  COLUMN: 'column',
  BUTTONS: 'buttons',
  BUTTON: 'button',
  ACCORDION: 'accordion',
  ACCORDION_ITEM: 'accordion-item',
  AVATAR: 'avatar',
  ACCORDION_HEADING: 'accordion-heading',
  ACCORDION_PANEL: 'accordion-panel',
  TABS: 'tabs',
  TAB_LIST: 'tab-list',
  TAB_PANELS: 'tab-panels',
  TAB_PANEL: 'tab-panel',
  NAVIGATION_OVERLAY_CLOSE: 'navigation-overlay-close',
  SEPARATOR: 'separator',
  SPACER: 'spacer',
  MORE: 'more',
  PAGE_BREAK: 'nextpage',
  IMAGE: 'image',
  COVER: 'cover',
  GALLERY: 'gallery',
  MEDIA_TEXT: 'media-text',
  VIDEO: 'video',
  AUDIO: 'audio',
  FILE: 'file',
  ICON: 'icon',
  PLAYLIST: 'playlist',
  PLAYLIST_TRACK: 'playlist-track',
  SITE_LOGO: 'site-logo',
  SITE_TITLE: 'site-title',
  SITE_TAGLINE: 'site-tagline',
  NAVIGATION: 'navigation',
  HOME_LINK: 'home-link',
  NAVIGATION_LINK: 'navigation-link',
  NAVIGATION_SUBMENU: 'navigation-submenu',
  BREADCRUMBS: 'breadcrumbs',
  QUERY_LOOP: 'query',
  CUSTOM_FIELDS: 'group',
  TEMPLATE_PART: 'template-part',
  POST_TEMPLATE: 'post-template',
  POST_TITLE: 'post-title',
  POST_EXCERPT: 'post-excerpt',
  POST_DATE: 'post-date',
  POST_FEATURED_IMAGE: 'post-featured-image',
  POST_CONTENT: 'post-content',
  POST_TERMS: 'post-terms',
  POST_NAVIGATION_LINK: 'post-navigation-link',
  PAGINATION: 'query-pagination',
  NO_RESULTS: 'query-no-results',
  QUERY_TITLE: 'query-title',
  QUERY_TOTAL: 'query-total',
  QUERY_PAGINATION_NEXT: 'query-pagination-next',
  QUERY_PAGINATION_PAGE_NUMBERS: 'query-pagination-numbers',
  QUERY_PAGINATION_PREVIOUS: 'query-pagination-previous',
  READ_MORE: 'read-more',
  AUTHOR_NAME: 'post-author-name',
  AUTHOR_BIOGRAPHY: 'post-author-biography',
  COMMENTS: 'comments',
  COMMENT_TEMPLATE: 'comment-template',
  COMMENT_AUTHOR_NAME: 'comment-author-name',
  COMMENT_CONTENT: 'comment-content',
  COMMENT_DATE: 'comment-date',
  COMMENT_EDIT_LINK: 'comment-edit-link',
  COMMENT_REPLY_LINK: 'comment-reply-link',
  COMMENTS_PAGINATION: 'comments-pagination',
  COMMENTS_NEXT_PAGE: 'comments-pagination-next',
  COMMENTS_PAGE_NUMBERS: 'comments-pagination-numbers',
  COMMENTS_PREVIOUS_PAGE: 'comments-pagination-previous',
  COMMENTS_COUNT: 'post-comments-count',
  COMMENTS_FORM: 'post-comments-form',
  COMMENTS_LINK: 'post-comments-link',
  COMMENTS_TITLE: 'comments-title',
  LOGIN_OUT: 'loginout',
  TERMS_QUERY: 'terms-query',
  TERM_TEMPLATE: 'term-template',
  TERM_NAME: 'term-name',
  TERM_COUNT: 'term-count',
  TERM_DESCRIPTION: 'term-description',
  TIME_TO_READ: 'post-time-to-read',
  SEARCH: 'search',
  CALENDAR: 'calendar',
  CATEGORIES_LIST: 'categories',
  ARCHIVES: 'archives',
  PAGE_LIST: 'page-list',
  RSS: 'rss',
  SOCIAL_ICONS: 'social-links',
  SOCIAL_ICON: 'social-link',
  LEGACY_WIDGET: 'legacy-widget',
  WIDGET_GROUP: 'widget-group',
  TAG_CLOUD: 'tag-cloud',
  LATEST_POSTS: 'latest-posts',
  LATEST_COMMENTS: 'latest-comments',
  TABLE: 'table',
  CUSTOM_HTML: 'html',
  SHORTCODE: 'shortcode',
  EMBED: 'embed',
  SYNCED_PATTERN: 'block',
};

export const getWpBlockSchema = (type: EditorBlockType): WpCoreBlockSchema | undefined => {
  const folder = WP_BLOCK_FOLDER_MAP[type];
  return folder ? WP_CORE_BLOCK_SCHEMAS[folder] : undefined;
};

export const getBlockStyleVariations = (type: EditorBlockType): WpBlockStyleVariation[] => {
  const schemaStyles = getWpBlockSchema(type)?.styles || [];
  if (schemaStyles.length > 0) return schemaStyles;
  if (type === 'PARAGRAPH' || type === 'HEADING') {
    return [
      { name: 'default', label: 'Default', isDefault: true },
      { name: 'display', label: 'Display' },
    ];
  }
  return [];
};

/**
 * Resolves WordPress block.json-driven supports & __experimentalDefaultControls for any block type.
 */
export const getBlockSupports = (type: EditorBlockType): Required<EditorBlockSupports> => {
  const entry = findCatalogEntry(type);
  const custom = entry?.supports || {};
  const schema = getWpBlockSchema(type);
  const sup = schema?.supports;

  const hasColor = Boolean(sup?.color);
  const hasTypography = Boolean(sup?.typography);
  const hasBorder = Boolean(sup?.border);
  const hasSpacing = Boolean(sup?.spacing);
  const hasDimensions = Boolean(sup?.dimensions);
  const hasBackground = Boolean(sup?.background);
  const hasFilters = Boolean(sup?.filter?.duotone);
  const anySpacingOrDim = hasSpacing || hasDimensions;

  return {
    anchor: custom.anchor ?? sup?.anchor ?? false,
    ariaLabel: custom.ariaLabel ?? sup?.ariaLabel ?? false,
    html: custom.html ?? sup?.html ?? true,
    customClassName: custom.customClassName ?? sup?.customClassName ?? true,
    positionSticky: custom.positionSticky ?? sup?.positionSticky ?? false,
    color: {
      text: custom.color?.text ?? (hasColor ? sup?.color?.text !== false : false),
      background: custom.color?.background ?? (hasColor ? sup?.color?.background !== false : false),
      gradients: custom.color?.gradients ?? Boolean(sup?.color?.gradients || sup?.background?.gradient),
      link: custom.color?.link ?? Boolean(sup?.color?.link),
      heading: custom.color?.heading ?? Boolean(sup?.color?.heading),
      button: custom.color?.button ?? Boolean(sup?.color?.button),
      enableContrastChecker:
        custom.color?.enableContrastChecker ?? (hasColor ? sup?.color?.enableContrastChecker !== false : false),
      defaultControls: custom.color?.defaultControls ?? sup?.color?.defaultControls ?? {},
    },
    background: {
      backgroundImage: custom.background?.backgroundImage ?? Boolean(sup?.background?.backgroundImage),
      backgroundSize: custom.background?.backgroundSize ?? Boolean(sup?.background?.backgroundSize),
      defaultControls: custom.background?.defaultControls ?? sup?.background?.defaultControls ?? {},
    },
    border: {
      color: custom.border?.color ?? Boolean(hasBorder && sup?.border?.color),
      radius: custom.border?.radius ?? Boolean(hasBorder && sup?.border?.radius),
      style: custom.border?.style ?? Boolean(hasBorder && sup?.border?.style),
      width: custom.border?.width ?? Boolean(hasBorder && sup?.border?.width),
      defaultControls: custom.border?.defaultControls ?? sup?.border?.defaultControls ?? {},
    },
    shadow: custom.shadow ?? Boolean(sup?.shadow),
    dimensions: custom.dimensions ?? anySpacingOrDim,
    dimensionFlags: {
      minHeight: custom.dimensionFlags?.minHeight ?? Boolean(sup?.dimensions?.minHeight),
      minWidth: custom.dimensionFlags?.minWidth ?? Boolean(sup?.dimensions?.minWidth),
      width: custom.dimensionFlags?.width ?? Boolean(sup?.dimensions?.width),
      aspectRatio: custom.dimensionFlags?.aspectRatio ?? Boolean(sup?.dimensions?.aspectRatio),
      defaultControls: custom.dimensionFlags?.defaultControls ?? sup?.dimensions?.defaultControls ?? {},
    },
    spacing: {
      padding: custom.spacing?.padding ?? sup?.spacing?.padding ?? false,
      margin: custom.spacing?.margin ?? sup?.spacing?.margin ?? false,
      blockGap: custom.spacing?.blockGap ?? sup?.spacing?.blockGap ?? false,
      defaultControls: custom.spacing?.defaultControls ?? sup?.spacing?.defaultControls ?? {},
    },
    typography: custom.typography ?? hasTypography,
    typographyFlags: {
      fontSize: custom.typographyFlags?.fontSize ?? Boolean(sup?.typography?.fontSize),
      lineHeight: custom.typographyFlags?.lineHeight ?? Boolean(sup?.typography?.lineHeight),
      textAlign: custom.typographyFlags?.textAlign ?? Boolean(sup?.typography?.textAlign),
      fontFamily: custom.typographyFlags?.fontFamily ?? Boolean(sup?.typography?.fontFamily),
      fontWeight: custom.typographyFlags?.fontWeight ?? Boolean(sup?.typography?.fontWeight),
      fontStyle: custom.typographyFlags?.fontStyle ?? Boolean(sup?.typography?.fontStyle),
      textTransform: custom.typographyFlags?.textTransform ?? Boolean(sup?.typography?.textTransform),
      textDecoration: custom.typographyFlags?.textDecoration ?? Boolean(sup?.typography?.textDecoration),
      letterSpacing: custom.typographyFlags?.letterSpacing ?? Boolean(sup?.typography?.letterSpacing),
      writingMode: custom.typographyFlags?.writingMode ?? Boolean(sup?.typography?.writingMode),
      defaultControls: custom.typographyFlags?.defaultControls ?? sup?.typography?.defaultControls ?? {},
    },
    filters: custom.filters ?? hasFilters,
    htmlElement: custom.htmlElement ?? Boolean(schema?.hasTagName),
    allowedBlocks: custom.allowedBlocks ?? Boolean(sup?.allowedBlocks),
    editCss: custom.editCss ?? (type !== 'SYNCED_PATTERN' && hasBackground ? true : type !== 'SYNCED_PATTERN'),
  };
};
