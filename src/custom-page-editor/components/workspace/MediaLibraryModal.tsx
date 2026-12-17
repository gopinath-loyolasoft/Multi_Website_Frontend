import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Film, Volume2, FileText, Search, Copy, Check, Plus, X, Loader2 } from 'lucide-react';
import { MediaAssetItem } from '../../types/customPageEditor.types';
import { customPageEditorApi } from '../../services/customPageEditorApi';
import { FileUploadInput } from '../../../UI_Componentes/ui/Form/FileUploadInput';

export interface MediaLibrarySelection {
  url: string;
  alt?: string;
  kind: 'image' | 'video' | 'audio' | 'file';
  fileName?: string;
  createdAt?: string;
}

interface MediaLibraryModalProps {
  open: boolean;
  kindFilter?: 'all' | 'image' | 'video' | 'audio' | 'file';
  multiple?: boolean;
  onSelectMedia: (
    url: string,
    alt?: string,
    mediaKind?: 'image' | 'video' | 'audio' | 'file',
    meta?: { fileName?: string; createdAt?: string }
  ) => void;
  onSelectMultiple?: (items: MediaLibrarySelection[]) => void;
  onClose: () => void;
}

const FILE_EXTENSIONS = /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|zip)$/i;
const isFileAsset = (ct: string, fp: string) =>
  ct.includes('pdf') ||
  ct.includes('msword') ||
  ct.includes('officedocument') ||
  ct.includes('text/') ||
  ct.includes('zip') ||
  FILE_EXTENSIONS.test(fp);

const getMediaKind = (item: MediaAssetItem): 'image' | 'video' | 'audio' | 'file' => {
  const ct = (item.contentType || '').toLowerCase();
  const fp = (item.filePath || '').toLowerCase();
  if (ct.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/.test(fp)) return 'video';
  if (ct.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|flac)$/.test(fp)) return 'audio';
  if (isFileAsset(ct, fp)) return 'file';
  return 'image';
};

const getMediaKindFromUrl = (url: string): 'image' | 'video' | 'audio' | 'file' => {
  const clean = url.toLowerCase();
  if (/\.(mp4|webm|mov|m4v)(\?|$)/.test(clean)) return 'video';
  if (/\.(mp3|wav|ogg|m4a|flac)(\?|$)/.test(clean)) return 'audio';
  if (FILE_EXTENSIONS.test(clean)) return 'file';
  return 'image';
};

