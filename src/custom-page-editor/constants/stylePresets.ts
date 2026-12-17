import { CustomPageStylesPalette, EditorBlock } from '../types/customPageEditor.types';
import { createBlockId } from '../utils/blockTree';

export interface StylePreset {
  name: string;
  palette: CustomPageStylesPalette;
  headingFont: string;
  bodyFont: string;
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    name: 'College Default',
    palette: {
      primary: '#1d4ed8',
      secondary: '#0f172a',
      accent: '#f59e0b',
      background: '#ffffff',
      surface: '#f8fafc',
      text: '#0f172a',
      mutedText: '#475569',
    },
    headingFont: 'Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
  {
    name: 'Crimson Heritage',
    palette: {
      primary: '#991b1b',
      secondary: '#1c1917',
      accent: '#d97706',
      background: '#fffaf5',
      surface: '#f5f0ea',
      text: '#1c1917',
      mutedText: '#57534e',
    },
    headingFont: 'Georgia, Cambria, serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
  {
    name: 'Emerald Campus',
    palette: {
      primary: '#047857',
      secondary: '#064e3b',
      accent: '#eab308',
      background: '#ffffff',
      surface: '#f0fdf4',
      text: '#0f172a',
      mutedText: '#475569',
    },
    headingFont: 'Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
  {
    name: 'Midnight Executive',
    palette: {
      primary: '#38bdf8',
      secondary: '#1e293b',
      accent: '#818cf8',
      background: '#0f172a',
      surface: '#1e293b',
      text: '#f8fafc',
      mutedText: '#94a3b8',
    },
    headingFont: 'Inter, system-ui, sans-serif',
    bodyFont: 'Inter, system-ui, sans-serif',
  },
];

export const SPACING_PRESETS = [
  { label: '2XS', value: '4px' },
  { label: 'XS', value: '8px' },
  { label: 'SM', value: '16px' },
  { label: 'MD', value: '24px' },
  { label: 'LG', value: '40px' },
  { label: 'XL', value: '64px' },
  { label: '2XL', value: '80px' },
];

export const PADDING_PRESETS = SPACING_PRESETS;

export const THEME_FONT_CHOICES = [
  'Theme Default',
  'Inter',
  'Manrope',
  'Archivo',
  'Besley',
  'STIX Two Text',
  'JetBrains Mono',
  'Georgia',
  'Poppins',
];

export const DEFAULT_FONT_SIZE_PRESETS = [
  { slug: 'small' as const, shortLabel: 'S', label: 'Small', size: '14px' },
  { slug: 'medium' as const, shortLabel: 'M', label: 'Medium', size: '16px' },
  { slug: 'large' as const, shortLabel: 'L', label: 'Large', size: '20px' },
  { slug: 'x-large' as const, shortLabel: 'XL', label: 'Extra Large', size: '28px' },
  { slug: 'xx-large' as const, shortLabel: 'XXL', label: 'Extra Extra Large', size: '40px' },
];

export const DEFAULT_WP_COLORS = [
  { label: 'Black', color: '#000000' },
  { label: 'Cyan Bluish Gray', color: '#abb8c3' },
  { label: 'White', color: '#ffffff' },
  { label: 'Pale Pink', color: '#f78da7' },
  { label: 'Vivid Red', color: '#cf2e2e' },
  { label: 'Luminous Vivid Orange', color: '#ff6900' },
  { label: 'Luminous Vivid Amber', color: '#fcb900' },
  { label: 'Light Green Cyan', color: '#7bdcb5' },
  { label: 'Vivid Green Cyan', color: '#00d084' },
  { label: 'Pale Cyan Blue', color: '#8ed1fc' },
  { label: 'Vivid Cyan Blue', color: '#0693e3' },
  { label: 'Vivid Purple', color: '#9b51e0' },
];

export const GRADIENT_PRESETS = [
  { label: 'None', value: '' },
  { label: 'Royal Blue', value: 'linear-gradient(135deg, #1d4ed8 0%, #312e81 100%)' },
  { label: 'Emerald Mint', value: 'linear-gradient(135deg, #047857 0%, #0f766e 100%)' },
  { label: 'Warm Sunset', value: 'linear-gradient(135deg, #f59e0b 0%, #b45309 100%)' },
  { label: 'Soft Slate', value: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)' },
];

export interface StarterPageBlueprint {
  key: string;
  name: string;
  description: string;
  createBlocks: () => EditorBlock[];
}

export const STARTER_BLUEPRINTS: StarterPageBlueprint[] = [
  {
    key: 'blank',
    name: 'Blank Canvas',
    description: 'Start fresh and insert blocks freely.',
    createBlocks: () => [],
  },
  {
    key: 'admissions-landing',
    name: 'Admissions Campaign Page',
    description: 'Hero cover banner, 3-column highlight grid, and FAQ accordion.',
    createBlocks: () => [
      {
        id: createBlockId(),
        type: 'COVER',
        content: { overlayColor: '#0f172a', overlayOpacity: 60 },
        styles: {
          color: { text: '#ffffff', background: '#1e3a8a' },
          dimensions: { minHeight: '340px', padding: { top: '64px', right: '32px', bottom: '64px', left: '32px' } },
          border: { radius: '16px' },
        },
        children: [
          {
            id: createBlockId(),
            type: 'HEADING',
            content: { text: 'Admissions Open for Academic Year 2027', level: 1 },
            styles: { typography: { fontSize: '40px', fontWeight: '800', lineHeight: '1.15' } },
          },
          {
            id: createBlockId(),
            type: 'PARAGRAPH',
            content: { text: 'Join a vibrant community of scholars, researchers, and innovators.' },
            styles: { typography: { fontSize: '18px' } },
          },
          {
            id: createBlockId(),
            type: 'BUTTON',
            content: { text: 'Start Online Application', url: '/admissions', variant: 'fill' },
            styles: {
              color: { background: '#f59e0b', text: '#0f172a' },
              border: { radius: '10px' },
              dimensions: { padding: { top: '12px', right: '24px', bottom: '12px', left: '24px' } },
            },
          },
        ],
      },
      {
        id: createBlockId(),
        type: 'GRID',
        content: {},
        layout: { type: 'grid', columns: 3, minColumnWidth: '220px' },
        styles: { dimensions: { blockGap: '20px', margin: { top: '32px', bottom: '32px' } } },
        children: [
          {
            id: createBlockId(),
            type: 'GROUP',
            content: {},
            styles: {
              dimensions: { padding: { top: '24px', right: '24px', bottom: '24px', left: '24px' } },
              color: { background: '#f8fafc' },
              border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
            },
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: '98% Placement Rate', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Dedicated career training and top global recruiters.' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'GROUP',
            content: {},
            styles: {
              dimensions: { padding: { top: '24px', right: '24px', bottom: '24px', left: '24px' } },
              color: { background: '#f8fafc' },
              border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
            },
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Merit Scholarships', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: 'Tuition waivers for academic and sports achievers.' }, styles: {} },
            ],
          },
          {
            id: createBlockId(),
            type: 'GROUP',
            content: {},
            styles: {
              dimensions: { padding: { top: '24px', right: '24px', bottom: '24px', left: '24px' } },
              color: { background: '#f8fafc' },
              border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
            },
            children: [
              { id: createBlockId(), type: 'HEADING', content: { text: 'Research Labs', level: 3 }, styles: {} },
              { id: createBlockId(), type: 'PARAGRAPH', content: { text: '24/7 innovation centers and funded student projects.' }, styles: {} },
            ],
          },
        ],
      },
    ],
  },
];
