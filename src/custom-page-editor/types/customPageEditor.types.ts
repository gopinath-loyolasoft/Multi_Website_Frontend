export type CustomPageStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'TRASH';

export type CustomTemplateType = 'PAGE' | 'HEADER' | 'FOOTER' | 'PARTIAL' | 'FRONT_PAGE' | 'HOME';

export type EditorBlockCategory =
  | 'Text'
  | 'Design'
  | 'Media'
  | 'Theme & College'
  | 'Widgets'
  | 'Embeds';

export type EditorBlockType =
  // Text Blocks
  | 'TEXT_BLOCK'
  | 'PARAGRAPH'
  | 'HEADING'
  | 'LIST'
  | 'LIST_ITEM'
  | 'QUOTE'
  | 'PULLQUOTE'
  | 'CODE'
  | 'PREFORMATTED'
  | 'DETAILS'
  | 'FOOTNOTES'
  | 'POETRY'
  | 'MATH'
  | 'CLASSIC'
  // Design & Layout Blocks
  | 'GROUP'
  | 'ROW'
  | 'STACK'
  | 'GRID'
  | 'COLUMNS'
  | 'COLUMN'
  | 'BUTTONS'
  | 'BUTTON'
  | 'ACCORDION'
  | 'ACCORDION_ITEM'
  | 'ACCORDION_HEADING'
  | 'ACCORDION_PANEL'
  | 'TABS'
  | 'TAB_LIST'
  | 'TAB_PANELS'
  | 'TAB_PANEL'
  | 'NAVIGATION_OVERLAY_CLOSE'
  | 'SEPARATOR'
  | 'SPACER'
  | 'MORE'
  | 'PAGE_BREAK'
  // Media Blocks
  | 'IMAGE'
  | 'COVER'
  | 'GALLERY'
  | 'MEDIA_TEXT'
  | 'VIDEO'
  | 'AUDIO'
  | 'FILE'
  | 'ICON'
  | 'PLAYLIST'
  | 'PLAYLIST_TRACK'
  // Theme Blocks (Pure Custom Page Editor Owned)
  | 'SITE_LOGO'
  | 'SITE_TITLE'
  | 'SITE_TAGLINE'
  | 'NAVIGATION'
  | 'HOME_LINK'
  | 'NAVIGATION_LINK'
  | 'NAVIGATION_SUBMENU'
  | 'BREADCRUMBS'
  | 'QUERY_LOOP'
  | 'CUSTOM_FIELDS'
  | 'TEMPLATE_PART'
  // Theme Blocks (WordPress core dynamic)
  | 'AVATAR'
  | 'AUTHOR_NAME'
  | 'AUTHOR_BIOGRAPHY'
  | 'POST_TEMPLATE'
  | 'POST_TITLE'
  | 'POST_EXCERPT'
  | 'POST_DATE'
  | 'POST_FEATURED_IMAGE'
  | 'POST_CONTENT'
  | 'POST_TERMS'
  | 'POST_NAVIGATION_LINK'
  | 'PAGINATION'
  | 'NO_RESULTS'
  | 'QUERY_TITLE'
  | 'QUERY_TOTAL'
  | 'QUERY_PAGINATION_NEXT'
  | 'QUERY_PAGINATION_PAGE_NUMBERS'
  | 'QUERY_PAGINATION_PREVIOUS'
  | 'READ_MORE'
  | 'COMMENTS'
  | 'COMMENT_TEMPLATE'
  | 'COMMENT_AUTHOR_NAME'
  | 'COMMENT_CONTENT'
  | 'COMMENT_DATE'
  | 'COMMENT_EDIT_LINK'
  | 'COMMENT_REPLY_LINK'
  | 'COMMENTS_PAGINATION'
  | 'COMMENTS_NEXT_PAGE'
  | 'COMMENTS_PAGE_NUMBERS'
  | 'COMMENTS_PREVIOUS_PAGE'
  | 'COMMENTS_COUNT'
  | 'COMMENTS_FORM'
  | 'COMMENTS_LINK'
  | 'COMMENTS_TITLE'
  | 'LOGIN_OUT'
  | 'TERMS_QUERY'
  | 'TERM_TEMPLATE'
  | 'TERM_NAME'
  | 'TERM_COUNT'
  | 'TERM_DESCRIPTION'
  | 'TIME_TO_READ'
  // Widget & Embed Blocks
  | 'SEARCH'
  | 'CALENDAR'
  | 'CATEGORIES_LIST'
  | 'ARCHIVES'
  | 'PAGE_LIST'
  | 'RSS'
  | 'SOCIAL_ICONS'
  | 'SOCIAL_ICON'
  | 'LEGACY_WIDGET'
  | 'WIDGET_GROUP'
  | 'TAG_CLOUD'
  | 'LATEST_POSTS'
  | 'LATEST_COMMENTS'
  | 'TABLE'
  | 'CUSTOM_HTML'
  | 'SHORTCODE'
  | 'EMBED'
  // Synced Pattern Reference
  | 'SYNCED_PATTERN';

