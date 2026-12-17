import { EditorBlock } from '../types/customPageEditor.types';
import { sanitizeSafeUrl } from './safeHtml';
import { apiClient } from '../../services/apiClient';

export interface ListNode {
  item: EditorBlock;
  children: ListNode[];
}

export const buildListHierarchy = (items: EditorBlock[]): ListNode[] => {
  const roots: ListNode[] = [];
  const stack: { level: number; node: ListNode }[] = [];
  for (const item of items) {
    const lvl = Math.max(0, Math.min(6, Number(item.content?.level || 0)));
    const node: ListNode = { item, children: [] };
    while (stack.length > 0 && stack[stack.length - 1].level >= lvl) stack.pop();
    if (stack.length === 0) roots.push(node);
    else stack[stack.length - 1].node.children.push(node);
    stack.push({ level: lvl, node });
  }
  return roots;
};

export type MediaPickKind = 'image' | 'video' | 'audio' | 'file' | 'all';

export interface PickedMedia {
  url: string;
  alt?: string;
  fileName?: string;
  kind?: MediaPickKind;
  createdAt?: string;
}

export const ASPECT_RATIO_OPTIONS: { id: string; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: '1/1', label: 'Square 1:1' },
  { id: '4/3', label: 'Landscape 4:3' },
  { id: '3/4', label: 'Portrait 3:4' },
  { id: '16/9', label: 'Wide 16:9' },
  { id: '9/16', label: 'Tall 9:16' },
  { id: '3/2', label: 'Photo 3:2' },
  { id: '2/3', label: 'Portrait 2:3' },
  { id: '21/9', label: 'Ultra wide 21:9' },
];

export const OBJECT_FIT_OPTIONS: { id: string; label: string }[] = [
  { id: 'cover', label: 'Cover (crop to fill)' },
  { id: 'contain', label: 'Contain (fit inside)' },
  { id: 'fill', label: 'Stretch' },
  { id: 'scale-down', label: 'Scale down' },
];

export const RESOLUTION_OPTIONS: { id: string; label: string }[] = [
  { id: 'full', label: 'Full Size' },
  { id: 'large', label: 'Large' },
  { id: 'medium', label: 'Medium' },
  { id: 'thumbnail', label: 'Thumbnail' },
];

export const VIDEO_TRACK_KINDS = [
  { id: 'subtitles', label: 'Subtitles' },
  { id: 'captions', label: 'Captions' },
  { id: 'descriptions', label: 'Descriptions' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'metadata', label: 'Metadata' },
];

export const PRELOAD_OPTIONS = [
  { id: 'default', label: 'Browser default' },
  { id: 'auto', label: 'Auto' },
  { id: 'metadata', label: 'Metadata' },
  { id: 'none', label: 'None' },
];

export const getMediaKindFromContentType = (contentType?: string, filePath?: string): 'image' | 'video' | 'audio' => {
  const ct = String(contentType || '').toLowerCase();
  const fp = String(filePath || '').toLowerCase();
  if (ct.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv)(\?|$)/.test(fp)) return 'video';
  if (ct.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/.test(fp)) return 'audio';
  return 'image';
};

export const getMediaKindFromUrl = (url?: string): 'image' | 'video' | 'audio' | 'file' => {
  const clean = String(url || '').toLowerCase();
  if (/\.(mp4|webm|mov|m4v|ogv)(\?|$)/.test(clean)) return 'video';
  if (/\.(mp3|wav|ogg|m4a|flac|aac)(\?|$)/.test(clean)) return 'audio';
  if (/\.(png|jpe?g|gif|webp|svg|bmp|avif|ico)(\?|$)/.test(clean)) return 'image';
  return 'file';
};

export const isPdfUrl = (url?: string): boolean => /\.pdf(\?|$)/i.test(String(url || ''));

export const stripExtension = (fileName?: string): string =>
  String(fileName || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

export const clampPercent = (value: unknown, fallback = 50): number => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(0, n));
};

export const getFocalPoint = (point?: { x?: number; y?: number }): { x: number; y: number } => ({
  x: clampPercent(point?.x, 50),
  y: clampPercent(point?.y, 50),
});

