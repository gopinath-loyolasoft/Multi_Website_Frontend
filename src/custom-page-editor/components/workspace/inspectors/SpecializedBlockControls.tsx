import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Trash2, AlertTriangle, Pencil, Unlink, Copy, RotateCw, MoreVertical } from 'lucide-react';
import {
  CustomPagePattern,
  CustomPageStyles,
  CustomPageTemplate,
  CustomSiteIdentity,
  CustomTemplateType,
  EditorBlock,
} from '../../../types/customPageEditor.types';
import { FileUploadInput } from '../../../../UI_Componentes/ui/Form/FileUploadInput';
import { CustomIconPicker } from '../../common/CustomIconPicker';
import { CustomUrlPicker } from '../../common/CustomUrlPicker';
import { MediaPickerField } from '../../common/MediaPickerField';
import { ImageEditorModal } from '../../common/ImageEditorModal';
import { MediaLibraryModal } from '../MediaLibraryModal';
import { createBlockId } from '../../../utils/blockTree';
import { findCatalogEntry } from '../../../constants/blockCatalog';
import { resolveSafeEmbedUrl } from '../../../utils/embedUrlHelper';
import { useEditorPreview } from '../EditorPreviewContext';
import {
  ASPECT_RATIO_OPTIONS,
  buildTrackFromMedia,
  collectPageImageUrls,
  formatDuration,
  getFocalPoint,
  getMediaKindFromUrl,
  isPdfUrl,
  OBJECT_FIT_OPTIONS,
  PickedMedia,
  PRELOAD_OPTIONS,
  RESOLUTION_OPTIONS,
  VIDEO_TRACK_KINDS,
} from '../../../utils/mediaHelpers';
import { UnitLengthInput } from './UnitLengthInput';

interface SpecializedBlockControlsProps {
  block: EditorBlock;
  inspectorSection?: 'all' | 'content' | 'settings';
  onUpdateBlock: (id: string, partial: Partial<EditorBlock>) => void;
  onUpdateContent: (id: string, partial: Record<string, any>) => void;
  globalStyles?: CustomPageStyles | null;
  onUpdateSiteIdentity?: (patch: Partial<CustomSiteIdentity>) => Promise<void> | void;
  customFieldKeys?: string[];
  templates?: CustomPageTemplate[];
  patterns?: CustomPagePattern[];
  onOpenTemplateEditor?: (templateId: string) => void;
  onCreateAndSelectTemplatePart?: (
    blockId: string,
    payload: { name: string; templateType: CustomTemplateType }
  ) => Promise<void>;
  onDetachPattern?: (blockId: string) => void;
  onEditPattern?: (patternId: string) => void;
}

