import { isPlatformRootHost } from '../services/apiClient';
import { PageSection } from '../types';

export interface LivePreviewPageInfo {
  pathname: string;
  slug: string;
  pageType: 'custom' | 'legacy' | 'module';
  customPageId?: string;
  title?: string;
  blocks?: any[];
}

export type LivePreviewMessage =
  | { type: 'CPE_PREVIEW_READY'; payload: LivePreviewPageInfo }
  | { type: 'CPE_INJECT_PREVIEW_SECTION'; payload: { targetPageId?: string; targetSlug?: string; section: PageSection; mode: 'create' | 'edit' } }
  | { type: 'CPE_SYNC_DRAFT_BLOCKS'; payload: { pageId: string; blocks: any[] } }
  | { type: 'CPE_SELECT_BLOCK'; payload: { pageId: string; blockId: string; blockType?: string } }
  | { type: 'CPE_SELECT_SECTION'; payload: { pageId?: string; sectionId: string; sectionType?: string } }
  | { type: 'CPE_REFRESH_SITE_CONFIG' }
  | { type: 'CPE_NAVIGATE_TO'; payload: { slugOrPath: string } };

export const isLivePreviewFrame = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const hasParam = params.get('live_preview') === '1';
    const hasToken = Boolean(localStorage.getItem('college_auth_token'));
    return hasParam && hasToken && window.parent !== window;
  } catch {
    return false;
  }
};

export const buildLivePreviewUrl = (slugOrPath = ''): string => {
  const clean = slugOrPath.replace(/^\/+/, '').replace(/^site\/?/, '');
  const basePath = isPlatformRootHost()
    ? clean && clean !== 'home'
      ? `/site/${clean}`
      : '/site'
    : clean && clean !== 'home'
    ? `/${clean}`
    : '/';

  const separator = basePath.includes('?') ? '&' : '?';
  return `${basePath}${separator}live_preview=1&preview=true`;
};

export const appendLivePreviewParams = (rawPath: string): string => {
  if (!rawPath || rawPath.startsWith('http') || rawPath.startsWith('mailto:') || rawPath.startsWith('tel:') || rawPath.startsWith('#')) {
    return rawPath;
  }
  const [pathPart, hashPart] = rawPath.split('#');
  const [pathname, queryPart] = pathPart.split('?');
  const params = new URLSearchParams(queryPart || '');
  params.set('live_preview', '1');
  params.set('preview', 'true');
  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ''}${hashPart ? `#${hashPart}` : ''}`;
};

export const isSameOriginMessage = (event: MessageEvent): boolean => {
  if (typeof window === 'undefined') return false;
  return event.origin === window.location.origin;
};

export const postLivePreviewMessage = (target: Window | null | undefined, message: LivePreviewMessage): void => {
  if (!target || typeof window === 'undefined') return;
  target.postMessage(message, window.location.origin);
};
