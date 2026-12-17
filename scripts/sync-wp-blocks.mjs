import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(frontendRoot, '..', '..');
const blocksDir = path.join(repoRoot, 'docs', 'wordpress-blocks');
const outFile = path.join(
  frontendRoot,
  'src',
  'custom-page-editor',
  'constants',
  'wpCoreBlockSchemas.ts'
);

if (!fs.existsSync(blocksDir)) {
  console.error(`WordPress blocks directory not found at: ${blocksDir}`);
  process.exit(1);
}

const folders = fs
  .readdirSync(blocksDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const schemas = {};

for (const folder of folders) {
  const jsonPath = path.join(blocksDir, folder, 'block.json');
  if (!fs.existsSync(jsonPath)) continue;

  const raw = fs.readFileSync(jsonPath, 'utf8');
  const data = JSON.parse(raw);
  const sup = data.supports || {};
  const borderRaw = sup.__experimentalBorder ?? sup.border;
  const typoRaw = sup.typography;
  const colorRaw = sup.color;
  const spacingRaw = sup.spacing;
  const dimsRaw = sup.dimensions;
  const bgRaw = sup.background;
  const filterRaw = sup.filter;
  const posRaw = sup.position;

  schemas[folder] = {
    name: data.name,
    title: data.title || folder,
    category: data.category || 'widgets',
    description: data.description || '',
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
    parent: Array.isArray(data.parent) ? data.parent : undefined,
    hasTagName: Boolean(data.attributes && data.attributes.tagName),
    styles: Array.isArray(data.styles)
      ? data.styles.map((s) => ({
          name: s.name,
          label: s.label,
          ...(s.isDefault ? { isDefault: true } : {}),
        }))
      : [],
    supports: {
      anchor: sup.anchor === true,
      ariaLabel: sup.ariaLabel === true,
      html: sup.html !== false,
      customClassName: sup.customClassName !== false && sup.className !== false,
      allowedBlocks: sup.allowedBlocks === true,
      align: sup.align ?? false,
      shadow: Boolean(sup.shadow),
      positionSticky: Boolean(posRaw && posRaw.sticky),
      color: colorRaw
        ? {
            text: colorRaw.text !== false,
            background: colorRaw.background !== false,
            gradients: Boolean(colorRaw.gradients),
            link: Boolean(colorRaw.link),
            heading: Boolean(colorRaw.heading),
            button: Boolean(colorRaw.button),
            enableContrastChecker: colorRaw.enableContrastChecker !== false,
            defaultControls: colorRaw.__experimentalDefaultControls || {},
          }
        : undefined,
      background: bgRaw
        ? {
            backgroundImage: Boolean(bgRaw.backgroundImage),
            backgroundSize: Boolean(bgRaw.backgroundSize),
            gradient: Boolean(bgRaw.gradient),
            defaultControls: bgRaw.__experimentalDefaultControls || {},
          }
        : undefined,
      border: borderRaw
        ? {
            color: Boolean(borderRaw === true || borderRaw.color),
            radius: Boolean(borderRaw === true || borderRaw.radius),
            style: Boolean(borderRaw === true || borderRaw.style),
            width: Boolean(borderRaw === true || borderRaw.width),
            defaultControls:
              typeof borderRaw === 'object' ? borderRaw.__experimentalDefaultControls || {} : {},
          }
        : undefined,
      dimensions: dimsRaw
        ? {
            minHeight: Boolean(dimsRaw.minHeight),
            minWidth: Boolean(dimsRaw.minWidth),
            width: Boolean(dimsRaw.width),
            aspectRatio: Boolean(dimsRaw.aspectRatio),
            defaultControls: dimsRaw.__experimentalDefaultControls || {},
          }
        : undefined,
      spacing: spacingRaw
        ? {
            padding: spacingRaw.padding ?? false,
            margin: spacingRaw.margin ?? false,
            blockGap: spacingRaw.blockGap ?? false,
            defaultControls: spacingRaw.__experimentalDefaultControls || {},
          }
        : undefined,
      typography: typoRaw
        ? {
            fontSize: Boolean(typoRaw.fontSize),
            lineHeight: Boolean(typoRaw.lineHeight),
            textAlign: Boolean(typoRaw.textAlign),
            fontFamily: Boolean(typoRaw.__experimentalFontFamily || typoRaw.fontFamily),
            fontWeight: Boolean(typoRaw.__experimentalFontWeight || typoRaw.fontWeight),
            fontStyle: Boolean(typoRaw.__experimentalFontStyle || typoRaw.fontStyle),
            textTransform: Boolean(typoRaw.__experimentalTextTransform || typoRaw.textTransform),
            textDecoration: Boolean(typoRaw.__experimentalTextDecoration || typoRaw.textDecoration),
            letterSpacing: Boolean(typoRaw.__experimentalLetterSpacing || typoRaw.letterSpacing),
            writingMode: Boolean(typoRaw.__experimentalWritingMode || typoRaw.writingMode),
            defaultControls: typoRaw.__experimentalDefaultControls || {},
          }
        : undefined,
      filter: filterRaw
        ? {
            duotone: Boolean(filterRaw.duotone),
          }
        : undefined,
      layout: sup.layout ?? false,
    },
  };
}

const banner = `/* eslint-disable */
// AUTO-GENERATED FROM D:\\Gopinath M\\Dinamic college website\\docs\\wordpress-blocks\\*\\block.json
// Do not edit by hand; re-run: node scripts/sync-wp-blocks.mjs

export interface WpBlockStyleVariation {
  name: string;
  label: string;
  isDefault?: boolean;
}

export interface WpCoreBlockSchema {
  name: string;
  title: string;
  category: string;
  description: string;
  keywords: string[];
  parent?: string[];
  hasTagName: boolean;
  styles: WpBlockStyleVariation[];
  supports: {
    anchor: boolean;
    ariaLabel: boolean;
    html: boolean;
    customClassName: boolean;
    allowedBlocks: boolean;
    align: boolean | string[];
    shadow: boolean;
    positionSticky: boolean;
    color?: {
      text: boolean;
      background: boolean;
      gradients: boolean;
      link: boolean;
      heading: boolean;
      button: boolean;
      enableContrastChecker: boolean;
      defaultControls: Record<string, boolean>;
    };
    background?: {
      backgroundImage: boolean;
      backgroundSize: boolean;
      gradient: boolean;
      defaultControls: Record<string, boolean>;
    };
    border?: {
      color: boolean;
      radius: boolean;
      style: boolean;
      width: boolean;
      defaultControls: Record<string, boolean>;
    };
    dimensions?: {
      minHeight: boolean;
      minWidth: boolean;
      width: boolean;
      aspectRatio: boolean;
      defaultControls: Record<string, boolean>;
    };
    spacing?: {
      padding: boolean | string[] | Record<string, any>;
      margin: boolean | string[] | Record<string, any>;
      blockGap: boolean | string[] | Record<string, any>;
      defaultControls: Record<string, boolean>;
    };
    typography?: {
      fontSize: boolean;
      lineHeight: boolean;
      textAlign: boolean;
      fontFamily: boolean;
      fontWeight: boolean;
      fontStyle: boolean;
      textTransform: boolean;
      textDecoration: boolean;
      letterSpacing: boolean;
      writingMode: boolean;
      defaultControls: Record<string, boolean>;
    };
    filter?: {
      duotone: boolean;
    };
    layout: boolean | Record<string, any>;
  };
}

export const WP_CORE_BLOCK_SCHEMAS: Record<string, WpCoreBlockSchema> = ${JSON.stringify(
  schemas,
  null,
  2
)};
`;

fs.writeFileSync(outFile, banner, 'utf8');
console.log(`Synced ${Object.keys(schemas).length} WordPress block.json schemas -> ${outFile}`);
