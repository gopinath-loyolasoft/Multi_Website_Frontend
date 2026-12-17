import React, { useEffect, useState } from 'react';
import { Crop, FileText, RotateCw, RotateCcw, FlipHorizontal, FlipVertical, Loader2, X, Undo2 } from 'lucide-react';
import { apiClient } from '../../../services/apiClient';

interface ImageEditorModalProps {
  open: boolean;
  imageUrl: string;
  content: Record<string, any>;
  onClose: () => void;
  onSave: (patch: Record<string, any>) => void;
}

const RATIO_PRESETS = [
  { id: 'free', label: 'Free' },
  { id: '1/1', label: '1:1' },
  { id: '4/3', label: '4:3' },
  { id: '3/4', label: '3:4' },
  { id: '16/9', label: '16:9' },
  { id: '9/16', label: '9:16' },
  { id: '3/2', label: '3:2' },
  { id: '2/3', label: '2:3' },
];

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load the image for editing.'));
    img.src = src;
  });

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  open,
  imageUrl,
  content,
  onClose,
  onSave,
}) => {
  const [tab, setTab] = useState<'crop' | 'details'>('crop');
  const [aspect, setAspect] = useState('free');
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropDirty, setCropDirty] = useState(false);
  const [alt, setAlt] = useState('');
  const [caption, setCaption] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab('crop');
    setAspect(
      content.aspectRatio && content.aspectRatio !== 'auto' ? String(content.aspectRatio) : 'free'
    );
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setCropDirty(false);
    setAlt(String(content.alt || ''));
    setCaption(String(content.caption || ''));
    setDescription(String(content.editDescription || ''));
    setError(null);
    setSaving(false);
  }, [open, imageUrl, content.aspectRatio, content.alt, content.caption, content.editDescription]);

  if (!open) return null;

  const markDirty = (fn: () => void) => {
    fn();
    setCropDirty(true);
  };

  const exportImageUrl = async (): Promise<string> => {
    const img = await loadImage(imageUrl);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) throw new Error('Image size is not available.');
    const rad = (rotation * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const boundsW = w * zoom * cos + h * zoom * sin;
    const boundsH = w * zoom * sin + h * zoom * cos;
    const maxDim = 2000;
    const scale = Math.min(1, maxDim / Math.max(boundsW, boundsH));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(boundsW * scale));
    canvas.height = Math.max(1, Math.round(boundsH * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available in this browser.');
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.scale((flipH ? -1 : 1) * scale * zoom, (flipV ? -1 : 1) * scale * zoom);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);

    let output = canvas;
    if (aspect && aspect !== 'free' && aspect !== 'auto') {
      const [aw, ah] = aspect.split('/').map(Number);
      if (aw > 0 && ah > 0) {
        const targetRatio = aw / ah;
        let cropW = canvas.width;
        let cropH = canvas.height;
        if (canvas.width / canvas.height > targetRatio) {
          cropW = Math.round(canvas.height * targetRatio);
        } else {
          cropH = Math.round(canvas.width / targetRatio);
        }
        const cropX = Math.round((canvas.width - cropW) / 2);
        const cropY = Math.round((canvas.height - cropH) / 2);
        output = document.createElement('canvas');
        output.width = Math.max(1, cropW);
        output.height = Math.max(1, cropH);
        const oCtx = output.getContext('2d');
        if (!oCtx) throw new Error('Canvas is not available in this browser.');
        oCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      }
    }

    const blob = await new Promise<Blob | null>((resolve) => output.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Could not create the edited image file.');
    const file = new File([blob], `edited-${Date.now()}.png`, { type: 'image/png' });
    const formData = new FormData();
    formData.append('file', file);
    formData.append('altText', alt || file.name);
    const res = await apiClient.post('/admin/media', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const data = res.data?.data || res.data || {};
    const newUrl = data.filePath || data.url || '';
    if (!newUrl) throw new Error(res.data?.message || 'Upload of the edited image failed.');
    return newUrl;
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      let nextUrl = imageUrl;
      let nextOriginal = content.originalUrl || '';
      if (cropDirty && imageUrl) {
        nextUrl = await exportImageUrl();
        if (!nextOriginal) nextOriginal = imageUrl;
      }
      onSave({
        url: nextUrl,
        originalUrl: nextOriginal,
        alt,
        caption,
        editDescription: description,
      });
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Could not save the edited image.');
    } finally {
      setSaving(false);
    }
  };

  const restoreOriginal = () => {
    if (!content.originalUrl) return;
    onSave({
      url: String(content.originalUrl),
      originalUrl: '',
      alt,
      caption,
      editDescription: description,
    });
    onClose();
  };

  const previewRatio = aspect && aspect !== 'free' && aspect !== 'auto' ? aspect : undefined;

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-slate-900">Edit Image</span>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-200/70">
              <button
                type="button"
                onClick={() => setTab('crop')}
                className={`px-3 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 ${
                  tab === 'crop' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Crop className="w-3.5 h-3.5" /> Crop
              </button>
              <button
                type="button"
                onClick={() => setTab('details')}
                className={`px-3 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 ${
                  tab === 'details' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Details
              </button>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {tab === 'crop' ? (
            <>
              <div className="flex items-center justify-center bg-slate-100 rounded-xl p-4 min-h-[260px] overflow-hidden">
                {imageUrl ? (
                  <div
                    className="overflow-hidden rounded-lg bg-white shadow-sm"
                    style={{
                      aspectRatio: previewRatio,
                      maxHeight: '320px',
                      maxWidth: '100%',
                      width: previewRatio ? 'min(100%, 440px)' : 'auto',
                    }}
                  >
                    <img
                      src={imageUrl}
                      alt={alt || 'Preview'}
                      draggable={false}
                      style={{
                        width: '100%',
                        height: previewRatio ? '100%' : 'auto',
                        maxHeight: previewRatio ? undefined : '320px',
                        objectFit: previewRatio ? 'cover' : 'contain',
                        transform: `rotate(${rotation}deg) scale(${zoom * (flipH ? -1 : 1)}, ${
                          zoom * (flipV ? -1 : 1)
                        })`,
                        transition: 'transform 120ms ease',
                      }}
                    />
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">No image selected.</div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-600">Aspect ratio crop</div>
                <div className="flex flex-wrap gap-1.5">
                  {RATIO_PRESETS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => markDirty(() => setAspect(r.id))}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                        aspect === r.id
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600">
                    Zoom ({Math.round(zoom * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => markDirty(() => setZoom(Number(e.target.value)))}
                    className="w-full"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600">
                    Rotate ({Math.round(rotation)}°)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={1}
                    value={rotation}
                    onChange={(e) => markDirty(() => setRotation(Number(e.target.value)))}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => markDirty(() => setRotation((r) => (r + 270) % 360))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Rotate -90°
                </button>
                <button
                  type="button"
                  onClick={() => markDirty(() => setRotation((r) => (r + 90) % 360))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold"
                >
                  <RotateCw className="w-3.5 h-3.5" /> Rotate +90°
                </button>
                <button
                  type="button"
                  onClick={() => markDirty(() => setFlipH((v) => !v))}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${
                    flipH ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" /> Flip horizontal
                </button>
                <button
                  type="button"
                  onClick={() => markDirty(() => setFlipV((v) => !v))}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${
                    flipV ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <FlipVertical className="w-3.5 h-3.5" /> Flip vertical
                </button>
              </div>
              <p className="text-[10px] text-slate-400">
                Saving creates a new image file. The original stays available through Restore original image.
              </p>
            </>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Alt text</label>
                <textarea
                  rows={2}
                  value={alt}
                  onChange={(e) => setAlt(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  placeholder="Describe the image for screen readers"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Caption</label>
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-500 space-y-0.5">
                <div className="font-semibold text-slate-600">File information</div>
                <div className="break-all font-mono">{imageUrl || 'None'}</div>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div>
            {content.originalUrl && (
              <button
                type="button"
                onClick={restoreOriginal}
                disabled={saving}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-[11px] font-semibold hover:bg-amber-100 disabled:opacity-50"
              >
                <Undo2 className="w-3.5 h-3.5" /> Restore original image
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