export const getFocalPosition = (point?: { x?: number; y?: number }): string => {
  const { x, y } = getFocalPoint(point);
  return `${x}% ${y}%`;
};

export const getAspectRatioCss = (ratio?: string): string | undefined => {
  const val = String(ratio || 'auto').trim();
  if (!val || val === 'auto') return undefined;
  return val;
};

export const getMediaUrl = (url?: string): string => {
  const safe = sanitizeSafeUrl(url);
  return safe && safe !== '#' ? safe : '';
};

export const getPreloadValue = (preload?: string): 'auto' | 'metadata' | 'none' | undefined => {
  if (preload === 'auto' || preload === 'metadata' || preload === 'none') return preload;
  return undefined;
};

export const normalizeVideoTrackKind = (
  kind?: string,
  srcLang?: string
): 'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata' => {
  const allowed = ['subtitles', 'captions', 'descriptions', 'chapters', 'metadata'];
  let next = allowed.includes(String(kind || '')) ? String(kind) : 'metadata';
  if (next === 'subtitles' && !String(srcLang || '').trim()) next = 'metadata';
  return next as 'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata';
};

export const formatDuration = (seconds?: number): string => {
  const s = Number(seconds);
  if (!Number.isFinite(s) || s <= 0) return '';
  const total = Math.floor(s);
  const m = Math.floor(total / 60);
  const rem = total % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    return `${h}:${String(mm).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${m}:${String(rem).padStart(2, '0')}`;
};

export const uploadMediaFile = async (
  file: File,
  altText?: string
): Promise<{ url: string; fileName: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('altText', altText || file.name);
  const response = await apiClient.post('/admin/media', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  const data = response.data?.data || response.data || {};
  const url = data.filePath || data.url || '';
  if (!url) throw new Error(response.data?.message || 'Upload failed');
  return { url, fileName: data.fileName || file.name };
};

const collectFromContent = (content: Record<string, any> | undefined, out: string[]) => {
  if (!content) return;
  const add = (u: unknown) => {
    const clean = getMediaUrl(typeof u === 'string' ? u : '');
    if (clean && !out.includes(clean)) out.push(clean);
  };
  add(content.url);
  add(content.backgroundImage);
  if (content.mediaType !== 'video') add(content.mediaUrl);
  if (Array.isArray(content.images)) {
    content.images.forEach((img: any) => add(img?.url));
  }
};

export const collectPageImageUrls = (blocks: EditorBlock[]): string[] => {
  const out: string[] = [];
  const walk = (list: EditorBlock[]) => {
    for (const block of list) {
      if (
        block.type === 'IMAGE' ||
        block.type === 'COVER' ||
        block.type === 'GALLERY' ||
        block.type === 'MEDIA_TEXT'
      ) {
        collectFromContent(block.content, out);
      }
      if (block.children?.length) walk(block.children);
      if (block.resolvedBlocks?.length) walk(block.resolvedBlocks);
    }
  };
  walk(blocks);
  return out;
};

export const sortGalleryBlocks = (items: EditorBlock[], orderBy?: string): EditorBlock[] => {
  const list = [...items];
  switch (orderBy) {
    case 'oldest':
      return list.sort((a, b) =>
        String(a.content?.createdAt || '').localeCompare(String(b.content?.createdAt || ''))
      );
    case 'newest':
      return list.sort((a, b) =>
        String(b.content?.createdAt || '').localeCompare(String(a.content?.createdAt || ''))
      );
    case 'title-asc':
      return list.sort((a, b) =>
        String(a.content?.alt || a.content?.caption || '').localeCompare(
          String(b.content?.alt || b.content?.caption || '')
        )
      );
    case 'title-desc':
      return list.sort((a, b) =>
        String(b.content?.alt || b.content?.caption || '').localeCompare(
          String(a.content?.alt || a.content?.caption || '')
        )
      );
    case 'random':
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    default:
      return list;
  }
};

export const buildTrackFromMedia = (item: PickedMedia): Record<string, any> => ({
  id: `trk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
  url: item.url,
  title: stripExtension(item.fileName) || 'Audio Track',
  artist: '',
  artworkUrl: '',
  duration: 0,
  fileName: item.fileName || '',
});