export const MediaLibraryModal: React.FC<MediaLibraryModalProps> = ({
  open,
  kindFilter = 'all',
  multiple = false,
  onSelectMedia,
  onSelectMultiple,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video' | 'audio' | 'file'>(kindFilter);
  const [items, setItems] = useState<MediaAssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<MediaAssetItem | null>(null);
  const [multiSelected, setMultiSelected] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setTypeFilter(kindFilter);
    setMultiSelected([]);
    setSelected(null);
    const load = async () => {
      try {
        setLoading(true);
        const res = await customPageEditorApi.getMediaAssets(1, search);
        if (active) {
          const list = res?.items || [];
          setItems(list);
          setSelected(multiple ? null : list[0] || null);
        }
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [open, search, kindFilter, multiple]);

  if (!open) return null;

  const filteredItems = items.filter((item) =>
    typeFilter === 'all' ? true : getMediaKind(item) === typeFilter
  );

  const toggleMulti = (item: MediaAssetItem) => {
    setMultiSelected((prev) =>
      prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
    );
    setSelected(item);
  };

  const commitMulti = () => {
    const chosen = items.filter((item) => multiSelected.includes(item.id));
    if (chosen.length === 0) return;
    if (onSelectMultiple) {
      onSelectMultiple(
        chosen.map((item) => ({
          url: item.filePath,
          alt: item.altText || item.fileName,
          kind: getMediaKind(item),
          fileName: item.fileName,
          createdAt: item.createdAt,
        }))
      );
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl h-[82vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
            <ImageIcon className="w-4 h-4 text-blue-600" /> Media Library
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 text-[11px] font-semibold">
            {(['all', 'image', 'video', 'audio', 'file'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setTypeFilter(kind)}
                className={`px-2.5 py-1 rounded-md capitalize transition ${
                  typeFilter === kind ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {kind === 'all'
                  ? 'All'
                  : kind === 'file'
                    ? 'Docs'
                    : `${kind}s`}
              </button>
            ))}
          </div>
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search uploaded files..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Left Grid + Upload */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <FileUploadInput
              label="Upload New Media Asset (Image, Video, or Audio)"
              value=""
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
              onChange={(url) => {
                if (url) {
                  onSelectMedia(url, 'Uploaded media', getMediaKindFromUrl(url));
                  onClose();
                }
              }}
            />

            {loading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No uploaded media items match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {filteredItems.map((item) => {
                  const isSel = multiple ? multiSelected.includes(item.id) : selected?.id === item.id;
                  const kind = getMediaKind(item);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => (multiple ? toggleMulti(item) : setSelected(item))}
                      onDoubleClick={() => {
                        if (multiple) return;
                        onSelectMedia(
                          item.filePath,
                          item.altText || item.fileName,
                          getMediaKind(item),
                          { fileName: item.fileName, createdAt: item.createdAt }
                        );
                        onClose();
                      }}
                      className={`rounded-xl border overflow-hidden text-left transition bg-slate-50 relative ${
                        isSel ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {multiple && (
                        <span
                          className={`absolute top-1.5 right-1.5 z-10 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                            isSel
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white/90 border-slate-300 text-transparent'
                          }`}
                        >
                          ✓
                        </span>
                      )}
                      {kind === 'video' ? (
                        <div className="w-full h-24 bg-slate-900 text-white flex flex-col items-center justify-center gap-1">
                          <Film className="w-6 h-6 opacity-85" />
                          <span className="text-[9px] uppercase tracking-wider text-slate-300">Video</span>
                        </div>
                      ) : kind === 'audio' ? (
                        <div className="w-full h-24 bg-indigo-50 text-indigo-700 flex flex-col items-center justify-center gap-1">
                          <Volume2 className="w-6 h-6" />
                          <span className="text-[9px] uppercase tracking-wider">Audio</span>
                        </div>
                      ) : kind === 'file' ? (
                        <div className="w-full h-24 bg-slate-100 text-slate-700 flex flex-col items-center justify-center gap-1">
                          <FileText className="w-6 h-6" />
                          <span className="text-[9px] uppercase tracking-wider">Document</span>
                        </div>
                      ) : (
                        <img
                          src={item.filePath}
                          alt={item.altText || item.fileName}
                          className="w-full h-24 object-cover"
                        />
                      )}
                      <div className="p-1.5 text-[10px] font-medium text-slate-700 truncate bg-white">
                        {item.fileName}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Attachment Details */}
          <aside className="w-72 border-l border-slate-200 bg-slate-50 flex flex-col min-h-0 overflow-hidden shrink-0 text-xs">
            <div className="flex-1 overflow-y-auto p-4">
            {selected ? (
              <div className="space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Attachment Details
                </div>
                {getMediaKind(selected) === 'video' ? (
                  <video
                    src={selected.filePath}
                    controls
                    className="w-full h-36 rounded-lg border border-slate-200 bg-black object-cover"
                  />
                ) : getMediaKind(selected) === 'audio' ? (
                  <div className="p-3 rounded-lg border border-slate-200 bg-white">
                    <audio src={selected.filePath} controls className="w-full" />
                  </div>
                ) : getMediaKind(selected) === 'file' ? (
                  <div className="w-full h-36 rounded-lg border border-slate-200 bg-slate-100 text-slate-700 flex flex-col items-center justify-center gap-2">
                    <FileText className="w-10 h-10" />
                    <span className="text-[10px] uppercase tracking-wider">Document</span>
                  </div>
                ) : (
                  <img
                    src={selected.filePath}
                    alt={selected.altText || selected.fileName}
                    className="w-full h-36 object-cover rounded-lg border border-slate-200 bg-white"
                  />
                )}
                <div className="space-y-1">
                  <div className="font-bold text-slate-800 break-words">{selected.fileName}</div>
                  {selected.altText && (
                    <div className="text-[11px] text-slate-500">ALT: {selected.altText}</div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    File URL
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      readOnly
                      value={selected.filePath}
                      className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white font-mono text-[10px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(selected.filePath);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 1800);
                      }}
                      title="Copy URL"
                      className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-slate-400 text-center py-12">
                Select a media asset to view details.
              </div>
            )}
            </div>
          </aside>
        </div>

        {/* Pinned Full-Width Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 shrink-0 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-600 truncate">
            {multiple
              ? `${multiSelected.length} item(s) selected`
              : selected
                ? `Selected: ${selected.fileName}`
                : 'Select an image, video, audio, or document to apply'}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={multiple ? multiSelected.length === 0 : !selected}
              onClick={() => {
                if (multiple) {
                  commitMulti();
                  return;
                }
                if (!selected) return;
                onSelectMedia(
                  selected.filePath,
                  selected.altText || selected.fileName,
                  getMediaKind(selected),
                  { fileName: selected.fileName, createdAt: selected.createdAt }
                );
                onClose();
              }}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />{' '}
              {multiple ? `Apply (${multiSelected.length || 0})` : 'Apply'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
