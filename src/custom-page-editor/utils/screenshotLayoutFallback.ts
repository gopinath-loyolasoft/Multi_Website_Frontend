import { EditorBlock } from '../types/customPageEditor.types';
import { createBlockId } from './blockTree';

const rgbToHex = (r: number, g: number, b: number): string =>
  `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;

const isDark = (r: number, g: number, b: number): boolean => 0.299 * r + 0.587 * g + 0.114 * b < 140;

const sampleRegionAverageColor = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): { hex: string; dark: boolean } => {
  const data = ctx.getImageData(Math.max(0, x), Math.max(0, y), Math.max(1, w), Math.max(1, h)).data;
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 16) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
    count++;
  }
  if (!count) return { hex: '#0f172a', dark: true };
  const avgR = r / count;
  const avgG = g / count;
  const avgB = b / count;
  return { hex: rgbToHex(avgR, avgG, avgB), dark: isDark(avgR, avgG, avgB) };
};

export const analyzeScreenshotOffline = async (
  file: File,
  hint = ''
): Promise<{ blocks: EditorBlock[]; summary: string }> => {
  let headerBg = '#0f172a';
  let headerText = '#ffffff';
  let subText = '#cbd5e1';

  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('read failed'));
      reader.readAsDataURL(file);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode failed'));
      el.src = dataUrl;
    });

    const canvas = document.createElement('canvas');
    const w = Math.min(240, img.naturalWidth || 240);
    const h = Math.min(240, img.naturalHeight || 240);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, w, h);
      const topSample = sampleRegionAverageColor(ctx, 0, 0, w, Math.max(12, Math.floor(h * 0.2)));
      headerBg = topSample.hex;
      headerText = topSample.dark ? '#ffffff' : '#0f172a';
      subText = topSample.dark ? '#cbd5e1' : '#475569';
    }
  } catch {
    // Fallback to default clean slate palette if canvas sampling is unavailable
  }

  const cleanHint = hint.trim();
  const isStaff = /staff|faculty|profile|teacher|professor|bio/i.test(cleanHint);
  const titleText = isStaff
    ? 'Staff / Faculty Profile'
    : cleanHint
      ? cleanHint
      : 'Imported Page Header';

  const blocks: EditorBlock[] = [
    {
      id: createBlockId(),
      type: 'COVER',
      content: {
        backgroundType: 'color',
        overlayOpacity: 20,
        overlayColor: headerBg,
        contentPosition: 'center-left',
      },
      styles: {
        color: { background: headerBg, text: headerText },
        dimensions: {
          minHeight: '200px',
          padding: { top: '28px', right: '28px', bottom: '28px', left: '28px' },
        },
        border: { radius: '14px' },
      },
      children: [
        {
          id: createBlockId(),
          type: 'HEADING',
          content: { text: titleText, level: 1 },
          styles: { color: { text: headerText } },
        },
        {
          id: createBlockId(),
          type: 'PARAGRAPH',
          content: {
            text: isStaff
              ? 'Department & Academic Designation'
              : 'Header colors matched automatically from your uploaded screenshot.',
          },
          styles: { color: { text: subText } },
        },
      ],
    },
    {
      id: createBlockId(),
      type: 'COLUMNS',
      content: { columnWidths: isStaff ? [33.3, 66.7] : [45, 55], stackOnMobile: true },
      styles: { dimensions: { margin: { top: '20px' } } },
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
                alt: isStaff ? 'Staff portrait photograph' : 'Section image',
              },
              styles: { border: { radius: '12px' } },
            },
            {
              id: createBlockId(),
              type: 'BUTTON',
              content: { text: isStaff ? 'Download CV / Contact' : 'Learn More', url: '#' },
              styles: {},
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
              content: {
                text: isStaff ? 'Dr. Name · Qualifications & Bio' : 'Main Content Section',
                level: 2,
              },
              styles: {},
            },
            {
              id: createBlockId(),
              type: 'PARAGRAPH',
              content: {
                text: 'Edit any text, attach real photos from Media Library, or adjust column widths directly on the canvas.',
              },
              styles: {},
            },
            {
              id: createBlockId(),
              type: 'TABLE',
              content: {
                headers: isStaff
                  ? ['Degree', 'Specialization', 'Institution', 'Year']
                  : ['Item', 'Details'],
                rows: isStaff
                  ? [['Ph.D.', 'Computer Science', 'University', '2020']]
                  : [['Row 1', 'Description']],
                striped: true,
              },
              styles: {},
            },
          ],
        },
      ],
    },
  ];

  return {
    blocks,
    summary: `Generated ${blocks.length} color-matched layout sections offline (no API key required).`,
  };
};
