import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTenant } from '../../tenant/TenantContext';
import { EditorWorkspace } from '../components/workspace/EditorWorkspace';

interface CustomPageEditorPageProps {
  mode?: 'page' | 'template';
  isNew?: boolean;
}

export const CustomPageEditorPage: React.FC<CustomPageEditorPageProps> = ({
  mode = 'page',
  isNew = false,
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { siteConfig } = useTenant();

  const token = localStorage.getItem('college_auth_token');
  const resolvedNew = mode === 'page' && (isNew || id === 'new');
  const effectivePageId = resolvedNew ? 'new' : id;

  useEffect(() => {
    if (!token) {
      navigate('/admin/login', { replace: true });
    }
  }, [token, navigate]);

  if (!token || !effectivePageId) {
    return null;
  }

  const siteName = siteConfig?.settings?.siteName || siteConfig?.tenant?.name || 'College Portal';

  return (
    <EditorWorkspace
      pageId={effectivePageId}
      mode={mode}
      siteName={siteName}
      onBackToList={() => navigate('/admin/custom-page-editor')}
      onDraftCreated={(newId) => navigate(`/admin/custom-page-editor/${newId}`, { replace: true })}
      onOpenPageEditor={(targetPageId) => navigate(`/admin/custom-page-editor/${targetPageId}`)}
      onOpenTemplateEditor={(templateId) => navigate(`/admin/custom-page-editor/template/${templateId}`)}
      onOpenLiveWebsitePreview={(slug) =>
        navigate(`/admin/custom-page-editor/live-preview${slug ? `?slug=${encodeURIComponent(slug)}` : ''}`)
      }
    />
  );
};