export interface BoxSpacing {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
}

export interface EditorBlockTypography {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  writingMode?: 'horizontal-tb' | 'vertical-rl';
  lineHeight?: string;
  letterSpacing?: string;
  lineIndent?: string;
  fitText?: boolean;
  textShadow?: string;
  textColumns?: number;
  dropCap?: boolean;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
}

export interface EditorBlockColors {
  text?: string;
  background?: string;
  link?: string;
  linkHover?: string;
  headingText?: string;
  headingBackground?: string;
  buttonText?: string;
  buttonBackground?: string;
  gradient?: string;
  gradientType?: 'linear' | 'radial';
  gradientAngle?: number;
}

export interface EditorBlockBackgroundImage {
  url?: string;
  size?: 'cover' | 'contain' | 'auto';
  tileWidth?: string;
  position?: string;
  focalPoint?: { x: number; y: number };
  repeat?: 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';
  attachment?: 'scroll' | 'fixed';
}

export interface EditorBlockDimensions {
  padding?: BoxSpacing;
  margin?: BoxSpacing;
  blockGap?: string;
  width?: string;
  minWidth?: string;
  minHeight?: string;
}

export interface BoxCornerRadius {
  topLeft?: string;
  topRight?: string;
  bottomRight?: string;
  bottomLeft?: string;
}

export interface EditorBlockBorder {
  radius?: string;
  radii?: BoxCornerRadius;
  width?: string;
  widths?: BoxSpacing;
  style?: 'solid' | 'dashed' | 'dotted' | 'double' | 'none';
  color?: string;
  shadow?:
    | 'none'
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | 'natural'
    | 'deep'
    | 'sharp'
    | 'outlined'
    | 'crisp'
    | 'soft'
    | 'custom';
  customShadow?: string;
}

export interface EditorBlockPosition {
  type?: 'default' | 'sticky';
  tablet?: 'inherit' | 'default' | 'sticky';
  mobile?: 'inherit' | 'default' | 'sticky';
  top?: string;
  zIndex?: number;
  mode?: 'flow' | 'floating';
  posX?: number;
  posXPercent?: number;
  posY?: number;
}

export interface EditorBlockLayout {
  type?: 'flow' | 'constrained' | 'flex' | 'grid';
  direction?: 'row' | 'column';
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between';
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  flexWrap?: 'wrap' | 'nowrap';
  columns?: number;
  gridMode?: 'auto' | 'manual';
  maxColumns?: number;
  minColumnWidth?: string;
  fillAvailableSpace?: boolean;
  contentSize?: string;
  wideSize?: string;
  contentJustification?: 'left' | 'center' | 'right';
}

export type BlockSemanticElement =
  | 'div'
  | 'header'
  | 'main'
  | 'section'
  | 'article'
  | 'aside'
  | 'footer';

export interface CustomDuotoneColors {
  shadow: string;
  highlight: string;
}

