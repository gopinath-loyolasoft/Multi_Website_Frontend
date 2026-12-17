import { apiClient, isPlatformRootHost } from '../../services/apiClient';
import {
  CreateCustomPagePayload,
  CustomPageDetail,
  CustomPageFilterParams,
  CustomPagePattern,
  CustomPagePreviewToken,
  CustomPageRevision,
  CustomPageStyles,
  CustomPageSummary,
  CustomPageTemplate,
  CustomSiteExportBundle,
  EditorBlock,
  MediaAssetItem,
  PublicCustomPageData,
  SaveCustomPageDraftPayload,
} from '../types/customPageEditor.types';

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

const ADMIN_BASE = '/admin/custom-page-editor';

export const customPageEditorApi = {
  // ── Pages ───────────────────────────────────────────────────────────────────
  async getPages(params: CustomPageFilterParams = {}): Promise<PaginatedResult<CustomPageSummary>> {
    const res = await apiClient.get(`${ADMIN_BASE}/pages`, { params });
    return res.data.data;
  },

  async getCustomFieldKeys(): Promise<string[]> {
    try {
      const res = await apiClient.get(`${ADMIN_BASE}/custom-field-keys`);
      return res.data.data || [];
    } catch {
      return [];
    }
  },

  async getPageById(id: string): Promise<CustomPageDetail> {
    const res = await apiClient.get(`${ADMIN_BASE}/pages/${id}`);
    return res.data.data;
  },

  async createPage(payload: CreateCustomPagePayload): Promise<CustomPageDetail> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages`, payload);
    return res.data.data;
  },

  async saveDraft(id: string, payload: SaveCustomPageDraftPayload): Promise<CustomPageDetail> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${id}/draft`, payload);
    return res.data.data;
  },

  async publishPage(
    id: string,
    payload?: { scheduledAt?: string | null; revisionNote?: string }
  ): Promise<CustomPageDetail> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${id}/publish`, payload || {});
    return res.data.data;
  },

  async unpublishPage(id: string): Promise<boolean> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${id}/unpublish`);
    return Boolean(res.data.data);
  },

  async moveToTrash(id: string): Promise<boolean> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${id}/trash`);
    return Boolean(res.data.data);
  },

  async restoreFromTrash(id: string): Promise<boolean> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${id}/restore`);
    return Boolean(res.data.data);
  },

  async deletePage(id: string): Promise<boolean> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${id}/delete`);
    return Boolean(res.data.data);
  },

  async duplicatePage(id: string): Promise<CustomPageDetail> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${id}/duplicate`);
    return res.data.data;
  },

  // ── Revisions & Previews ────────────────────────────────────────────────────
  async getRevisions(pageId: string): Promise<CustomPageRevision[]> {
    const res = await apiClient.get(`${ADMIN_BASE}/pages/${pageId}/revisions`);
    return res.data.data || [];
  },

  async restoreRevisionToDraft(pageId: string, revisionId: string): Promise<CustomPageDetail> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${pageId}/revisions/${revisionId}/restore`);
    return res.data.data;
  },

  async createPreviewToken(pageId: string): Promise<CustomPagePreviewToken> {
    const res = await apiClient.post(`${ADMIN_BASE}/pages/${pageId}/preview-token`);
    return res.data.data;
  },

  // ── Templates ───────────────────────────────────────────────────────────────
  async getTemplates(type?: string): Promise<CustomPageTemplate[]> {
    const res = await apiClient.get(`${ADMIN_BASE}/templates`, { params: type ? { type } : undefined });
    return res.data.data || [];
  },

  async getTemplateById(id: string): Promise<CustomPageTemplate> {
    const res = await apiClient.get(`${ADMIN_BASE}/templates/${id}`);
    return res.data.data;
  },

  async createTemplate(payload: {
    name: string;
    slug?: string;
    description?: string;
    templateType: string;
    blocks: any[];
    settings?: Record<string, any>;
    isDefault?: boolean;
  }): Promise<CustomPageTemplate> {
    const res = await apiClient.post(`${ADMIN_BASE}/templates`, payload);
    return res.data.data;
  },

  async updateTemplate(
    id: string,
    payload: {
      name: string;
      slug?: string;
      description?: string;
      templateType: string;
      blocks: any[];
      settings?: Record<string, any>;
      isDefault?: boolean;
    }
  ): Promise<CustomPageTemplate> {
    const res = await apiClient.post(`${ADMIN_BASE}/templates/${id}/update`, payload);
    return res.data.data;
  },

  async deleteTemplate(id: string): Promise<boolean> {
    const res = await apiClient.post(`${ADMIN_BASE}/templates/${id}/delete`);
    return Boolean(res.data.data);
  },

  // ── Patterns & Synced Patterns ──────────────────────────────────────────────
  async getPatterns(category?: string, syncedOnly?: boolean): Promise<CustomPagePattern[]> {
    const res = await apiClient.get(`${ADMIN_BASE}/patterns`, {
      params: { category: category || undefined, syncedOnly },
    });
    return res.data.data || [];
  },

  async createPattern(payload: {
    title: string;
    slug?: string;
    category?: string;
    description?: string;
    isSynced: boolean;
    blocks: any[];
    thumbnailUrl?: string;
  }): Promise<CustomPagePattern> {
    const res = await apiClient.post(`${ADMIN_BASE}/patterns`, payload);
    return res.data.data;
  },

  async updatePattern(
    id: string,
    payload: {
      title: string;
      slug?: string;
      category?: string;
      description?: string;
      isSynced: boolean;
      blocks: any[];
      thumbnailUrl?: string;
    }
  ): Promise<CustomPagePattern> {
    const res = await apiClient.post(`${ADMIN_BASE}/patterns/${id}/update`, payload);
    return res.data.data;
  },

  async deletePattern(id: string): Promise<boolean> {
    const res = await apiClient.post(`${ADMIN_BASE}/patterns/${id}/delete`);
    return Boolean(res.data.data);
  },

  // ── Global Styles ───────────────────────────────────────────────────────────
  async getGlobalStyles(): Promise<CustomPageStyles> {
    const res = await apiClient.get(`${ADMIN_BASE}/global-styles`);
    return res.data.data;
  },

  async updateGlobalStyles(payload: {
    activePresetName: string;
    palette?: Record<string, any>;
    typography?: Record<string, any>;
    layout?: Record<string, any>;
    blocksDefaultStyles?: Record<string, any>;
    siteIdentity?: Record<string, any>;
    homepageSettings?: Record<string, any>;
    customCss?: string | null;
  }): Promise<CustomPageStyles> {
    const res = await apiClient.post(`${ADMIN_BASE}/global-styles`, payload);
    return res.data.data;
  },

  async resetGlobalStyles(): Promise<CustomPageStyles> {
    const res = await apiClient.post(`${ADMIN_BASE}/global-styles/reset`);
    return res.data.data;
  },

  async restoreStyleRevision(revisionId: string): Promise<CustomPageStyles> {
    const res = await apiClient.post(`${ADMIN_BASE}/global-styles/revisions/${revisionId}/restore`);
    return res.data.data;
  },

  async exportSitePackage(): Promise<CustomSiteExportBundle> {
    const res = await apiClient.get(`${ADMIN_BASE}/export`);
    return res.data.data;
  },

  // ── Published Custom Pages Nav & Public Page Lookup (Own Module Endpoints) ──
  async getPublicGlobalStyles(): Promise<CustomPageStyles | null> {
    try {
      const res = await apiClient.get('/site/custom-page-editor/styles');
      return res.data?.success ? res.data.data : null;
    } catch {
      return null;
    }
  },
  async getPublishedNavList(): Promise<{ id: string; slug: string; title: string; excerpt?: string }[]> {
    const res = await apiClient.get('/site/custom-page-editor/pages-nav');
    return res.data.data || [];
  },

  async getPublicPage(
    slug: string,
    options?: { preview?: boolean; previewToken?: string | null }
  ): Promise<PublicCustomPageData | null> {
    try {
      const res = await apiClient.get(`/site/custom-page-editor/pages/${encodeURIComponent(slug)}`, {
        params: {
          preview: options?.preview ? true : undefined,
          preview_token: options?.previewToken || undefined,
        },
      });
      return res.data?.success ? res.data.data : null;
    } catch {
      return null;
    }
  },

  async unlockPublicPage(slug: string, password: string): Promise<PublicCustomPageData> {
    const res = await apiClient.post(`/site/custom-page-editor/pages/${encodeURIComponent(slug)}/unlock`, {
      password,
    });
    return res.data.data;
  },

  // ── Reused Media Library ────────────────────────────────────────────────────
  async getMediaAssets(page = 1, search = ''): Promise<PaginatedResult<MediaAssetItem>> {
    const res = await apiClient.get('/admin/media', {
      params: { page, pageSize: 24, search: search || undefined },
    });
    return res.data.data;
  },

  async uploadMediaAsset(file: File, altText?: string): Promise<MediaAssetItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('altText', altText || file.name);
    const res = await apiClient.post('/admin/media', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  async importDesignFromScreenshot(
    file: File,
    hint?: string
  ): Promise<{ blocks: EditorBlock[]; summary: string; blockCount: number; usedFallback?: boolean }> {
    const formData = new FormData();
    formData.append('file', file);
    if (hint?.trim()) formData.append('hint', hint.trim());
    const res = await apiClient.post('/admin/custom-page-editor/import-screenshot', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
};

export const buildPublicCustomPageUrl = (slug: string, previewToken?: string | null): string => {
  const cleanSlug = slug.replace(/^\/+/, '');
  const prefix = isPlatformRootHost() ? `/site/${cleanSlug}` : `/${cleanSlug}`;
  if (previewToken) {
    return `${prefix}?editor_preview=1&preview_token=${encodeURIComponent(previewToken)}`;
  }
  return prefix;
};
