import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, Loader2 } from 'lucide-react';
import { FileUploadInput } from '../../../UI_Componentes/ui/Form/FileUploadInput';
import { MediaLibraryModal, MediaLibrarySelection } from '../workspace/MediaLibraryModal';
import { MediaPickKind, PickedMedia, uploadMediaFile } from '../../utils/mediaHelpers';

interface MediaPickerFieldProps {
  label?: string;
  value?: string;
  accept?: string;
  kind?: MediaPickKind;
  multiple?: boolean;
  onChange?: (url: string, meta?: PickedMedia) => void;
  onMultipleChange?: (items: PickedMedia[]) => void;
  libraryLabel?: string;
  allowUrl?: boolean;
}

export const MediaPickerField: React.FC<MediaPickerFieldProps> = ({
  label = 'Media',
  value = '',
  accept = 'image/*',
  kind = 'all',
  multiple = false,
  onChange,
  onMultipleChange,
  libraryLabel = 'Media Library',
  allowUrl = true,
}) => {
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;
    try {
      setUploading(true);
      setUploadError(null);
      if (multiple) {
        const picked: PickedMedia[] = [];
        for (const file of list) {
          const uploaded = await uploadMediaFile(file);
          picked.push({
            url: uploaded.url,
            fileName: uploaded.fileName,
            alt: uploaded.fileName,
            kind: (file.type.startsWith('video/')
              ? 'video'
              : file.type.startsWith('audio/')
                ? 'audio'
                : 'image') as MediaPickKind,
          });
        }
        onMultipleChange?.(picked);
      } else {
        const uploaded = await uploadMediaFile(list[0]);
        onChange?.(uploaded.url, {
          url: uploaded.url,
          fileName: uploaded.fileName,
          alt: uploaded.fileName,
          kind,
        });
      }
    } catch (err: any) {
      setUploadError(err?.response?.data?.message || err?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleLibraryMultiple = (items: MediaLibrarySelection[]) => {
    onMultipleChange?.(
      items.map((it) => ({
        url: it.url,
        alt: it.alt,
        fileName: it.fileName,
        kind: it.kind,
        createdAt: it.createdAt,
      }))
    );
  };

  if (multiple) {
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            {label}
          </label>
        )}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
          }}
          className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 flex flex-wrap items-center gap-2"
        >
          <input
            ref={fileRef}
            type="file"
            multiple
            accept={accept}
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) uploadFiles(e.target.files);
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            Upload Files
          </button>
          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
          >
            <ImageIcon className="w-3.5 h-3.5" /> {libraryLabel}
          </button>
          <span className="text-[10px] text-slate-400">Drop files here or select several.</span>
        </div>
        {uploadError && <div className="text-[11px] text-red-600 font-medium">{uploadError}</div>}
        <MediaLibraryModal
          open={libraryOpen}
          kindFilter={kind}
          multiple
          onSelectMedia={() => {}}
          onSelectMultiple={handleLibraryMultiple}
          onClose={() => setLibraryOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <FileUploadInput
        label={label}
        value={value}
        accept={accept}
        onChange={(url) => {
          if (url && !allowUrl) return;
          const fileName = url.split('/').pop()?.split('?')[0] || '';
          onChange?.(url, { url, fileName });
        }}
      />
      <button
        type="button"
        onClick={() => setLibraryOpen(true)}
        className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
      >
        <ImageIcon className="w-3.5 h-3.5" /> Pick from {libraryLabel}
      </button>
      <MediaLibraryModal
        open={libraryOpen}
        kindFilter={kind}
        onSelectMedia={(url, alt, _kind, meta) => {
          onChange?.(url, {
            url,
            alt,
            fileName: meta?.fileName,
            createdAt: meta?.createdAt,
            kind: _kind,
          });
        }}
        onClose={() => setLibraryOpen(false)}
      />
    </div>
  );
};