export const SpecializedBlockControls: React.FC<SpecializedBlockControlsProps> = ({
  block,
  inspectorSection = 'all',
  onUpdateBlock,
  onUpdateContent,
  globalStyles,
  onUpdateSiteIdentity,
  customFieldKeys = [],
  templates = [],
  patterns = [],
  onOpenTemplateEditor,
  onCreateAndSelectTemplatePart,
  onDetachPattern,
  onEditPattern,
}) => {
  const [newPartName, setNewPartName] = useState('');
  const [creatingPart, setCreatingPart] = useState(false);
  const [imageEditorOpen, setImageEditorOpen] = useState(false);
  const [imageMediaMenuOpen, setImageMediaMenuOpen] = useState(false);
  const [imageMediaModalOpen, setImageMediaModalOpen] = useState(false);
  const { documentBlocks } = useEditorPreview();
  const c = block.content || {};

  useEffect(() => {
    const onOpen = (evt: Event) => {
      const detail = (evt as CustomEvent).detail || {};
      if ((block.type === 'IMAGE' || block.type === 'COVER') && detail.blockId === block.id) {
        setImageEditorOpen(true);
      }
    };
    window.addEventListener('cpe-open-image-editor', onOpen as EventListener);
    return () => window.removeEventListener('cpe-open-image-editor', onOpen as EventListener);
  }, [block.type, block.id]);

  const makeGalleryImageBlocks = (picked: PickedMedia[]) => {
    const base = findCatalogEntry('IMAGE')?.createDefault();
    return picked.map((item) => ({
      ...(base || {}),
      id: createBlockId(),
      type: 'IMAGE' as const,
      content: {
        ...(base?.content || {}),
        url: item.url,
        alt: item.alt || '',
        caption: '',
        captionHtml: '',
        showCaption: false,
        createdAt: item.createdAt || new Date().toISOString(),
      },
      styles: base?.styles || {},
    })) as EditorBlock[];
  };

  switch (block.type) {
    case 'HEADING':
      return (
        <div className="space-y-1">
          <label className="font-medium text-slate-600">Heading Level</label>
          <div className="grid grid-cols-6 gap-1">
            {[1, 2, 3, 4, 5, 6].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onUpdateContent(block.id, { level: lvl })}
                className={`py-1 rounded border text-[11px] font-bold ${
                  Number(c.level || 2) === lvl
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                H{lvl}
              </button>
            ))}
          </div>
        </div>
      );

    case 'LIST': {
      const ordered = Boolean(c.ordered);
      const orderedStyles = [
        { id: 'decimal', label: 'Decimal (1, 2, 3)' },
        { id: 'lower-alpha', label: 'Lower letter (a, b, c)' },
        { id: 'upper-alpha', label: 'Upper letter (A, B, C)' },
        { id: 'lower-roman', label: 'Lower roman (i, ii, iii)' },
        { id: 'upper-roman', label: 'Upper roman (I, II, III)' },
      ];
      const unorderedStyles = [
        { id: 'disc', label: 'Default bullet' },
        { id: 'circle', label: 'Circle' },
        { id: 'square', label: 'Square' },
        { id: 'checkmark', label: 'Checkmark' },
      ];
      const styles = ordered ? orderedStyles : unorderedStyles;
      const currentStyle =
        c.listStyleType || (ordered ? 'decimal' : 'disc');
      return (
        <div className="space-y-2.5">
          <label className="flex items-center justify-between text-[11px] text-slate-700">
            <span>Ordered (numbered) list</span>
            <input
              type="checkbox"
              checked={ordered}
              onChange={(e) =>
                onUpdateContent(block.id, {
                  ordered: e.target.checked,
                  listStyleType: e.target.checked ? 'decimal' : 'disc',
                })
              }
            />
          </label>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">List style</label>
            <select
              value={styles.some((s) => s.id === currentStyle) ? currentStyle : styles[0].id}
              onChange={(e) => onUpdateContent(block.id, { listStyleType: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              {styles.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
          {ordered && (
            <div className="grid grid-cols-2 gap-2 items-end">
              <div className="space-y-1">
                <label className="font-medium text-slate-600">Start value</label>
                <input
                  type="number"
                  value={Number(c.start || 1)}
                  onChange={(e) =>
                    onUpdateContent(block.id, {
                      start: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                />
              </div>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-700 pb-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(c.reversed)}
                  onChange={(e) => onUpdateContent(block.id, { reversed: e.target.checked })}
                />
                <span>Reverse order</span>
              </label>
            </div>
          )}
          <p className="text-[10px] text-slate-500">
            Select a list item on canvas to indent, outdent, reorder, or style it.
          </p>
        </div>
      );
    }

    case 'LIST_ITEM':
      return (
        <p className="text-[10px] text-slate-500">
          Edit list item text on canvas. Use Tab / Shift+Tab or the item controls to indent or outdent.
        </p>
      );

    case 'DETAILS':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Summary title</label>
            <input
              type="text"
              value={c.summary || ''}
              onChange={(e) => onUpdateContent(block.id, { summary: e.target.value })}
              placeholder="Write summary..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
            />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Open by default</span>
            <input
              type="checkbox"
              checked={Boolean(c.openByDefault)}
              onChange={(e) => onUpdateContent(block.id, { openByDefault: e.target.checked })}
            />
          </label>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Name attribute</label>
            <input
              type="text"
              placeholder="e.g. faq"
              value={c.name || ''}
              onChange={(e) => onUpdateContent(block.id, { name: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px]"
            />
            <p className="text-[10px] text-slate-500">
              Details blocks with the same name close each other when one opens.
            </p>
          </div>
        </div>
      );

    case 'MATH':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Input format</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'latex', label: 'LaTeX' },
                { id: 'mathml', label: 'MathML' },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { format: fmt.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                    (c.format || 'latex') === fmt.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Expression</label>
            <textarea
              rows={3}
              value={c.expression || ''}
              onChange={(e) => onUpdateContent(block.id, { expression: e.target.value })}
              placeholder={c.format === 'mathml' ? '<math>...</math>' : 'E = mc^2'}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px]"
            />
          </div>
        </div>
      );

    case 'BUTTON':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Button Text</label>
            <input
              type="text"
              value={c.text || ''}
              onChange={(e) => onUpdateContent(block.id, { text: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
            />
          </div>
          <CustomUrlPicker
            label="Link Target"
            value={c.url || ''}
            onChange={(url) => onUpdateContent(block.id, { url })}
          />
          <div className="grid grid-cols-2 gap-2 items-center">
            <select
              value={c.variant || 'fill'}
              onChange={(e) => onUpdateContent(block.id, { variant: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
            >
              <option value="fill">Filled</option>
              <option value="outline">Outline</option>
            </select>
            <label className="flex items-center gap-1.5 text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(c.openInNewTab)}
                onChange={(e) => onUpdateContent(block.id, { openInNewTab: e.target.checked })}
              />
              <span>New Tab</span>
            </label>
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Link relation (rel)</label>
            <input
              type="text"
              placeholder="e.g. nofollow noopener noreferrer"
              value={c.linkRel || ''}
              onChange={(e) => onUpdateContent(block.id, { linkRel: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px]"
            />
          </div>
        </div>
      );

    case 'COLUMNS': {
      const currentCols = block.children || [];
      const applyColumnPreset = (widths: number[]) => {
        const nextChildren: EditorBlock[] = widths.map((w, i) => {
          const existingCol = currentCols[i];
          if (existingCol) {
            return {
              ...existingCol,
              layout: existingCol.layout || { type: 'flow' },
              content: { ...existingCol.content, widthPercent: w, width: undefined },
            };
          }
          return {
            id: createBlockId(),
            type: 'COLUMN',
            content: { widthPercent: w },
            styles: {},
            layout: { type: 'flow' },
            children: [
              {
                id: createBlockId(),
                type: 'PARAGRAPH',
                content: { text: `Column ${i + 1} content...` },
                styles: {},
              },
            ],
          };
        });
        onUpdateBlock(block.id, {
          content: { ...c, columnCount: widths.length, columnWidths: widths },
          children: nextChildren,
        });
      };

      const presets: { label: string; widths: number[] }[] = [
        { label: '50 / 50', widths: [50, 50] },
        { label: '33 / 67', widths: [33, 67] },
        { label: '67 / 33', widths: [67, 33] },
        { label: '33 / 33 / 33', widths: [33, 33, 34] },
        { label: '25 / 50 / 25', widths: [25, 50, 25] },
        { label: '4 Equal', widths: [25, 25, 25, 25] },
      ];

      return (
        <div className="space-y-2">
          <label className="font-medium text-slate-600">Column Split Presets</label>
          <div className="grid grid-cols-2 gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => applyColumnPreset(p.widths)}
                className="px-2 py-1.5 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50 text-[11px] font-semibold text-slate-700"
              >
                {p.label}
              </button>
            ))}
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Stack on mobile</span>
            <input
              type="checkbox"
              checked={c.stackOnMobile !== false}
              onChange={(e) => onUpdateContent(block.id, { stackOnMobile: e.target.checked })}
            />
          </label>
        </div>
      );
    }

    case 'COLUMN':
      return (
        <div className="space-y-2">
          <UnitLengthInput
            label="Column width"
            value={c.width}
            placeholder="e.g. 50% or 240px"
            onChange={(val) => onUpdateContent(block.id, { width: val })}
          />
          <p className="text-[10px] text-slate-500">Leave empty to use equal column widths.</p>
        </div>
      );

    case 'ACCORDION': {
      const level = Number(c.headingLevel || 3);
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Accordion heading level</label>
            <div className="grid grid-cols-6 gap-1">
              {[1, 2, 3, 4, 5, 6].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { headingLevel: lvl })}
                  className={`py-1 rounded border text-[11px] font-bold ${
                    level === lvl
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  H{lvl}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Auto-close other items when one opens</span>
            <input
              type="checkbox"
              checked={c.autoClose !== false}
              onChange={(e) => onUpdateContent(block.id, { autoClose: e.target.checked })}
            />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show expand/collapse icon</span>
            <input
              type="checkbox"
              checked={c.showIcon !== false}
              onChange={(e) => onUpdateContent(block.id, { showIcon: e.target.checked })}
            />
          </label>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Icon position</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'left', label: 'Left' },
                { id: 'right', label: 'Right' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { iconPosition: opt.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                    (c.iconPosition || 'right') === opt.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'ACCORDION_ITEM':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Item heading</label>
            <input
              type="text"
              value={c.title || ''}
              onChange={(e) => onUpdateContent(block.id, { title: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
            />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Initially open</span>
            <input
              type="checkbox"
              checked={Boolean(c.initiallyOpen)}
              onChange={(e) => onUpdateContent(block.id, { initiallyOpen: e.target.checked })}
            />
          </label>
          <p className="text-[10px] text-slate-500">
            Add inner blocks to the panel with the + button on the item block.
          </p>
        </div>
      );

    case 'SEPARATOR': {
      const variant = c.styleVariant || 'default';
      const align = c.align || 'left';
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Divider style</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'default', label: 'Default' },
                { id: 'wide', label: 'Wide Line' },
                { id: 'dots', label: 'Dots' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { styleVariant: st.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                    variant === st.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Alignment</label>
            <div className="grid grid-cols-3 gap-1.5">
              {['left', 'center', 'right'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { align: opt })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold capitalize ${
                    align === opt
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'MORE':
      return (
        <div className="space-y-2.5">
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Hide the excerpt on a full content page</span>
            <input
              type="checkbox"
              checked={Boolean(c.hideTeaser)}
              onChange={(e) => onUpdateContent(block.id, { hideTeaser: e.target.checked })}
            />
          </label>
          <p className="text-[10px] text-slate-500">
            More block works once per page. Content before it can act as a teaser on listing pages.
          </p>
        </div>
      );

    case 'PAGE_BREAK':
      return (
        <p className="text-[10px] text-slate-500">
          Page Break has no extra settings. The public page splits into numbered pages at each break.
        </p>
      );

    case 'IMAGE': {
      const focal = getFocalPoint(c.focalPoint);
      const linkType = c.linkType || 'none';
      const showContentFields = inspectorSection === 'all' || inspectorSection === 'content';
      const showSettingsFields = inspectorSection === 'all' || inspectorSection === 'settings';
      const rawUrl = String(c.url || '').trim();
      const imageFilename = rawUrl
        ? (() => {
            try {
              return decodeURIComponent(rawUrl.split('/').pop()?.split('?')[0] || 'image');
            } catch {
              return rawUrl.split('/').pop()?.split('?')[0] || 'image';
            }
          })()
        : '';

      return (
        <div className="space-y-3">
          {showContentFields && (
            <div className="space-y-3">
              {/* WordPress 7.2 Media Card (filename + ⋮ actions) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#1e1e1e]">Media</span>
                  {rawUrl && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setImageMediaMenuOpen((v) => !v)}
                        title="Media options"
                        className="w-6 h-6 rounded hover:bg-[#f0f0f0] flex items-center justify-center text-[#1e1e1e]"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                      {imageMediaMenuOpen && (
                        <div className="absolute right-0 top-full mt-1 w-44 rounded bg-white border border-[#e0e0e0] shadow-lg py-1 text-xs z-50">
                          <button
                            type="button"
                            onClick={() => {
                              setImageMediaMenuOpen(false);
                              setImageMediaModalOpen(true);
                            }}
                            className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0] text-[#1e1e1e]"
                          >
                            Replace image
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setImageMediaMenuOpen(false);
                              setImageEditorOpen(true);
                            }}
                            className="w-full px-3 py-1.5 text-left hover:bg-[#f0f0f0] text-[#1e1e1e]"
                          >
                            Edit / Crop image
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setImageMediaMenuOpen(false);
                              onUpdateContent(block.id, { url: '', width: undefined, height: undefined });
                            }}
                            className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 border-t border-[#e0e0e0] mt-1 pt-1.5"
                          >
                            Reset
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {rawUrl ? (
                  <div className="flex items-center gap-2.5 p-2 rounded border border-[#e0e0e0] bg-white">
                    <img
                      src={rawUrl}
                      alt=""
                      className="w-8 h-8 rounded object-cover border border-black/10 shrink-0"
                    />
                    <span className="text-xs font-medium text-[#1e1e1e] truncate flex-1" title={imageFilename}>
                      {imageFilename}
                    </span>
                    <button
                      type="button"
                      onClick={() => setImageMediaModalOpen(true)}
                      className="text-[11px] font-medium text-[#3858e9] hover:underline shrink-0"
                    >
                      Replace
                    </button>
                  </div>
                ) : (
                  <MediaPickerField
                    label=""
                    value=""
                    accept="image/*"
                    kind="image"
                    onChange={(url, meta) =>
                      onUpdateContent(block.id, {
                        url,
                        alt: c.alt || meta?.alt || '',
                      })
                    }
                  />
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#e0e0e0]">
                <label className="block text-[11px] font-medium uppercase tracking-wider text-[#1e1e1e]">
                  Alternative text
                </label>
                <textarea
                  rows={3}
                  disabled={Boolean(c.decorative)}
                  value={c.alt || ''}
                  placeholder="Describe the purpose of the image."
                  onChange={(e) => onUpdateContent(block.id, { alt: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#949494] text-xs disabled:bg-[#f0f0f0] disabled:text-[#757575]"
                />
                <p className="text-[11px] text-[#757575] leading-relaxed">
                  Leave empty if the image is purely decorative.
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#1e1e1e] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(c.decorative)}
                  onChange={(e) => onUpdateContent(block.id, { decorative: e.target.checked })}
                  className="rounded border-[#949494]"
                />
                <span>Mark as decorative</span>
              </label>

              <div className="pt-2 border-t border-[#e0e0e0] space-y-1.5">
                <label className="flex items-center justify-between text-xs text-[#1e1e1e] cursor-pointer">
                  <span>Show caption</span>
                  <input
                    type="checkbox"
                    checked={Boolean(c.showCaption || c.caption || c.captionHtml)}
                    onChange={(e) => onUpdateContent(block.id, { showCaption: e.target.checked })}
                  />
                </label>
                {Boolean(c.showCaption || c.caption || c.captionHtml) && (
                  <input
                    type="text"
                    placeholder="Image caption..."
                    value={c.caption || ''}
                    onChange={(e) => onUpdateContent(block.id, { caption: e.target.value, captionHtml: '' })}
                    className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#949494] text-xs"
                  />
                )}
              </div>
            </div>
          )}

          {showSettingsFields && (
            <div className="space-y-3">
              {/* Dimensions: Width, Height, Aspect ratio, Scale, Resolution */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#1e1e1e]">Dimensions</span>
                  {(c.width || c.height || (c.aspectRatio && c.aspectRatio !== 'auto')) && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateContent(block.id, {
                          width: undefined,
                          height: undefined,
                          aspectRatio: 'auto',
                          objectFit: 'cover',
                        })
                      }
                      className="text-[11px] text-[#3858e9] hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <UnitLengthInput
                    label="Width"
                    value={c.width}
                    placeholder="Auto"
                    onChange={(val) => onUpdateContent(block.id, { width: val })}
                  />
                  <UnitLengthInput
                    label="Height"
                    value={c.height}
                    placeholder="Auto"
                    onChange={(val) => onUpdateContent(block.id, { height: val })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#757575]">Aspect ratio</label>
                    <select
                      value={c.aspectRatio || 'auto'}
                      onChange={(e) => onUpdateContent(block.id, { aspectRatio: e.target.value })}
                      className="w-full px-2 py-1.5 rounded-[2px] border border-[#949494] bg-white text-[11px]"
                    >
                      {ASPECT_RATIO_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#757575]">Scale</label>
                    <select
                      value={c.objectFit || 'cover'}
                      onChange={(e) => onUpdateContent(block.id, { objectFit: e.target.value })}
                      className="w-full px-2 py-1.5 rounded-[2px] border border-[#949494] bg-white text-[11px]"
                    >
                      {OBJECT_FIT_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-[#757575]">Resolution</label>
                  <select
                    value={c.resolution || 'full'}
                    onChange={(e) => onUpdateContent(block.id, { resolution: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#949494] bg-white text-xs"
                  >
                    {RESOLUTION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#757575]">Focal X (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={focal.x}
                      onChange={(e) =>
                        onUpdateContent(block.id, {
                          focalPoint: { ...focal, x: Number(e.target.value) },
                        })
                      }
                      className="w-full px-2 py-1.5 rounded-[2px] border border-[#949494] text-[11px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#757575]">Focal Y (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={focal.y}
                      onChange={(e) =>
                        onUpdateContent(block.id, {
                          focalPoint: { ...focal, y: Number(e.target.value) },
                        })
                      }
                      className="w-full px-2 py-1.5 rounded-[2px] border border-[#949494] text-[11px]"
                    />
                  </div>
                </div>
              </div>

              {/* Standalone Expand on click (Lightbox) Toggle */}
              <div className="pt-2 border-t border-[#e0e0e0] space-y-2">
                <label className="flex items-start justify-between gap-2 text-xs text-[#1e1e1e] cursor-pointer">
                  <div>
                    <div className="font-medium">Expand on click</div>
                    <div className="text-[11px] text-[#757575]">
                      Scale image to fullscreen lightbox when clicked.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={linkType === 'lightbox'}
                    onChange={(e) =>
                      onUpdateContent(block.id, {
                        linkType: e.target.checked ? 'lightbox' : 'none',
                      })
                    }
                    className="mt-0.5 shrink-0"
                  />
                </label>
              </div>

              {/* Link Destination & Title Attribute */}
              {linkType !== 'lightbox' && (
                <div className="pt-2 border-t border-[#e0e0e0] space-y-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[#757575]">Link</label>
                    <select
                      value={linkType}
                      onChange={(e) => onUpdateContent(block.id, { linkType: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#949494] bg-white text-xs"
                    >
                      <option value="none">None</option>
                      <option value="custom">Custom URL</option>
                      <option value="media">Media file</option>
                      <option value="attachment">Attachment page</option>
                    </select>
                  </div>
                  {linkType === 'custom' && (
                    <input
                      type="text"
                      placeholder="https://... or /page"
                      value={c.linkUrl || ''}
                      onChange={(e) => onUpdateContent(block.id, { linkUrl: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#949494] text-xs"
                    />
                  )}
                  {['custom', 'media', 'attachment'].includes(linkType) && (
                    <label className="flex items-center justify-between text-xs text-[#1e1e1e]">
                      <span>Open in new tab</span>
                      <input
                        type="checkbox"
                        checked={Boolean(c.openInNewTab)}
                        onChange={(e) => onUpdateContent(block.id, { openInNewTab: e.target.checked })}
                      />
                    </label>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-[#e0e0e0] space-y-1">
                <label className="text-[11px] font-medium text-[#757575]">Title attribute</label>
                <input
                  type="text"
                  placeholder="Optional title tooltip on hover"
                  value={c.titleAttr || ''}
                  onChange={(e) => onUpdateContent(block.id, { titleAttr: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#949494] text-xs"
                />
              </div>

              <button
                type="button"
                disabled={!rawUrl || block.isLocked}
                onClick={() => setImageEditorOpen(true)}
                className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#e0e0e0] bg-[#f9f9f9] hover:bg-[#f0f0f0] text-xs font-medium text-[#1e1e1e] disabled:opacity-50"
              >
                Edit Image (Crop, Rotate, Flip)
              </button>
            </div>
          )}

          <ImageEditorModal
            open={imageEditorOpen}
            imageUrl={c.url || ''}
            content={c}
            onClose={() => setImageEditorOpen(false)}
            onSave={(patch) => onUpdateContent(block.id, patch)}
          />
          <MediaLibraryModal
            open={imageMediaModalOpen}
            kindFilter="image"
            onClose={() => setImageMediaModalOpen(false)}
            onSelectMedia={(url, alt, _kind, meta) => {
              onUpdateContent(block.id, {
                url,
                alt: c.alt || alt || meta?.fileName || '',
              });
              setImageMediaModalOpen(false);
            }}
          />
        </div>
      );
    }

    case 'COVER': {
      const bgType = c.backgroundType || (c.backgroundVideo ? 'video' : 'image');
      const focal = getFocalPoint(c.focalPoint);
      const positions = [
        'top-left', 'top-center', 'top-right',
        'center-left', 'center-center', 'center-right',
        'bottom-left', 'bottom-center', 'bottom-right',
      ];
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'image', label: 'Image' },
              { id: 'video', label: 'Video' },
              { id: 'color', label: 'Color' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateContent(block.id, { backgroundType: opt.id })}
                className={`py-1.5 rounded-lg border text-[11px] font-semibold ${
                  bgType === opt.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {bgType === 'image' && (
            <>
              <MediaPickerField
                label="Cover Background Image"
                value={c.backgroundImage || ''}
                accept="image/*"
                kind="image"
                onChange={(url, meta) =>
                  onUpdateContent(block.id, {
                    backgroundImage: url,
                    alt: c.alt || meta?.alt || '',
                  })
                }
              />
              <label className="flex items-center justify-between text-[11px] text-slate-700">
                <span>Use featured image</span>
                <input
                  type="checkbox"
                  checked={Boolean(c.useFeaturedImage)}
                  onChange={(e) => onUpdateContent(block.id, { useFeaturedImage: e.target.checked })}
                />
              </label>
              <button
                type="button"
                disabled={!c.backgroundImage || block.isLocked}
                onClick={() => setImageEditorOpen(true)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 disabled:opacity-50"
              >
                Edit Image (Crop, Rotate, Flip, Details)
              </button>
              <label className="flex items-center justify-between text-[11px] text-slate-700">
                <span>Fixed background (parallax)</span>
                <input
                  type="checkbox"
                  checked={Boolean(c.fixedBackground)}
                  onChange={(e) => onUpdateContent(block.id, { fixedBackground: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between text-[11px] text-slate-700">
                <span>Repeated background</span>
                <input
                  type="checkbox"
                  checked={Boolean(c.repeatedBackground)}
                  onChange={(e) => onUpdateContent(block.id, { repeatedBackground: e.target.checked })}
                />
              </label>
              {!c.fixedBackground && (
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Focal X (%)</label>
                    <input
                      type="number" min={0} max={100} value={focal.x}
                      onChange={(e) => onUpdateContent(block.id, { focalPoint: { ...focal, x: Number(e.target.value) } })}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Focal Y (%)</label>
                    <input
                      type="number" min={0} max={100} value={focal.y}
                      onChange={(e) => onUpdateContent(block.id, { focalPoint: { ...focal, y: Number(e.target.value) } })}
                      className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                    />
                  </div>
                </div>
              )}
              <input
                type="text"
                placeholder="Alternative text"
                value={c.alt || ''}
                onChange={(e) => onUpdateContent(block.id, { alt: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Resolution</label>
                <select
                  value={c.resolution || 'full'}
                  onChange={(e) => onUpdateContent(block.id, { resolution: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                >
                  {RESOLUTION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {bgType === 'video' && (
            <>
              <MediaPickerField
                label="Cover Background Video"
                value={c.backgroundVideo || ''}
                accept="video/*"
                kind="video"
                onChange={(url) => onUpdateContent(block.id, { backgroundVideo: url })}
              />
              <MediaPickerField
                label="Set Poster Image"
                value={c.videoPoster || ''}
                accept="image/*"
                kind="image"
                onChange={(url) => onUpdateContent(block.id, { videoPoster: url })}
              />
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { key: 'videoAutoplay', label: 'Autoplay' },
                  { key: 'videoLoop', label: 'Loop' },
                  { key: 'videoMuted', label: 'Muted' },
                ].map((opt) => (
                  <label key={opt.key} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                    <input
                      type="checkbox"
                      checked={c[opt.key] !== false}
                      onChange={(e) => onUpdateContent(block.id, { [opt.key]: e.target.checked })}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
              <p className="text-[10px] text-slate-500">
                Background video pauses when the visitor enables Reduce Motion.
              </p>
            </>
          )}

          {bgType === 'color' && (
            <p className="text-[11px] text-slate-500">
              Set the background color or gradient from the Colors section in the Styles tab.
            </p>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-600">Overlay Color</span>
            <input
              type="color"
              value={c.overlayColor || '#0f172a'}
              onChange={(e) => onUpdateContent(block.id, { overlayColor: e.target.value })}
              className="w-8 h-7 rounded border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">
              Overlay Opacity ({c.overlayOpacity ?? 55}%)
            </label>
            <input
              type="range"
              min={0}
              max={95}
              value={c.overlayOpacity ?? 55}
              onChange={(e) => onUpdateContent(block.id, { overlayOpacity: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Content position</label>
            <div className="grid grid-cols-3 gap-1 w-28">
              {positions.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  title={pos}
                  aria-label={pos}
                  onClick={() => onUpdateContent(block.id, { contentPosition: pos })}
                  className={`h-7 rounded border text-[9px] ${
                    (c.contentPosition || 'center-center') === pos
                      ? 'bg-blue-600 border-blue-600'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                />
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between text-[11px] text-slate-700">
            <span>Toggle full height (100vh)</span>
            <input
              type="checkbox"
              checked={Boolean(c.fullHeight)}
              onChange={(e) => onUpdateContent(block.id, { fullHeight: e.target.checked })}
            />
          </label>
          <ImageEditorModal
            open={imageEditorOpen}
            imageUrl={c.backgroundImage || ''}
            content={{
              ...c,
              alt: c.alt,
              caption: '',
            }}
            onClose={() => setImageEditorOpen(false)}
            onSave={(patch) => {
              const { url, caption: _caption, ...rest } = patch;
              onUpdateContent(block.id, {
                ...rest,
                ...(url ? { backgroundImage: url } : {}),
              });
            }}
          />
        </div>
      );
    }

    case 'GALLERY': {
      const realImages = (block.children || []).filter((ch) => ch.type === 'IMAGE');
      const nonImages = (block.children || []).filter((ch) => ch.type !== 'IMAGE');
      const setImages = (nextImages: EditorBlock[]) => {
        onUpdateBlock(block.id, { children: [...nextImages, ...nonImages] });
      };
      const variation = c.variation === 'grid' ? 'grid' : 'default';
      const dynamic = Boolean(c.dynamicSource);
      const detachDynamic = () => {
        const urls = collectPageImageUrls(documentBlocks || []);
        const created = makeGalleryImageBlocks(urls.map((url) => ({ url, alt: '' })));
        onUpdateBlock(block.id, {
          children: [...realImages, ...created, ...nonImages],
          content: { ...c, dynamicSource: false },
        });
      };
      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Layout variation</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'default', label: 'Default layout' },
                { id: 'grid', label: 'Gallery Grid' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { variation: opt.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-semibold ${
                    variation === opt.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-[11px] text-slate-700">
            <span>Dynamic source (use page images)</span>
            <input
              type="checkbox"
              checked={dynamic}
              onChange={(e) => onUpdateContent(block.id, { dynamicSource: e.target.checked })}
            />
          </label>
          {dynamic && (
            <button
              type="button"
              onClick={detachDynamic}
              className="w-full px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 text-[11px] font-semibold hover:bg-blue-100"
            >
              Detach Gallery
            </button>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">
              Columns ({c.columns || 3}, max 8)
            </label>
            <input
              type="range"
              min={1}
              max={8}
              value={Math.min(8, Math.max(1, Number(c.columns || 3)))}
              onChange={(e) => onUpdateContent(block.id, { columns: Number(e.target.value) })}
              className="w-full"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Gap</label>
            <input
              type="text"
              value={c.gap || '16px'}
              onChange={(e) => onUpdateContent(block.id, { gap: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>

          {variation === 'grid' && (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Max. columns</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={Number(c.gridMaxColumns || 4)}
                  onChange={(e) => onUpdateContent(block.id, { gridMaxColumns: Number(e.target.value) })}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Min. column width</label>
                <input
                  type="text"
                  value={c.gridMinColumnWidth || '180px'}
                  onChange={(e) => onUpdateContent(block.id, { gridMinColumnWidth: e.target.value })}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Order by</label>
            <select
              value={c.orderBy || 'custom'}
              onChange={(e) => onUpdateContent(block.id, { orderBy: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option value="custom">Custom (manual order)</option>
              <option value="newest">Newest to oldest</option>
              <option value="oldest">Oldest to newest</option>
              <option value="title-asc">A to Z</option>
              <option value="title-desc">Z to A</option>
              <option value="random">Random</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Resolution</label>
            <select
              value={c.resolution || 'full'}
              onChange={(e) => onUpdateContent(block.id, { resolution: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              {RESOLUTION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center justify-between text-[11px] text-slate-700">
            <span>Open images in a new tab</span>
            <input
              type="checkbox"
              checked={Boolean(c.openInNewTab)}
              onChange={(e) => onUpdateContent(block.id, { openInNewTab: e.target.checked })}
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600">Aspect ratio</label>
              <select
                value={c.aspectRatio || 'auto'}
                onChange={(e) => onUpdateContent(block.id, { aspectRatio: e.target.value })}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
              >
                {ASPECT_RATIO_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-700 pt-4">
              <input
                type="checkbox"
                checked={c.cropImages !== false}
                onChange={(e) => onUpdateContent(block.id, { cropImages: e.target.checked })}
              />
              Crop images to fit
            </label>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Link images to</label>
            <select
              value={c.linkType || 'none'}
              onChange={(e) => onUpdateContent(block.id, { linkType: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option value="none">None</option>
              <option value="attachment">Attachment pages</option>
              <option value="media">Media files</option>
              <option value="lightbox">Enlarge on click (lightbox)</option>
            </select>
          </div>
          {c.linkType === 'lightbox' && (
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600">Lightbox navigation buttons</label>
              <select
                value={c.lightboxNavType || 'both'}
                onChange={(e) => onUpdateContent(block.id, { lightboxNavType: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
              >
                <option value="both">Icon and text</option>
                <option value="icon">Icon only</option>
                <option value="text">Text only</option>
              </select>
            </div>
          )}

          {!dynamic && (
            <MediaPickerField
              label="Add Images to Gallery"
              accept="image/*"
              kind="image"
              multiple
              onMultipleChange={(picked) => {
                if (picked.length === 0) return;
                setImages([...realImages, ...makeGalleryImageBlocks(picked)]);
              }}
            />
          )}
          <p className="text-[10px] text-slate-500">
            Select an image on the canvas to edit its caption, alt text, link, aspect ratio, styles, or grid span.
          </p>
        </div>
      );
    }

    case 'MEDIA_TEXT': {
      const mediaType =
        c.mediaType === 'video' ||
        (c.mediaType !== 'image' && getMediaKindFromUrl(c.mediaUrl) === 'video')
          ? 'video'
          : 'image';
      const isVideo = mediaType === 'video';
      const focal = getFocalPoint(c.focalPoint);
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {(['image', 'video'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => onUpdateContent(block.id, { mediaType: kind })}
                className={`py-1.5 rounded-lg border text-[11px] font-semibold capitalize ${
                  mediaType === kind
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>
          <MediaPickerField
            label={isVideo ? 'Media Video' : 'Media Image'}
            value={c.mediaUrl || ''}
            accept={isVideo ? 'video/*' : 'image/*'}
            kind={isVideo ? 'video' : 'image'}
            onChange={(url, meta) =>
              onUpdateContent(block.id, {
                mediaUrl: url,
                mediaType: mediaType,
                mediaAlt: c.mediaAlt || meta?.alt || '',
              })
            }
          />
          {isVideo && (
            <MediaPickerField
              label="Video Poster Image"
              value={c.mediaPoster || ''}
              accept="image/*"
              kind="image"
              onChange={(url) => onUpdateContent(block.id, { mediaPoster: url })}
            />
          )}
          <div className="grid grid-cols-2 gap-1.5">
            {(['left', 'right'] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => onUpdateContent(block.id, { mediaPosition: pos })}
                className={`py-1.5 rounded-lg border text-[11px] font-semibold capitalize ${
                  (c.mediaPosition || 'left') === pos
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                Media {pos}
              </button>
            ))}
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Vertical alignment</label>
            <select
              value={c.verticalAlign || 'center'}
              onChange={(e) => onUpdateContent(block.id, { verticalAlign: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option value="top">Top</option>
              <option value="center">Middle</option>
              <option value="bottom">Bottom</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">
              Media Width ({Math.min(85, Math.max(15, Number(c.mediaWidth || 48)))}%)
            </label>
            <input
              type="range"
              min={15}
              max={85}
              value={Math.min(85, Math.max(15, Number(c.mediaWidth || 48)))}
              onChange={(e) => onUpdateContent(block.id, { mediaWidth: Number(e.target.value) })}
              className="w-full"
            />
          </div>
          <label className="flex items-center justify-between text-[11px] text-slate-700">
            <span>Stack on mobile</span>
            <input
              type="checkbox"
              checked={c.stackOnMobile !== false}
              onChange={(e) => onUpdateContent(block.id, { stackOnMobile: e.target.checked })}
            />
          </label>
          {!isVideo && (
            <label className="flex items-center justify-between text-[11px] text-slate-700">
              <span>Crop image to fill</span>
              <input
                type="checkbox"
                checked={Boolean(c.cropToFill)}
                onChange={(e) => onUpdateContent(block.id, { cropToFill: e.target.checked })}
              />
            </label>
          )}
          {!isVideo && c.cropToFill && (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Focal X (%)</label>
                <input
                  type="number" min={0} max={100} value={focal.x}
                  onChange={(e) => onUpdateContent(block.id, { focalPoint: { ...focal, x: Number(e.target.value) } })}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-600">Focal Y (%)</label>
                <input
                  type="number" min={0} max={100} value={focal.y}
                  onChange={(e) => onUpdateContent(block.id, { focalPoint: { ...focal, y: Number(e.target.value) } })}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
                />
              </div>
            </div>
          )}
          <input
            type="text"
            placeholder="Alternative text"
            value={c.mediaAlt || ''}
            onChange={(e) => onUpdateContent(block.id, { mediaAlt: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
          />
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Resolution</label>
            <select
              value={c.mediaResolution || 'full'}
              onChange={(e) => onUpdateContent(block.id, { mediaResolution: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              {RESOLUTION_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Link media to</label>
            <select
              value={c.mediaLinkType || 'none'}
              onChange={(e) => onUpdateContent(block.id, { mediaLinkType: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option value="none">None</option>
              <option value="media">Media file</option>
              <option value="custom">Custom URL</option>
            </select>
          </div>
          {c.mediaLinkType === 'custom' && (
            <input
              type="text"
              placeholder="https://... or /page"
              value={c.mediaLinkUrl || ''}
              onChange={(e) => onUpdateContent(block.id, { mediaLinkUrl: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
          )}
          {['custom', 'media'].includes(c.mediaLinkType || 'none') && (
            <label className="flex items-center justify-between text-[11px] text-slate-700">
              <span>Open link in new tab</span>
              <input
                type="checkbox"
                checked={Boolean(c.mediaOpenInNewTab)}
                onChange={(e) => onUpdateContent(block.id, { mediaOpenInNewTab: e.target.checked })}
              />
            </label>
          )}
        </div>
      );
    }

    case 'VIDEO': {
      const tracks: { id?: string; src?: string; label?: string; srcLang?: string; kind?: string }[] =
        Array.isArray(c.tracks) ? c.tracks : [];
      const updateTrack = (idx: number, patch: Record<string, any>) => {
        onUpdateContent(block.id, {
          tracks: tracks.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
        });
      };
      const addTrack = () => {
        onUpdateContent(block.id, {
          tracks: [
            ...tracks,
            {
              id: `trk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
              src: '',
              label: '',
              srcLang: '',
              kind: 'subtitles',
            },
          ],
        });
      };
      return (
        <div className="space-y-2.5">
          <MediaPickerField
            label="Video File (MP4/WebM)"
            value={c.url || ''}
            accept="video/*"
            kind="video"
            onChange={(url) => onUpdateContent(block.id, { url })}
          />
          <p className="text-[10px] text-slate-500">
            Pasting a YouTube, Vimeo, or Dailymotion URL converts this block to an Embed block.
          </p>
          <MediaPickerField
            label="Poster Image (Optional)"
            value={c.posterUrl || ''}
            accept="image/*"
            kind="image"
            onChange={(url) => onUpdateContent(block.id, { posterUrl: url })}
          />
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { key: 'autoplay', label: 'Autoplay' },
              { key: 'loop', label: 'Loop' },
              { key: 'muted', label: 'Muted' },
              { key: 'controls', label: 'Playback controls' },
              { key: 'playsInline', label: 'Play inline' },
            ].map((opt) => (
              <label key={opt.key} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                <input
                  type="checkbox"
                  checked={opt.key === 'controls' || opt.key === 'playsInline' ? c[opt.key] !== false : Boolean(c[opt.key])}
                  onChange={(e) => onUpdateContent(block.id, { [opt.key]: e.target.checked })}
                />
                {opt.label}
              </label>
            ))}
          </div>
          {c.autoplay && (
            <p className="text-[10px] text-slate-500">
              Autoplay videos start paused when the visitor enables Reduce Motion.
            </p>
          )}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Preload</label>
            <select
              value={c.preload || 'metadata'}
              onChange={(e) => onUpdateContent(block.id, { preload: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              {PRELOAD_OPTIONS.filter((opt) => opt.id !== 'default' || true).map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 border-t border-slate-100 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600">Text tracks (WebVTT)</span>
              <button
                type="button"
                onClick={addTrack}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[10px] font-semibold"
              >
                <Plus className="w-3 h-3" /> Add track
              </button>
            </div>
            {tracks.length === 0 && (
              <p className="text-[10px] text-slate-400">No text tracks yet.</p>
            )}
            {tracks.map((track, idx) => (
              <div key={track.id || idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Track {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateContent(block.id, { tracks: tracks.filter((_, i) => i !== idx) })}
                    className="text-slate-400 hover:text-red-600"
                    title="Remove track"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <FileUploadInput
                  label="WebVTT file (.vtt)"
                  value={track.src || ''}
                  accept=".vtt,.txt"
                  onChange={(url) => updateTrack(idx, { src: url })}
                />
                <input
                  type="text"
                  placeholder="Label"
                  value={track.label || ''}
                  onChange={(e) => updateTrack(idx, { label: e.target.value })}
                  className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Language (en)"
                    value={track.srcLang || ''}
                    onChange={(e) => updateTrack(idx, { srcLang: e.target.value })}
                    className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  />
                  <select
                    value={track.kind || 'subtitles'}
                    onChange={(e) => updateTrack(idx, { kind: e.target.value })}
                    className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  >
                    {VIDEO_TRACK_KINDS.map((k) => (
                      <option key={k.id} value={k.id}>{k.label}</option>
                    ))}
                  </select>
                </div>
                <p className="text-[9px] text-slate-400">
                  Language is required for Subtitles. Invalid kind falls back to Metadata.
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'AUDIO':
      return (
        <div className="space-y-2.5">
          <MediaPickerField
            label="Audio File (MP3/WAV)"
            value={c.url || ''}
            accept="audio/*"
            kind="audio"
            onChange={(url) => onUpdateContent(block.id, { url })}
          />
          <div className="grid grid-cols-2 gap-1.5">
            <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(c.autoplay)}
                onChange={(e) => onUpdateContent(block.id, { autoplay: e.target.checked })}
              />
              Autoplay
            </label>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(c.loop)}
                onChange={(e) => onUpdateContent(block.id, { loop: e.target.checked })}
              />
              Loop
            </label>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Preload</label>
            <select
              value={c.preload || 'metadata'}
              onChange={(e) => onUpdateContent(block.id, { preload: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              {PRELOAD_OPTIONS.filter((opt) => opt.id !== 'default' || true).map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
          <p className="text-[10px] text-slate-500">
            Use Add caption on the canvas or toolbar to edit a rich caption. Unsupported file types show an upload error.
          </p>
        </div>
      );

    case 'FILE': {
      const pdf = isPdfUrl(c.url);
      return (
        <div className="space-y-2.5">
          <MediaPickerField
            label="Upload PDF / Document"
            value={c.url || ''}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            kind="all"
            onChange={(url, meta) =>
              onUpdateContent(block.id, {
                url,
                fileName: meta?.fileName || c.fileName || '',
                label: c.label || meta?.fileName || 'Download File',
              })
            }
          />
          {c.url && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(c.url);
                window.dispatchEvent(new CustomEvent('cpe-toast', { detail: 'File URL copied' }));
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
            >
              <Copy className="w-3.5 h-3.5" /> Copy file URL
            </button>
          )}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Link to</label>
            <select
              value={c.linkTo || 'media'}
              onChange={(e) => onUpdateContent(block.id, { linkTo: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option value="media">Media file</option>
              <option value="attachment">Attachment page</option>
            </select>
          </div>
          <label className="flex items-center justify-between text-[11px] text-slate-700">
            <span>Open in a new tab</span>
            <input
              type="checkbox"
              checked={Boolean(c.openInNewTab)}
              onChange={(e) => onUpdateContent(block.id, { openInNewTab: e.target.checked })}
            />
          </label>
          <label className="flex items-center justify-between text-[11px] text-slate-700">
            <span>Show download button</span>
            <input
              type="checkbox"
              checked={c.showDownloadButton !== false}
              onChange={(e) => onUpdateContent(block.id, { showDownloadButton: e.target.checked })}
            />
          </label>
          {pdf && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-2">
              <div className="text-[11px] font-bold text-slate-600">PDF settings</div>
              <label className="flex items-center justify-between text-[11px] text-slate-700">
                <span>Show inline embed</span>
                <input
                  type="checkbox"
                  checked={Boolean(c.pdfEmbed)}
                  onChange={(e) => onUpdateContent(block.id, { pdfEmbed: e.target.checked })}
                />
              </label>
              {c.pdfEmbed && (
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-600">
                    Height ({Number(c.pdfHeight || 600)}px)
                  </label>
                  <input
                    type="range"
                    min={240}
                    max={1200}
                    step={20}
                    value={Number(c.pdfHeight || 600)}
                    onChange={(e) => onUpdateContent(block.id, { pdfHeight: Number(e.target.value) })}
                    className="w-full"
                  />
                  <input
                    type="number"
                    min={240}
                    max={1600}
                    value={Number(c.pdfHeight || 600)}
                    onChange={(e) => onUpdateContent(block.id, { pdfHeight: Number(e.target.value) })}
                    className="w-full px-2 py-1 rounded border border-slate-200 text-[11px]"
                  />
                </div>
              )}
            </div>
          )}
          <p className="text-[10px] text-slate-500">Click the file title on canvas to edit it with rich text.</p>
        </div>
      );
    }

    case 'ICON':
      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Icon Library</label>
            <CustomIconPicker
              value={c.iconName || 'Sparkles'}
              onChange={(iconName) => onUpdateContent(block.id, { iconName })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Accessible label</label>
            <input
              type="text"
              value={c.label || ''}
              placeholder="Leave blank for decorative icon"
              onChange={(e) => onUpdateContent(block.id, { label: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Icon Size ({c.size || 36}px)</label>
            <input
              type="range"
              min={16}
              max={160}
              value={Number(c.size || 36)}
              onChange={(e) => onUpdateContent(block.id, { size: Number(e.target.value) })}
              className="w-full"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateContent(block.id, { flipHorizontal: !c.flipHorizontal })}
              className={`py-1.5 rounded-lg border text-[11px] font-semibold ${
                c.flipHorizontal ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 text-slate-700'
              }`}
            >
              Flip horizontal
            </button>
            <button
              type="button"
              onClick={() => onUpdateContent(block.id, { flipVertical: !c.flipVertical })}
              className={`py-1.5 rounded-lg border text-[11px] font-semibold ${
                c.flipVertical ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 text-slate-700'
              }`}
            >
              Flip vertical
            </button>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">
              Rotate ({Number(c.rotate || 0)}°)
            </label>
            <input
              type="range"
              min={0}
              max={360}
              value={Number(c.rotate || 0)}
              onChange={(e) => onUpdateContent(block.id, { rotate: Number(e.target.value) })}
              className="w-full"
            />
            <button
              type="button"
              onClick={() => onUpdateContent(block.id, { rotate: (Number(c.rotate || 0) + 90) % 360 })}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold hover:bg-slate-50"
            >
              <RotateCw className="w-3 h-3" /> Rotate 90°
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateContent(block.id, { rotate: 0, flipHorizontal: false, flipVertical: false })
              }
              className="ml-1 px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold hover:bg-slate-50"
            >
              Reset orientation
            </button>
          </div>
        </div>
      );

    case 'PLAYLIST': {
      const tracks: { id: string; url: string; title?: string; artist?: string; artworkUrl?: string; duration?: number; fileName?: string }[] =
        Array.isArray(c.tracks) ? c.tracks : [];
      const setTracks = (next: typeof tracks) => onUpdateContent(block.id, { tracks: next });
      const updateTrack = (idx: number, patch: Record<string, any>) =>
        setTracks(tracks.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
      return (
        <div className="space-y-3">
          <MediaPickerField
            label="Add Audio Tracks"
            accept="audio/*"
            kind="audio"
            multiple
            onMultipleChange={(picked) => {
              if (picked.length === 0) return;
              setTracks([...tracks, ...picked.map((item) => buildTrackFromMedia(item) as any)]);
            }}
          />
          {tracks.length === 0 && (
            <p className="text-[10px] text-slate-400">Upload audio files or pick tracks from the Media Library.</p>
          )}
          {tracks.length > 0 && (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
              {tracks.map((track, idx) => (
                <div key={track.id || idx} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold uppercase text-slate-500">Track {idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        title="Move track up"
                        onClick={() => {
                          if (idx === 0) return;
                          const next = [...tracks];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setTracks(next);
                        }}
                        className="px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === tracks.length - 1}
                        title="Move track down"
                        onClick={() => {
                          if (idx === tracks.length - 1) return;
                          const next = [...tracks];
                          [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                          setTracks(next);
                        }}
                        className="px-1.5 py-0.5 rounded border border-slate-200 bg-white text-[10px] disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        title="Remove track"
                        onClick={() => setTracks(tracks.filter((_, i) => i !== idx))}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Track title"
                    value={track.title || ''}
                    onChange={(e) => updateTrack(idx, { title: e.target.value })}
                    className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  />
                  <input
                    type="text"
                    placeholder="Artist"
                    value={track.artist || ''}
                    onChange={(e) => updateTrack(idx, { artist: e.target.value })}
                    className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="number"
                      min={0}
                      placeholder="Duration (s)"
                      value={Number(track.duration || 0)}
                      onChange={(e) => updateTrack(idx, { duration: Number(e.target.value) })}
                      className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                    />
                    <span className="text-[10px] text-slate-400 self-center truncate">
                      {formatDuration(Number(track.duration || 0)) || track.fileName || 'No duration'}
                    </span>
                  </div>
                  <MediaPickerField
                    label="Artwork"
                    value={track.artworkUrl || ''}
                    accept="image/*"
                    kind="image"
                    onChange={(url) => updateTrack(idx, { artworkUrl: url })}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Play order</label>
            <select
              value={c.playOrder === 'shuffle' ? 'shuffle' : 'sequential'}
              onChange={(e) => onUpdateContent(block.id, { playOrder: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option value="sequential">Sequential (listed order)</option>
              <option value="shuffle">Shuffle</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { key: 'showImages', label: 'Show images' },
              { key: 'showArtist', label: 'Show artist' },
              { key: 'showTrackNumbers', label: 'Show track numbers' },
              { key: 'showTrackLength', label: 'Show track length' },
            ].map((opt) => (
              <label key={opt.key} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                <input
                  type="checkbox"
                  checked={c[opt.key] !== false}
                  onChange={(e) => onUpdateContent(block.id, { [opt.key]: e.target.checked })}
                />
                {opt.label}
              </label>
            ))}
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Waveform style</label>
            <select
              value={c.waveformStyle || 'bars'}
              onChange={(e) => onUpdateContent(block.id, { waveformStyle: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            >
              <option value="bars">Bars</option>
              <option value="line">Line</option>
              <option value="blocks">Blocks</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Waveform color</label>
            <input
              type="text"
              value={c.waveformColor || '#2563eb'}
              placeholder="#2563eb or linear-gradient(...)"
              onChange={(e) => onUpdateContent(block.id, { waveformColor: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Waveform background</label>
            <input
              type="text"
              value={c.waveformBg || ''}
              placeholder="#e2e8f0 or linear-gradient(...)"
              onChange={(e) => onUpdateContent(block.id, { waveformBg: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );
    }

    case 'SPACER':
      return (
        <div className="space-y-1">
          <label className="font-medium text-slate-600">Spacer Height</label>
          <input
            type="text"
            value={c.height || '48px'}
            onChange={(e) => onUpdateContent(block.id, { height: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
        </div>
      );

    case 'CUSTOM_HTML':
      return (
        <div className="space-y-1">
          <label className="font-medium text-slate-600">HTML Markup (Sanitized)</label>
          <textarea
            rows={5}
            value={c.html || ''}
            onChange={(e) => onUpdateContent(block.id, { html: e.target.value })}
            className="w-full p-2 rounded-lg border border-slate-200 font-mono text-[11px]"
          />
        </div>
      );

    case 'EMBED': {
      const check = resolveSafeEmbedUrl(c.url);
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Embed URL</label>
            <input
              type="url"
              value={c.url || ''}
              onChange={(e) => onUpdateContent(block.id, { url: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
            />
          </div>
          {c.url && (
            <div
              className={`p-2 rounded-lg text-[11px] flex items-center gap-1.5 border ${
                check.isValid
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {check.isValid ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertTriangle className="w-3.5 h-3.5 shrink-0" />}
              <span>{check.isValid ? `Valid ${check.provider} embed` : check.reason}</span>
            </div>
          )}
          {!check.isValid && c.url && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onUpdateContent(block.id, { url: (c.url || '').trim() })}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateBlock(block.id, {
                    type: 'PARAGRAPH',
                    content: { text: c.url, richText: '' },
                  })
                }
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                Convert to link
              </button>
            </div>
          )}
          <select
            value={c.aspectRatio || '16:9'}
            onChange={(e) => onUpdateContent(block.id, { aspectRatio: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
          >
            <option value="16:9">16:9 Widescreen</option>
            <option value="4:3">4:3 Classic</option>
            <option value="1:1">1:1 Square</option>
          </select>
          <input
            type="text"
            placeholder="Caption (optional)"
            value={c.caption || ''}
            onChange={(e) => onUpdateContent(block.id, { caption: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
          {c.caption && (
            <button
              type="button"
              onClick={() => onUpdateContent(block.id, { caption: '' })}
              className="text-[10px] font-semibold text-slate-400 hover:text-red-600"
            >
              Remove caption
            </button>
          )}
        </div>
      );
    }

    case 'TABLE':
      return (
        <label className="flex items-center justify-between text-slate-700">
          <span>Striped Alternate Rows</span>
          <input
            type="checkbox"
            checked={Boolean(c.striped)}
            onChange={(e) => onUpdateContent(block.id, { striped: e.target.checked })}
          />
        </label>
      );

    case 'SEARCH':
      return (
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Search placeholder..."
            value={c.placeholder || ''}
            onChange={(e) => onUpdateContent(block.id, { placeholder: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
          <input
            type="text"
            placeholder="Button text"
            value={c.buttonText || ''}
            onChange={(e) => onUpdateContent(block.id, { buttonText: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
          <select
            value={c.buttonPosition || 'outside'}
            onChange={(e) => onUpdateContent(block.id, { buttonPosition: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
          >
            <option value="outside">Button Outside</option>
            <option value="none">No Button</option>
          </select>
        </div>
      );

    case 'CALENDAR':
      return (
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Calendar Title"
            value={c.caption || ''}
            onChange={(e) => onUpdateContent(block.id, { caption: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
          <input
            type="number"
            min={1}
            max={31}
            value={c.highlightDay || 15}
            onChange={(e) => onUpdateContent(block.id, { highlightDay: Number(e.target.value) })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
        </div>
      );

    case 'NAVIGATION': {
      const items: { label: string; url: string }[] = Array.isArray(c.items) ? c.items : [];
      return (
        <div className="space-y-2.5">
          <select
            value={c.orientation || 'horizontal'}
            onChange={(e) => onUpdateContent(block.id, { orientation: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
          >
            <option value="horizontal">Horizontal Menu</option>
            <option value="vertical">Vertical Stack</option>
          </select>
          <div className="space-y-1.5">
            {items.map((it, idx) => (
              <div key={idx} className="p-2 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={it.label}
                    onChange={(e) => {
                      const next = items.map((m, i) => (i === idx ? { ...m, label: e.target.value } : m));
                      onUpdateContent(block.id, { items: next });
                    }}
                    className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={() => onUpdateContent(block.id, { items: items.filter((_, i) => i !== idx) })}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <CustomUrlPicker
                  label=""
                  value={it.url}
                  onChange={(url) => {
                    const next = items.map((m, i) => (i === idx ? { ...m, url } : m));
                    onUpdateContent(block.id, { items: next });
                  }}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onUpdateContent(block.id, { items: [...items, { label: 'New Link', url: '/' }] })}
            className="w-full py-1.5 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Menu Link
          </button>
        </div>
      );
    }

    case 'QUERY_LOOP': {
      const items: { title: string; date?: string; excerpt?: string; imageUrl?: string; linkUrl?: string }[] =
        Array.isArray(c.items) ? c.items : [];
      const sourceMode = c.sourceMode === 'pages' ? 'pages' : 'custom';
      const layoutMode = c.layoutMode === 'list' ? 'list' : 'grid';

      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Feed Source</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'custom', label: 'Custom Cards' },
                { id: 'pages', label: 'Custom Pages' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { sourceMode: opt.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                    sourceMode === opt.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Display View</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'grid', label: 'Grid' },
                { id: 'list', label: 'List' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { layoutMode: opt.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                    layoutMode === opt.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {layoutMode === 'grid' && (
            <div className="space-y-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'manual', label: 'Manual Columns' },
                  { id: 'auto', label: 'Auto Responsive' },
                ].map((gm) => (
                  <button
                    key={gm.id}
                    type="button"
                    onClick={() => onUpdateContent(block.id, { gridMode: gm.id })}
                    className={`py-1 rounded border text-[10px] font-bold ${
                      (c.gridMode || 'manual') === gm.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {gm.label}
                  </button>
                ))}
              </div>
              {c.gridMode === 'auto' ? (
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-600">Min. column width</label>
                    <input
                      type="text"
                      placeholder="e.g. 240px or 15rem"
                      value={c.minColumnWidth || '240px'}
                      onChange={(e) => onUpdateContent(block.id, { minColumnWidth: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-600">Max. columns ({c.maxColumns || c.columns || 3})</label>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      value={c.maxColumns || c.columns || 3}
                      onChange={(e) => onUpdateContent(block.id, { maxColumns: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                  <label className="flex items-center justify-between text-[11px] font-medium text-slate-700">
                    <span>Fill available space</span>
                    <input
                      type="checkbox"
                      checked={c.fillAvailableSpace !== false}
                      onChange={(e) => onUpdateContent(block.id, { fillAvailableSpace: e.target.checked })}
                    />
                  </label>
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="font-medium text-slate-600">Grid Columns ({c.columns || 3})</label>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    value={c.columns || 3}
                    onChange={(e) => onUpdateContent(block.id, { columns: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          )}

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Items Per Page ({c.perPage || 6})</label>
            <input
              type="range"
              min={1}
              max={12}
              value={c.perPage || 6}
              onChange={(e) => onUpdateContent(block.id, { perPage: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-100">
            {[
              { key: 'showImage', label: 'Show Featured Image', def: true },
              { key: 'showDate', label: 'Show Date Label', def: true },
              { key: 'linkTitle', label: 'Make Title a Link', def: true },
              { key: 'linkImage', label: 'Make Image a Link', def: true },
              { key: 'showPagination', label: 'Show Pagination Controls', def: true },
            ].map((toggle) => (
              <label key={toggle.key} className="flex items-center justify-between text-[11px] font-medium text-slate-700">
                <span>{toggle.label}</span>
                <input
                  type="checkbox"
                  checked={c[toggle.key] !== undefined ? Boolean(c[toggle.key]) : toggle.def}
                  onChange={(e) => onUpdateContent(block.id, { [toggle.key]: e.target.checked })}
                />
              </label>
            ))}
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-600">No Results Fallback</label>
            <input
              type="text"
              value={c.noResultsText || ''}
              placeholder="No matching items found."
              onChange={(e) => onUpdateContent(block.id, { noResultsText: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>

          {sourceMode === 'custom' && (
            <>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {items.map((card, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => {
                          const next = items.map((m, i) => (i === idx ? { ...m, title: e.target.value } : m));
                          onUpdateContent(block.id, { items: next });
                        }}
                        className="flex-1 px-2 py-1 rounded border border-slate-200 bg-white font-semibold text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => onUpdateContent(block.id, { items: items.filter((_, i) => i !== idx) })}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Date / Badge"
                      value={card.date || ''}
                      onChange={(e) => {
                        const next = items.map((m, i) => (i === idx ? { ...m, date: e.target.value } : m));
                        onUpdateContent(block.id, { items: next });
                      }}
                      className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                    />
                    <textarea
                      rows={2}
                      placeholder="Excerpt"
                      value={card.excerpt || ''}
                      onChange={(e) => {
                        const next = items.map((m, i) => (i === idx ? { ...m, excerpt: e.target.value } : m));
                        onUpdateContent(block.id, { items: next });
                      }}
                      className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                    />
                    <input
                      type="text"
                      placeholder="Link URL (e.g. /admissions)"
                      value={card.linkUrl || ''}
                      onChange={(e) => {
                        const next = items.map((m, i) => (i === idx ? { ...m, linkUrl: e.target.value } : m));
                        onUpdateContent(block.id, { items: next });
                      }}
                      className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-mono"
                    />
                    <FileUploadInput
                      label="Card Image"
                      value={card.imageUrl || ''}
                      onChange={(url) => {
                        const next = items.map((m, i) => (i === idx ? { ...m, imageUrl: url } : m));
                        onUpdateContent(block.id, { items: next });
                      }}
                      accept="image/*"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateContent(block.id, {
                    items: [
                      ...items,
                      { title: 'New Highlight Card', date: '2026-12-15', excerpt: 'Card summary...', linkUrl: '#' },
                    ],
                  })
                }
                className="w-full py-1.5 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Card Item
              </button>
            </>
          )}
        </div>
      );
    }

    case 'SITE_LOGO': {
      const identity = globalStyles?.siteIdentity || {};
      const widthPx = parseInt(String(c.width || '56'), 10) || 56;
      const activeLogo = c.customLogoUrl || identity.logoUrl || '';
      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Site Logo Image</label>
            <FileUploadInput
              label="Upload or Choose Site Logo"
              value={activeLogo}
              onChange={(url) => {
                onUpdateContent(block.id, { customLogoUrl: url });
                if (onUpdateSiteIdentity) {
                  onUpdateSiteIdentity({
                    logoUrl: url,
                    ...(identity.useLogoAsIcon ? { siteIconUrl: url } : {}),
                  });
                }
              }}
              accept="image/*"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Logo Width ({widthPx}px)</label>
            <input
              type="range"
              min={24}
              max={200}
              value={widthPx}
              onChange={(e) => onUpdateContent(block.id, { width: `${e.target.value}px` })}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Logo Shape</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'default', label: 'Default' },
                { id: 'rounded', label: 'Rounded' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { styleVariant: st.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                    (c.styleVariant || 'default') === st.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Alignment</label>
            <div className="grid grid-cols-3 gap-1">
              {['left', 'center', 'right'].map((al) => (
                <button
                  key={al}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { align: al })}
                  className={`py-1 rounded border text-[11px] font-bold capitalize ${
                    (c.align || 'left') === al
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {al}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-[11px] font-medium text-slate-700 pt-1 border-t border-slate-100">
            <span>Show Site Title beside Logo</span>
            <input
              type="checkbox"
              checked={c.showTitle !== false}
              onChange={(e) => onUpdateContent(block.id, { showTitle: e.target.checked })}
            />
          </label>

          <label className="flex items-center justify-between text-[11px] font-medium text-slate-700">
            <span>Link Logo to Home</span>
            <input
              type="checkbox"
              checked={c.linkHome !== false}
              onChange={(e) => onUpdateContent(block.id, { linkHome: e.target.checked })}
            />
          </label>

          {onUpdateSiteIdentity && (
            <label className="flex items-center justify-between text-[11px] font-bold text-blue-700 bg-blue-50 p-2 rounded-lg border border-blue-200">
              <span>Use as site icon (Favicon)</span>
              <input
                type="checkbox"
                checked={Boolean(identity.useLogoAsIcon)}
                onChange={(e) =>
                  onUpdateSiteIdentity({
                    useLogoAsIcon: e.target.checked,
                    siteIconUrl: e.target.checked ? activeLogo : identity.siteIconUrl || '',
                  })
                }
              />
            </label>
          )}
        </div>
      );
    }

    case 'SHORTCODE':
      return (
        <div className="space-y-1.5">
          <label className="font-medium text-slate-600">Token / Shortcode Template</label>
          <textarea
            rows={2}
            value={c.code || ''}
            onChange={(e) => onUpdateContent(block.id, { code: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px]"
          />
          <p className="text-[10px] text-slate-400">
            Tokens: [site_name], [current_year], [custom_field key=&quot;...&quot;], [meta key=&quot;...&quot;]
          </p>
        </div>
      );

    case 'CUSTOM_FIELDS': {
      const mode = c.mode === 'key' ? 'key' : 'all';
      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Display Mode</label>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'all', label: 'All (the_meta)' },
                { id: 'key', label: 'Single Key' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { mode: opt.id })}
                  className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                    mode === opt.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {mode === 'key' && (
            <div className="space-y-1">
              <label className="font-medium text-slate-600">Custom Field Key</label>
              {customFieldKeys.length > 0 && (
                <select
                  value={c.keyFilter || ''}
                  onChange={(e) => onUpdateContent(block.id, { keyFilter: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                >
                  <option value="">-- Pick key or type below --</option>
                  {customFieldKeys.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                placeholder="e.g. Currently Reading"
                value={c.keyFilter || ''}
                onChange={(e) => onUpdateContent(block.id, { keyFilter: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Display Layout</label>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'list', label: 'List' },
                { id: 'cards', label: 'Cards' },
                { id: 'table', label: 'Table' },
              ].map((lt) => (
                <button
                  key={lt.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { layoutStyle: lt.id })}
                  className={`py-1 rounded border text-[11px] font-bold ${
                    (c.layoutStyle || 'list') === lt.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {lt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between text-[11px] font-medium text-slate-700 pt-1 border-t border-slate-100">
            <span>Hide keys starting with &quot;_&quot;</span>
            <input
              type="checkbox"
              checked={c.excludeHiddenKeys !== false}
              onChange={(e) => onUpdateContent(block.id, { excludeHiddenKeys: e.target.checked })}
            />
          </label>

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Empty Placeholder Text</label>
            <input
              type="text"
              value={c.emptyText || ''}
              placeholder="No custom fields assigned to this page yet."
              onChange={(e) => onUpdateContent(block.id, { emptyText: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );
    }

    case 'SITE_TITLE':
      return (
        <input
          type="text"
          placeholder="Override site title (optional)"
          value={c.customTitle || ''}
          onChange={(e) => onUpdateContent(block.id, { customTitle: e.target.value })}
          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
        />
      );

    case 'SITE_TAGLINE':
      return (
        <div className="space-y-2.5">
          <input
            type="text"
            placeholder="Override tagline (uses Global Site Identity if empty)"
            value={c.customTagline || ''}
            onChange={(e) => onUpdateContent(block.id, { customTagline: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
          <div className="grid grid-cols-3 gap-1">
            {['left', 'center', 'right'].map((al) => (
              <button
                key={al}
                type="button"
                onClick={() => onUpdateContent(block.id, { align: al })}
                className={`py-1 rounded border text-[11px] font-bold capitalize ${
                  (c.align || 'left') === al
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {al}
              </button>
            ))}
          </div>
        </div>
      );

    case 'TEMPLATE_PART': {
      const area = String(c.area || 'header').toUpperCase();
      const areaParts = templates.filter((t) => ['HEADER', 'FOOTER', 'PARTIAL'].includes(t.templateType));
      const sameAreaParts = areaParts.filter((t) => t.templateType === area);
      const listToShow = sameAreaParts.length > 0 ? sameAreaParts : areaParts;
      const chosenPart = templates.find((t) => t.id === c.templatePartId);

      return (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Area</label>
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'header', label: 'Header' },
                { id: 'footer', label: 'Footer' },
                { id: 'partial', label: 'General' },
              ].map((ar) => (
                <button
                  key={ar.id}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { area: ar.id })}
                  className={`py-1 rounded border text-[11px] font-bold ${
                    String(c.area || 'header').toLowerCase() === ar.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {ar.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-medium text-slate-600">Choose / Replace Template Part</label>
            <select
              value={c.templatePartId || ''}
              onChange={(e) => {
                const picked = templates.find((t) => t.id === e.target.value);
                onUpdateContent(block.id, {
                  templatePartId: e.target.value,
                  title: picked?.name || c.title || 'Template Part',
                  area: picked ? picked.templateType.toLowerCase() : c.area,
                });
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="">-- Select Template Part --</option>
              {listToShow.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tp.name} ({tp.templateType})
                </option>
              ))}
            </select>
          </div>

          {chosenPart && onOpenTemplateEditor && (
            <button
              type="button"
              onClick={() => onOpenTemplateEditor(chosenPart.id)}
              className="w-full py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-bold inline-flex items-center justify-center gap-1.5 text-[11px]"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit original ({chosenPart.name})
            </button>
          )}

          {onCreateAndSelectTemplatePart && (
            <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="font-semibold text-slate-700 text-[11px]">Start blank Template Part</div>
              <input
                type="text"
                placeholder={`New ${area.toLowerCase()} name`}
                value={newPartName}
                onChange={(e) => setNewPartName(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
              />
              <button
                type="button"
                disabled={creatingPart || !newPartName.trim()}
                onClick={async () => {
                  try {
                    setCreatingPart(true);
                    await onCreateAndSelectTemplatePart(block.id, {
                      name: newPartName.trim(),
                      templateType: (area === 'HEADER' || area === 'FOOTER' ? area : 'PARTIAL') as CustomTemplateType,
                    });
                    setNewPartName('');
                  } finally {
                    setCreatingPart(false);
                  }
                }}
                className="w-full py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] disabled:opacity-50"
              >
                {creatingPart ? 'Creating...' : 'Create & Select Part'}
              </button>
            </div>
          )}
        </div>
      );
    }

    case 'SYNCED_PATTERN': {
      const pid = block.patternId || c.patternId;
      const sourcePat = patterns.find((p) => p.id === pid);
      return (
        <div className="space-y-2.5">
          <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-[11px]">
            Synced Pattern: <strong>{sourcePat?.title || block.label || c.title || 'Reusable Pattern'}</strong>
          </div>
          {pid && onEditPattern && (
            <button
              type="button"
              onClick={() => onEditPattern(pid)}
              className="w-full py-1.5 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-[11px] inline-flex items-center justify-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit Original Synced Pattern
            </button>
          )}
          {onDetachPattern && (
            <button
              type="button"
              onClick={() => onDetachPattern(block.id)}
              className="w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] inline-flex items-center justify-center gap-1.5"
            >
              <Unlink className="w-3.5 h-3.5" /> Detach to Regular Blocks
            </button>
          )}
        </div>
      );
    }

        case 'BREADCRUMBS':
      return (
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Home"
            value={c.rootLabel || 'Home'}
            onChange={(e) => onUpdateContent(block.id, { rootLabel: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200"
          />
          <input
            type="text"
            placeholder="/"
            value={c.separator || '/'}
            onChange={(e) => onUpdateContent(block.id, { separator: e.target.value })}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-center"
          />
        </div>
      );

    case 'RSS':
      return (
        <div className="space-y-2.5">
          <input type="text" placeholder="Feed title" value={c.feedTitle || ''} onChange={(e) => onUpdateContent(block.id, { feedTitle: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200" />
          <input type="text" placeholder="Feed URL" value={c.feedUrl || ''} onChange={(e) => onUpdateContent(block.id, { feedUrl: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={1} max={20} value={Number(c.numberOfItems || 5)} onChange={(e) => onUpdateContent(block.id, { numberOfItems: Number(e.target.value) })} className="px-2.5 py-1.5 rounded-lg border border-slate-200" />
            <select value={c.layout || 'list'} onChange={(e) => onUpdateContent(block.id, { layout: e.target.value })} className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
              <option value="list">List</option>
              <option value="grid">Grid</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showDate !== false} onChange={(e) => onUpdateContent(block.id, { showDate: e.target.checked })} /> Show date</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showAuthor !== false} onChange={(e) => onUpdateContent(block.id, { showAuthor: e.target.checked })} /> Show author</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showExcerpt !== false} onChange={(e) => onUpdateContent(block.id, { showExcerpt: e.target.checked })} /> Show excerpt</label>
          </div>
        </div>
      );

    case 'PAGE_LIST':
      return (
        <div className="space-y-2.5">
          <select value={c.layout || 'vertical'} onChange={(e) => onUpdateContent(block.id, { layout: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
            <option value="vertical">Vertical</option>
            <option value="horizontal">Horizontal</option>
          </select>
          <input type="text" placeholder="Parent page id (optional)" value={c.parentPageId || ''} onChange={(e) => onUpdateContent(block.id, { parentPageId: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200" />
        </div>
      );

    case 'SOCIAL_ICONS':
      return (
        <div className="space-y-2.5">
          <select value={c.iconStyle || 'filled'} onChange={(e) => onUpdateContent(block.id, { iconStyle: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
            <option value="filled">Filled</option>
            <option value="outline">Outline</option>
          </select>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showLabels !== false} onChange={(e) => onUpdateContent(block.id, { showLabels: e.target.checked })} /> Show labels</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.openInNewTab !== false} onChange={(e) => onUpdateContent(block.id, { openInNewTab: e.target.checked })} /> New tab</label>
          </div>
          <input type="number" min={12} max={40} value={Number(c.size || 20)} onChange={(e) => onUpdateContent(block.id, { size: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200" />
        </div>
      );

    case 'TAG_CLOUD':
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={8} max={40} value={Number(c.smallest || 12)} onChange={(e) => onUpdateContent(block.id, { smallest: Number(e.target.value) })} className="px-2.5 py-1.5 rounded-lg border border-slate-200" />
            <input type="number" min={8} max={48} value={Number(c.largest || 24)} onChange={(e) => onUpdateContent(block.id, { largest: Number(e.target.value) })} className="px-2.5 py-1.5 rounded-lg border border-slate-200" />
          </div>
          <label className="flex items-center gap-1.5 text-[11px] text-slate-700"><input type="checkbox" checked={Boolean(c.showCounts)} onChange={(e) => onUpdateContent(block.id, { showCounts: e.target.checked })} /> Show counts</label>
          <select value={c.order || 'name-asc'} onChange={(e) => onUpdateContent(block.id, { order: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
            <option value="name-asc">Name A-Z</option>
            <option value="name-desc">Name Z-A</option>
            <option value="count-desc">Count high to low</option>
          </select>
        </div>
      );

    case 'LATEST_POSTS':
      return (
        <div className="space-y-2.5">
          <select value={c.displayLayout || 'list'} onChange={(e) => onUpdateContent(block.id, { displayLayout: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
            <option value="list">List</option>
            <option value="grid">Grid</option>
          </select>
          <select value={c.content || 'excerpt'} onChange={(e) => onUpdateContent(block.id, { content: e.target.value })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white">
            <option value="excerpt">Excerpt</option>
            <option value="full">Full post</option>
            <option value="none">Title only</option>
          </select>
          <input type="number" min={1} max={12} value={Number(c.numberOfPosts || 5)} onChange={(e) => onUpdateContent(block.id, { numberOfPosts: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200" />
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showDate !== false} onChange={(e) => onUpdateContent(block.id, { showDate: e.target.checked })} /> Date</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showAuthor !== false} onChange={(e) => onUpdateContent(block.id, { showAuthor: e.target.checked })} /> Author</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showFeaturedImage !== false} onChange={(e) => onUpdateContent(block.id, { showFeaturedImage: e.target.checked })} /> Featured image</label>
          </div>
        </div>
      );

    case 'LATEST_COMMENTS':
      return (
        <div className="space-y-2.5">
          <input type="number" min={1} max={20} value={Number(c.numberOfComments || 5)} onChange={(e) => onUpdateContent(block.id, { numberOfComments: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200" />
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showAvatar !== false} onChange={(e) => onUpdateContent(block.id, { showAvatar: e.target.checked })} /> Avatar</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showDate !== false} onChange={(e) => onUpdateContent(block.id, { showDate: e.target.checked })} /> Date</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={c.showExcerpt !== false} onChange={(e) => onUpdateContent(block.id, { showExcerpt: e.target.checked })} /> Excerpt</label>
          </div>
        </div>
      );

    case 'TABS':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Active tab index</label>
            <input
              type="number"
              min={0}
              value={Number(c.activeTab ?? 0)}
              onChange={(e) => onUpdateContent(block.id, { activeTab: Number(e.target.value) })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Tab alignment</label>
            <select
              value={c.tabAlign || 'left'}
              onChange={(e) => onUpdateContent(block.id, { tabAlign: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>
        </div>
      );

    case 'TAB_PANEL':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Tab label</label>
            <input
              type="text"
              value={c.title || ''}
              onChange={(e) => onUpdateContent(block.id, { title: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Active by default</span>
            <input
              type="checkbox"
              checked={Boolean(c.active)}
              onChange={(e) => onUpdateContent(block.id, { active: e.target.checked })}
            />
          </label>
        </div>
      );

    case 'ACCORDION_HEADING':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Heading level</label>
            <div className="grid grid-cols-6 gap-1">
              {[1, 2, 3, 4, 5, 6].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { level: lvl })}
                  className={`py-1 rounded border text-[11px] font-bold ${
                    Number(c.level || 3) === lvl
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  H{lvl}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Heading text</label>
            <input
              type="text"
              value={c.text || ''}
              onChange={(e) => onUpdateContent(block.id, { text: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );

    case 'ACCORDION_PANEL':
      return (
        <p className="text-[10px] text-slate-500">
          Edit panel content on the canvas. Spacing is controlled by the Accordion block.
        </p>
      );

    case 'NAVIGATION_OVERLAY_CLOSE':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Display mode</label>
            <select
              value={c.displayMode || 'icon'}
              onChange={(e) => onUpdateContent(block.id, { displayMode: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="icon">Icon only</option>
              <option value="text">Text only</option>
              <option value="both">Icon + text</option>
            </select>
          </div>
        </div>
      );

    case 'PLAYLIST_TRACK':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Audio URL</label>
            <input
              type="text"
              value={c.url || ''}
              onChange={(e) => onUpdateContent(block.id, { url: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Title</label>
            <input
              type="text"
              value={c.title || ''}
              onChange={(e) => onUpdateContent(block.id, { title: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Artist</label>
            <input
              type="text"
              value={c.artist || ''}
              onChange={(e) => onUpdateContent(block.id, { artist: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Length</label>
            <input
              type="text"
              value={c.length || ''}
              onChange={(e) => onUpdateContent(block.id, { length: e.target.value })}
              placeholder="3:24"
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );

    case 'SOCIAL_ICON':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Service</label>
            <input
              type="text"
              value={c.service || ''}
              onChange={(e) => onUpdateContent(block.id, { service: e.target.value })}
              placeholder="e.g. twitter"
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">URL</label>
            <input
              type="text"
              value={c.url || ''}
              onChange={(e) => onUpdateContent(block.id, { url: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Accessibility label</label>
            <input
              type="text"
              value={c.label || ''}
              onChange={(e) => onUpdateContent(block.id, { label: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );

    case 'NAVIGATION_LINK':
    case 'HOME_LINK':
    case 'NAVIGATION_SUBMENU':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Label</label>
            <input
              type="text"
              value={c.label || c.text || ''}
              onChange={(e) => onUpdateContent(block.id, { label: e.target.value, text: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">URL</label>
            <input
              type="text"
              value={c.url || ''}
              onChange={(e) => onUpdateContent(block.id, { url: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Open in new tab</span>
            <input type="checkbox" checked={Boolean(c.openInNewTab)} onChange={(e) => onUpdateContent(block.id, { openInNewTab: e.target.checked })} />
          </label>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Description</label>
            <input
              type="text"
              value={c.description || ''}
              onChange={(e) => onUpdateContent(block.id, { description: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Link relation (rel)</label>
            <input
              type="text"
              value={c.rel || ''}
              onChange={(e) => onUpdateContent(block.id, { rel: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px]"
            />
          </div>
        </div>
      );

    case 'AVATAR': {
      const avatarSize = Math.max(24, Math.min(160, Number(c.size || 48)));
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Size ({avatarSize}px)</label>
            <input
              type="range"
              min={24}
              max={160}
              value={avatarSize}
              onChange={(e) => onUpdateContent(block.id, { size: Number(e.target.value) })}
              className="w-full"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Display name</label>
            <input
              type="text"
              value={c.displayName || ''}
              onChange={(e) => onUpdateContent(block.id, { displayName: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Link to profile</label>
            <input
              type="text"
              value={c.linkUrl || ''}
              onChange={(e) => onUpdateContent(block.id, { linkUrl: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Rounded</span>
            <input
              type="checkbox"
              checked={c.isLink !== false || Boolean(c.rounded)}
              onChange={(e) => onUpdateContent(block.id, { rounded: e.target.checked })}
            />
          </label>
        </div>
      );
    }

    case 'POST_TITLE':
    case 'TERM_NAME':
    case 'QUERY_TITLE':
    case 'COMMENTS_TITLE':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Heading level</label>
            <div className="grid grid-cols-6 gap-1">
              {[1, 2, 3, 4, 5, 6].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateContent(block.id, { level: lvl })}
                  className={`py-1 rounded border text-[11px] font-bold ${
                    Number(c.level || 2) === lvl
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  H{lvl}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Make title a link</span>
            <input type="checkbox" checked={Boolean(c.isLink)} onChange={(e) => onUpdateContent(block.id, { isLink: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show prefix</span>
            <input type="checkbox" checked={Boolean(c.showPrefix)} onChange={(e) => onUpdateContent(block.id, { showPrefix: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show search term</span>
            <input type="checkbox" checked={Boolean(c.showSearchTerm)} onChange={(e) => onUpdateContent(block.id, { showSearchTerm: e.target.checked })} />
          </label>
        </div>
      );

    case 'POST_DATE':
    case 'COMMENT_DATE':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Format</label>
            <select
              value={c.format || 'default'}
              onChange={(e) => onUpdateContent(block.id, { format: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="default">Default</option>
              <option value="date">Date only</option>
              <option value="time">Time only</option>
              <option value="datetime">Date and time</option>
              <option value="relative">Relative</option>
            </select>
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Link to post/comment</span>
            <input type="checkbox" checked={Boolean(c.isLink)} onChange={(e) => onUpdateContent(block.id, { isLink: e.target.checked })} />
          </label>
        </div>
      );

    case 'POST_EXCERPT':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Excerpt length (words)</label>
            <input
              type="number"
              min={1}
              value={Number(c.excerptLength || 55)}
              onChange={(e) => onUpdateContent(block.id, { excerptLength: Math.max(1, Number(e.target.value) || 1) })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">More text</label>
            <input
              type="text"
              value={c.moreText || ''}
              onChange={(e) => onUpdateContent(block.id, { moreText: e.target.value })}
              placeholder="Read more"
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show more on a new line</span>
            <input type="checkbox" checked={Boolean(c.showMoreOnNewLine)} onChange={(e) => onUpdateContent(block.id, { showMoreOnNewLine: e.target.checked })} />
          </label>
        </div>
      );

    case 'POST_FEATURED_IMAGE':
      return (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="font-medium text-slate-600">Aspect ratio</label>
              <select
                value={c.aspectRatio || 'auto'}
                onChange={(e) => onUpdateContent(block.id, { aspectRatio: e.target.value })}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
              >
                {ASPECT_RATIO_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-medium text-slate-600">Object fit</label>
              <select
                value={c.objectFit || 'cover'}
                onChange={(e) => onUpdateContent(block.id, { objectFit: e.target.value })}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
              >
                {OBJECT_FIT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <UnitLengthInput label="Width" value={c.width} placeholder="auto" onChange={(val) => onUpdateContent(block.id, { width: val })} />
            <UnitLengthInput label="Height" value={c.height} placeholder="auto" onChange={(val) => onUpdateContent(block.id, { height: val })} />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Link to post</span>
            <input type="checkbox" checked={Boolean(c.isLink)} onChange={(e) => onUpdateContent(block.id, { isLink: e.target.checked })} />
          </label>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-600">Overlay color</span>
            <input
              type="color"
              value={c.overlayColor || '#0f172a'}
              onChange={(e) => onUpdateContent(block.id, { overlayColor: e.target.value })}
              className="w-8 h-7 rounded border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-600">Overlay opacity ({c.overlayOpacity ?? 0}%)</label>
            <input
              type="range"
              min={0}
              max={100}
              value={c.overlayOpacity ?? 0}
              onChange={(e) => onUpdateContent(block.id, { overlayOpacity: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        </div>
      );

    case 'POST_TERMS':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Taxonomy</label>
            <input
              type="text"
              value={c.taxonomy || 'category'}
              onChange={(e) => onUpdateContent(block.id, { taxonomy: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="font-medium text-slate-600">Prefix</label>
              <input
                type="text"
                value={c.prefix || ''}
                onChange={(e) => onUpdateContent(block.id, { prefix: e.target.value })}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
              />
            </div>
            <div className="space-y-1">
              <label className="font-medium text-slate-600">Suffix</label>
              <input
                type="text"
                value={c.suffix || ''}
                onChange={(e) => onUpdateContent(block.id, { suffix: e.target.value })}
                className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-[11px]"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Separator</label>
            <input
              type="text"
              value={c.separator || ', '}
              onChange={(e) => onUpdateContent(block.id, { separator: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );

    case 'POST_NAVIGATION_LINK':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Navigation type</label>
            <select
              value={c.type || 'next'}
              onChange={(e) => onUpdateContent(block.id, { type: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="next">Next post</option>
              <option value="previous">Previous post</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Label</label>
            <input
              type="text"
              value={c.label || ''}
              onChange={(e) => onUpdateContent(block.id, { label: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show post title</span>
            <input type="checkbox" checked={c.showTitle !== false} onChange={(e) => onUpdateContent(block.id, { showTitle: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show arrow</span>
            <input type="checkbox" checked={c.arrow !== false} onChange={(e) => onUpdateContent(block.id, { arrow: e.target.checked })} />
          </label>
        </div>
      );

    case 'READ_MORE':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Link text</label>
            <input
              type="text"
              value={c.content || ''}
              onChange={(e) => onUpdateContent(block.id, { content: e.target.value })}
              placeholder="Read more"
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Link target</label>
            <select
              value={c.linkTarget || 'self'}
              onChange={(e) => onUpdateContent(block.id, { linkTarget: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="self">Same tab</option>
              <option value="new">New tab</option>
            </select>
          </div>
        </div>
      );

    case 'TIME_TO_READ':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Display mode</label>
            <select
              value={c.displayMode || 'minutes'}
              onChange={(e) => onUpdateContent(block.id, { displayMode: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="minutes">Minutes</option>
              <option value="range">Range</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Words per minute</label>
            <input
              type="number"
              min={1}
              value={Number(c.wpm || 200)}
              onChange={(e) => onUpdateContent(block.id, { wpm: Math.max(1, Number(e.target.value) || 1) })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );

    case 'LOGIN_OUT':
      return (
        <div className="space-y-2.5">
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Display login as form</span>
            <input type="checkbox" checked={Boolean(c.displayLoginAsForm)} onChange={(e) => onUpdateContent(block.id, { displayLoginAsForm: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Redirect to current URL</span>
            <input type="checkbox" checked={c.redirectToCurrent !== false} onChange={(e) => onUpdateContent(block.id, { redirectToCurrent: e.target.checked })} />
          </label>
        </div>
      );

    case 'QUERY_TOTAL':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Display type</label>
            <select
              value={c.displayType || 'total'}
              onChange={(e) => onUpdateContent(block.id, { displayType: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
            >
              <option value="total">Total</option>
              <option value="range">Range</option>
            </select>
          </div>
        </div>
      );

    case 'TERM_COUNT':
      return (
        <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
          <span>Show brackets</span>
          <input type="checkbox" checked={c.showBrackets !== false} onChange={(e) => onUpdateContent(block.id, { showBrackets: e.target.checked })} />
        </label>
      );

    case 'PAGINATION':
    case 'QUERY_PAGINATION_NEXT':
    case 'QUERY_PAGINATION_PREVIOUS':
    case 'QUERY_PAGINATION_PAGE_NUMBERS':
      return (
        <div className="space-y-2.5">
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show arrow</span>
            <input type="checkbox" checked={c.arrow !== false} onChange={(e) => onUpdateContent(block.id, { arrow: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show label</span>
            <input type="checkbox" checked={c.showLabel !== false} onChange={(e) => onUpdateContent(block.id, { showLabel: e.target.checked })} />
          </label>
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Label</label>
            <input
              type="text"
              value={c.label || ''}
              onChange={(e) => onUpdateContent(block.id, { label: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );

    case 'COMMENTS':
    case 'COMMENTS_FORM':
      return (
        <div className="space-y-2.5">
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Show avatars</span>
            <input type="checkbox" checked={c.showAvatar !== false} onChange={(e) => onUpdateContent(block.id, { showAvatar: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-700 cursor-pointer">
            <span>Legacy widget mode</span>
            <input type="checkbox" checked={Boolean(c.legacyWidget)} onChange={(e) => onUpdateContent(block.id, { legacyWidget: e.target.checked })} />
          </label>
        </div>
      );

    case 'WIDGET_GROUP':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Widget group title</label>
            <input
              type="text"
              value={c.title || ''}
              onChange={(e) => onUpdateContent(block.id, { title: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
        </div>
      );

    case 'LEGACY_WIDGET':
      return (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="font-medium text-slate-600">Widget name</label>
            <input
              type="text"
              value={c.widgetName || ''}
              onChange={(e) => onUpdateContent(block.id, { widgetName: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px]"
            />
          </div>
          <p className="text-[10px] text-slate-500">
            Legacy widget blocks keep their own settings. The design panels are intentionally minimal.
          </p>
        </div>
      );

    case 'CLASSIC':
      return (
        <p className="text-[10px] text-slate-500">
          Classic block keeps legacy HTML content. Edit it on the canvas. Design panels are hidden for parity.
        </p>
      );

    default:
      return null;
  }
};