export type BlockAlignValue = 'none' | 'wide' | 'full' | 'left' | 'center' | 'right';

export interface EditorBlockStyles {
  align?: BlockAlignValue;
  styleVariation?: string;
  typography?: EditorBlockTypography;
  color?: EditorBlockColors;
  backgroundImage?: EditorBlockBackgroundImage;
  dimensions?: EditorBlockDimensions;
  border?: EditorBlockBorder;
  position?: EditorBlockPosition;
  customClass?: string;
  anchorId?: string;
  ariaLabel?: string;
  htmlElement?: BlockSemanticElement;
  customBlockCss?: string;
  duotonePreset?: string;
  duotoneColors?: CustomDuotoneColors;
  hideOnDesktop?: boolean;
  hideOnTablet?: boolean;
  hideOnMobile?: boolean;
}

export interface EditorBlockSupports {
  anchor?: boolean;
  ariaLabel?: boolean;
  html?: boolean;
  customClassName?: boolean;
  positionSticky?: boolean;
  color?: {
    text?: boolean;
    background?: boolean;
    gradients?: boolean;
    link?: boolean;
    heading?: boolean;
    button?: boolean;
    enableContrastChecker?: boolean;
    defaultControls?: Record<string, boolean>;
  };
  background?: {
    backgroundImage?: boolean;
    backgroundSize?: boolean;
    defaultControls?: Record<string, boolean>;
  };
  border?: {
    color?: boolean;
    radius?: boolean;
    style?: boolean;
    width?: boolean;
    defaultControls?: Record<string, boolean>;
  };
  shadow?: boolean;
  dimensions?: boolean;
  dimensionFlags?: {
    minHeight?: boolean;
    minWidth?: boolean;
    width?: boolean;
    aspectRatio?: boolean;
    defaultControls?: Record<string, boolean>;
  };
  spacing?: {
    padding?: boolean | string[] | Record<string, any>;
    margin?: boolean | string[] | Record<string, any>;
    blockGap?: boolean | string[] | Record<string, any>;
    defaultControls?: Record<string, boolean>;
  };
  typography?: boolean;
  typographyFlags?: {
    fontSize?: boolean;
    lineHeight?: boolean;
    textAlign?: boolean;
    fontFamily?: boolean;
    fontWeight?: boolean;
    fontStyle?: boolean;
    textTransform?: boolean;
    textDecoration?: boolean;
    letterSpacing?: boolean;
    writingMode?: boolean;
    defaultControls?: Record<string, boolean>;
  };
  filters?: boolean;
  htmlElement?: boolean;
  allowedBlocks?: boolean;
  editCss?: boolean;
}

export interface BlockLockSettings {
  move?: boolean;
  remove?: boolean;
}

export type ButtonPseudoState = 'default' | 'hover' | 'focus' | 'focus-visible' | 'active';

export interface EditorChildWidth {
  mode?: 'fit' | 'grow' | 'max' | 'fixed';
  value?: string;
}

export interface EditorBlock {
  id: string;
  type: EditorBlockType;
  label?: string;
  metadataName?: string;
  isLocked?: boolean;
  isContentOnly?: boolean;
  lock?: BlockLockSettings;
  allowedBlocks?: EditorBlockType[];
  directoryPluginId?: string;
  patternId?: string;
  content: Record<string, any>;
  styles: EditorBlockStyles;
  layout?: EditorBlockLayout;
  buttonStates?: Partial<Record<ButtonPseudoState, Partial<EditorBlockStyles>>>;
  childWidth?: EditorChildWidth;
  children?: EditorBlock[];
  resolvedBlocks?: EditorBlock[];
}

export interface CustomFieldEntry {
  id: string;
  key: string;
  value: string;
}

export type PageVisibilityMode = 'PUBLIC' | 'PRIVATE' | 'PASSWORD';

export interface CustomPageSettings {
  discussion?: { allowComments?: boolean; allowPingbacks?: boolean };
  containerWidth?: 'narrow' | 'standard' | 'wide' | 'full';
  backgroundColor?: string;
  showPageTitle?: boolean;
  showCustomFieldsMeta?: boolean;
  visibility?: PageVisibilityMode;
  hasPassword?: boolean;
  newPassword?: string;
  reviewStatus?: 'NONE' | 'PENDING_REVIEW';
  parentPageId?: string | null;
  menuOrder?: number;
}

export interface CustomPageSeoMeta {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export interface CustomPageSummary {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  featuredImageUrl?: string | null;
  status: CustomPageStatus;
  templateId?: string | null;
  showHeaderFooter: boolean;
  overrideLegacyPage: boolean;
  currentRevision: number;
  revisionCount: number;
  hasUnpublishedChanges: boolean;
  publishedAt?: string | null;
  scheduledAt?: string | null;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomPageDetail extends CustomPageSummary {
  blocks: EditorBlock[];
  draftBlocks?: EditorBlock[] | null;
  pageSettings: CustomPageSettings;
  seoMeta: CustomPageSeoMeta;
  customFields?: CustomFieldEntry[];
  customCss?: string | null;
}

export interface CustomPageRevision {
  id: string;
  pageId: string;
  revisionNumber: number;
  title: string;
  slug: string;
  blocks: EditorBlock[];
  pageSettings: CustomPageSettings;
  seoMeta: CustomPageSeoMeta;
  customFields?: CustomFieldEntry[];
  customCss?: string | null;
  note?: string | null;
  createdBy: string;
  createdAt: string;
}

export interface CustomPageTemplate {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  templateType: CustomTemplateType;
  blocks: EditorBlock[];
  settings: Record<string, any>;
  isDefault: boolean;
  isSystem: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomPagePattern {
  id: string;
  slug: string;
  title: string;
  category: string;
  description?: string | null;
  isSynced: boolean;
  blocks: EditorBlock[];
  thumbnailUrl?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  // Sequence 3: context-aware pattern filtering helpers
  blockTypes?: EditorBlockType[];
  templateAreas?: CustomTemplateType[];
  inserter?: boolean;
}

export interface CustomColorEntry {
  id: string;
  name: string;
  color: string;
}

export interface CustomGradientEntry {
  id: string;
  name: string;
  gradient: string;
}

export interface CustomFontSizePreset {
  slug: 'small' | 'medium' | 'large' | 'x-large' | 'xx-large';
  label: string;
  shortLabel: string;
  size: string;
  fluid?: boolean;
  fluidMin?: string;
  fluidMax?: string;
}

export interface CustomPageStylesPalette {
  primary?: string;
  secondary?: string;
  accent?: string;
  background?: string;
  surface?: string;
  text?: string;
  mutedText?: string;
  customColors?: CustomColorEntry[];
  customGradients?: CustomGradientEntry[];
}

export interface GlobalElementStyle {
  color?: string;
  backgroundColor?: string;
  gradient?: string;
  linkHoverColor?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: 'normal' | 'italic';
  letterSpacing?: string;
  writingMode?: 'horizontal-tb' | 'vertical-rl';
  lineHeight?: string;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textDecoration?: string;
  borderRadius?: string;
}

export interface CustomPageStylesElements {
  text?: GlobalElementStyle;
  links?: GlobalElementStyle;
  headings?: GlobalElementStyle;
  h1?: GlobalElementStyle;
  h2?: GlobalElementStyle;
  h3?: GlobalElementStyle;
  h4?: GlobalElementStyle;
  h5?: GlobalElementStyle;
  h6?: GlobalElementStyle;
  buttons?: GlobalElementStyle;
  captions?: GlobalElementStyle;
}

export interface CustomPageStylesTypography {
  headingFont?: string;
  bodyFont?: string;
  baseFontSize?: string;
  lineHeight?: string;
  customFonts?: { name: string; url: string; weight?: string }[];
  fontSizePresets?: CustomFontSizePreset[];
  elements?: CustomPageStylesElements;
}

export interface CustomPageStylesLayout {
  contentSize?: string;
  wideSize?: string;
  blockGap?: string;
  paddingX?: string;
  padding?: BoxSpacing;
  backgroundImage?: EditorBlockBackgroundImage;
}

export interface CustomSiteIdentity {
  logoUrl?: string;
  siteIconUrl?: string;
  useLogoAsIcon?: boolean;
  siteTitle?: string;
  siteTagline?: string;
}

export interface CustomHomepageSettings {
  mode: 'DEFAULT' | 'STATIC_PAGE';
  homepagePageId?: string | null;
}

export interface CustomPageStyleRevision {
  id: string;
  revisionNumber: number;
  activePresetName: string;
  palette: CustomPageStylesPalette;
  typography: CustomPageStylesTypography;
  layout: CustomPageStylesLayout;
  blocksDefaultStyles: Record<string, EditorBlockStyles>;
  siteIdentity?: CustomSiteIdentity;
  homepageSettings?: CustomHomepageSettings;
  customCss?: string | null;
  note: string;
  updatedBy: string;
  updatedAt: string;
}

export interface CustomPageStyles {
  id: string;
  activePresetName: string;
  palette: CustomPageStylesPalette;
  typography: CustomPageStylesTypography;
  layout: CustomPageStylesLayout;
  blocksDefaultStyles: Record<string, EditorBlockStyles>;
  siteIdentity?: CustomSiteIdentity;
  homepageSettings?: CustomHomepageSettings;
  customCss?: string | null;
  revisions?: CustomPageStyleRevision[];
  updatedBy: string;
  updatedAt: string;
}

export interface CustomSiteExportBundle {
  exportedAt: string;
  schemaVersion: string;
  globalStyles: CustomPageStyles;
  templates: CustomPageTemplate[];
  patterns: CustomPagePattern[];
  pages: CustomPageDetail[];
}

export interface CustomPagePreviewToken {
  token: string;
  previewPath: string;
  expiresAt: string;
}

export interface PublicCustomPageData {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  featuredImageUrl?: string | null;
  showHeaderFooter: boolean;
  overrideLegacyPage: boolean;
  isPreview: boolean;
  isPasswordProtected?: boolean;
  isPasswordLocked?: boolean;
  blocks: EditorBlock[];
  pageSettings: CustomPageSettings;
  seoMeta: CustomPageSeoMeta;
  customFields?: CustomFieldEntry[];
  customCss?: string | null;
  template?: CustomPageTemplate | null;
  globalStyles: CustomPageStyles;
  publishedAt?: string | null;
}

export interface CustomPageFilterParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}

export interface CreateCustomPagePayload {
  title: string;
  slug?: string;
  excerpt?: string;
  featuredImageUrl?: string;
  templateId?: string | null;
  showHeaderFooter?: boolean;
  overrideLegacyPage?: boolean;
  autoDeduplicateSlug?: boolean;
  starterBlocks?: EditorBlock[];
  pageSettings?: CustomPageSettings;
  seoMeta?: CustomPageSeoMeta;
  customFields?: CustomFieldEntry[];
}

export interface SaveCustomPageDraftPayload {
  title: string;
  slug: string;
  excerpt?: string;
  featuredImageUrl?: string;
  templateId?: string | null;
  showHeaderFooter: boolean;
  overrideLegacyPage: boolean;
  blocks: EditorBlock[];
  pageSettings?: CustomPageSettings;
  seoMeta?: CustomPageSeoMeta;
  customFields?: CustomFieldEntry[];
  customCss?: string;
  createRevisionSnapshot?: boolean;
  revisionNote?: string;
}

export interface MediaAssetItem {
  id: string;
  fileName: string;
  filePath: string;
  contentType: string;
  fileSize?: number;
  altText?: string;
  createdAt?: string;
}

export type ViewportDevice = 'desktop' | 'tablet' | 'mobile';
