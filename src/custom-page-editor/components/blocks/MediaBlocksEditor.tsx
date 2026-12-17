import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  FileDown,
  Image as ImageIcon,
  Plus,
  Trash2,
  Video as VideoIcon,
  Volume2,
} from 'lucide-react';
import { CustomPageStyles, EditorBlock, EditorBlockType } from '../../types/customPageEditor.types';
import { renderCustomIcon, CustomIconPicker } from '../common/CustomIconPicker';
import { RichTextEditable } from './RichTextEditable';
import { MediaPickerField } from '../common/MediaPickerField';
import { PlaylistPlayer } from '../common/PlaylistPlayer';
import { useEditorPreview } from '../workspace/EditorPreviewContext';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { findCatalogEntry } from '../../constants/blockCatalog';
import { createBlockId } from '../../utils/blockTree';
import { buildBlockInlineStyles } from './blockStyleMapper';
import {
  collectPageImageUrls,
  getAspectRatioCss,
  getFocalPosition,
  getFocalPoint,
  getMediaKindFromUrl,
  getMediaUrl,
  getPreloadValue,
  isPdfUrl,
  normalizeVideoTrackKind,
  PickedMedia,
  sortGalleryBlocks,
} from '../../utils/mediaHelpers';

interface MediaBlocksEditorProps {
  block: EditorBlock;
  globalStyles?: CustomPageStyles | null;
  onUpdateContent: (id: string, partial: Record<string, any>) => void;
  onUpdateBlock?: (id: string, partial: Partial<EditorBlock>) => void;
  onSelectBlock?: (id: string, opts?: { shiftKey?: boolean; metaOrCtrlKey?: boolean }) => void;
  selectedBlockId?: string | null;
  onDeleteBlock?: (id: string) => void;
  onOpenMediaLibrary?: (blockId: string) => void;
  onQuickAddChild: (parentId: string, type: EditorBlockType) => void;
  renderChildBlocks: (children: EditorBlock[]) => React.ReactNode;
}

const CONTENT_POSITIONS: Record<string, { v: string; t: string }> = {
  'top-left': { v: 'justify-start', t: 'text-left' },
  'top-center': { v: 'justify-start', t: 'text-center' },
  'top-right': { v: 'justify-start', t: 'text-right' },
  'center-left': { v: 'justify-center', t: 'text-left' },
  'center-center': { v: 'justify-center', t: 'text-center' },
  'center-right': { v: 'justify-center', t: 'text-right' },
  'bottom-left': { v: 'justify-end', t: 'text-left' },
  'bottom-center': { v: 'justify-end', t: 'text-center' },
  'bottom-right': { v: 'justify-end', t: 'text-right' },
};

const createGalleryImageBlock = (picked: PickedMedia): EditorBlock => {
  const base = findCatalogEntry('IMAGE')?.createDefault();
  return {
    ...(base || {}),
    id: createBlockId(),
    type: 'IMAGE',
    content: {
      ...(base?.content || {}),
      url: picked.url,
      alt: picked.alt || '',
      caption: '',
      captionHtml: '',
      showCaption: false,
      createdAt: picked.createdAt || new Date().toISOString(),
      linkType: 'none',
      focalPoint: { x: 50, y: 50 },
    },
    styles: base?.styles || {},
  } as EditorBlock;
};

export const MediaBlocksEditor: React.FC<MediaBlocksEditorProps> = ({
  block,
  globalStyles,
  onUpdateContent,
  onUpdateBlock,
  onSelectBlock,
  selectedBlockId,
  onDeleteBlock,
  onOpenMediaLibrary,
  onQuickAddChild,
  renderChildBlocks,
}) => {
  const c = block.content || {};
  const [dragMediaWidth, setDragMediaWidth] = useState<number | null>(null);
  const { documentBlocks, featuredImageUrl } = useEditorPreview();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [iconLibraryOpen, setIconLibraryOpen] = useState(false);

  useEffect(() => {
    const onOpenIcon = (evt: Event) => {
      const detail = (evt as CustomEvent).detail || {};
      if (block.type === 'ICON' && detail.blockId === block.id) setIconLibraryOpen(true);
    };
    window.addEventListener('cpe-open-icon-library', onOpenIcon as EventListener);
    return () => window.removeEventListener('cpe-open-icon-library', onOpenIcon as EventListener);
  }, [block.type, block.id]);

  const renderCaptionEditor = (target: EditorBlock, allowAdd: boolean) => {
    const tc = target.content || {};
    const visible = Boolean(tc.showCaption || tc.caption || tc.captionHtml);
    if (!visible) {
      if (!allowAdd || block.isLocked || target.isLocked) return null;
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUpdateContent(target.id, { showCaption: true });
          }}
          className="mt-1 text-[10px] font-semibold text-blue-600 hover:underline"
        >
          + Add caption
        </button>
      );
    }
    return (
      <div className="mt-1 flex items-start gap-1.5" onClick={(e) => e.stopPropagation()}>
        <div className="flex-1 min-w-0">
          <RichTextEditable
            blockId={`${target.id}-caption`}
            tagName="div"
            richText={tc.captionHtml}
            plainText={tc.caption || ''}
            placeholder="Write caption..."
            disabled={block.isLocked || target.isLocked}
            onChange={(richText, text) =>
              onUpdateContent(target.id, { captionHtml: richText, caption: text })
            }
            className="w-full text-xs text-slate-600 rounded px-1 focus:ring-2 focus:ring-blue-400/40"
          />
        </div>
        {!block.isLocked && !target.isLocked && (
          <button
            type="button"
            title="Remove caption"
            onClick={(e) => {
              e.stopPropagation();
              onUpdateContent(target.id, { showCaption: false, caption: '', captionHtml: '' });
            }}
            className="text-[11px] text-slate-400 hover:text-red-500 px-1"
          >
            ×
          </button>
        )}
      </div>
    );
  };

  switch (block.type) {
    case 'COVER': {
      const bgType = c.backgroundType || (c.backgroundVideo ? 'video' : 'image');
      const featured = c.useFeaturedImage ? getMediaUrl(featuredImageUrl) : '';
      const bgImg = bgType === 'image' ? getMediaUrl(c.backgroundImage) || featured : featured;
      const bgVideo =
        bgType === 'video' ? getMediaUrl(c.backgroundVideo) : '';
      const overlayOpacity = Math.min(95, Math.max(0, Number(c.overlayOpacity ?? 55))) / 100;
      const overlayColor = c.overlayColor || '#0f172a';
      const children = block.children || [];
      const pos = CONTENT_POSITIONS[String(c.contentPosition || 'center-center')] || CONTENT_POSITIONS['center-center'];
      const focal = getFocalPoint(c.focalPoint);
      const minHeight = c.fullHeight ? '100vh' : block.styles?.dimensions?.minHeight || '340px';

      return (
        <div
          style={{
            minHeight,
            borderRadius: block.styles?.border?.radius || '16px',
          }}
          className="relative overflow-hidden flex flex-col"
        >
          {bgType === 'video' && bgVideo && (
            <video
              src={bgVideo}
              poster={getMediaUrl(c.videoPoster) || undefined}
              muted
              loop={c.videoLoop !== false}
              playsInline
              autoPlay={false}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          )}
          {bgType !== 'video' && bgImg && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `url("${bgImg}")`,
                backgroundSize: c.repeatedBackground ? 'auto' : 'cover',
                backgroundRepeat: c.repeatedBackground ? 'repeat' : 'no-repeat',
                backgroundPosition: `${focal.x}% ${focal.y}%`,
                backgroundAttachment: c.fixedBackground ? 'fixed' : 'scroll',
              }}
            />
          )}
          {overlayOpacity > 0 && (
            <div
              style={{ backgroundColor: overlayColor, opacity: overlayOpacity }}
              className="absolute inset-0 pointer-events-none"
            />
          )}
          {c.alt && <span className="sr-only">{c.alt}</span>}
          <div className={`relative z-10 flex-1 w-full flex flex-col ${pos.v}`}>
            <div className={`w-full space-y-3 p-6 cpe-sm:p-10 ${pos.t}`}>
              {bgType === 'video' && bgVideo && (
                <span className="inline-block px-2 py-0.5 rounded-full bg-black/55 text-white text-[10px] font-semibold">
                  Background video{c.videoAutoplay !== false && prefersReducedMotion ? ' · paused (reduced motion)' : ''}
                </span>
              )}
              {children.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-white/40 rounded-xl">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAddChild(block.id, 'HEADING');
                    }}
                    className="px-3.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Cover Heading
                  </button>
                </div>
              ) : (
                renderChildBlocks(children)
              )}
            </div>
          </div>
          {selectedBlockId === block.id && !block.isLocked && !c.fullHeight && onUpdateBlock && (
            <span
              role="slider"
              aria-label="Resize cover height"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const coverEl = e.currentTarget.parentElement;
                if (!coverEl) return;
                const startY = e.clientY;
                const startH =
                  coverEl.getBoundingClientRect().height ||
                  parseInt(String(minHeight).replace(/[^0-9]/g, ''), 10) ||
                  340;
                let latest = Math.round(startH);
                const onMove = (mv: MouseEvent) => {
                  latest = Math.max(140, Math.min(900, Math.round(startH + (mv.clientY - startY))));
                  coverEl.style.minHeight = `${latest}px`;
                };
                const onUp = () => {
                  window.removeEventListener('mousemove', onMove);
                  window.removeEventListener('mouseup', onUp);
                  onUpdateBlock(block.id, {
                    styles: {
                      ...block.styles,
                      dimensions: {
                        ...block.styles?.dimensions,
                        minHeight: `${latest}px`,
                      },
                    },
                  });
                };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
              title="Drag to resize cover min-height"
              className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-10 h-2.5 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ns-resize z-30"
            />
          )}
        </div>
      );
    }

    case 'GALLERY': {
      const realImages = (block.children || []).filter((ch) => ch.type === 'IMAGE');
      const isDynamic = Boolean(c.dynamicSource);
      const dynamicUrls = isDynamic ? collectPageImageUrls(documentBlocks || []) : [];
      const allItems = isDynamic
        ? dynamicUrls.map(
            (url, idx) =>
              ({
                id: `dyn-img-${idx}`,
                type: 'IMAGE',
                content: { url, alt: '' },
                styles: {},
              }) as EditorBlock
          )
        : sortGalleryBlocks(realImages, c.orderBy);
      const variationGrid = c.variation === 'grid';
      const cols = Math.min(8, Math.max(1, Number(c.columns || 3)));
      const maxGridCols = Math.max(1, Math.min(8, Number(c.gridMaxColumns || 4)));
      const minColWidth = String(c.gridMinColumnWidth || '180px');
      const gridStyle: React.CSSProperties = variationGrid
        ? {
            display: 'grid',
            gridTemplateColumns: `repeat(${maxGridCols}, minmax(${minColWidth}, 1fr))`,
            gap: c.gap || '16px',
            gridAutoRows: 'minmax(120px, auto)',
          }
        : {
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: c.gap || '16px',
          };

      const updateImageChildren = (nextImages: EditorBlock[]) => {
        const nonImages = (block.children || []).filter((ch) => ch.type !== 'IMAGE');
        onUpdateBlock?.(block.id, { children: [...nextImages, ...nonImages] });
      };

      const detachDynamic = () => {
        const newChildren = dynamicUrls.map((url) =>
          createGalleryImageBlock({ url, alt: '', fileName: url.split('/').pop() })
        );
        onUpdateBlock?.(block.id, {
          children: newChildren,
          content: { ...c, dynamicSource: false },
        });
      };

      return (
        <div className="space-y-3">
          {isDynamic && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border border-blue-200 bg-blue-50 text-[11px] text-blue-800">
              <span>Dynamic Gallery uses images from this page.</span>
              {!block.isLocked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    detachDynamic();
                  }}
                  className="px-2.5 py-1 rounded-md bg-white border border-blue-200 font-semibold hover:bg-blue-100"
                >
                  Detach Gallery
                </button>
              )}
            </div>
          )}

          {allItems.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs font-semibold text-slate-600">Empty Gallery Block</p>
              <p className="text-[11px] text-slate-400">Upload or pick photos below. Drop files to add them.</p>
              {!block.isLocked && (
                <div className="max-w-md mx-auto text-left">
                  <MediaPickerField
                    label="Add Photos to Gallery"
                    accept="image/*"
                    kind="image"
                    multiple
                    onMultipleChange={(picked) => {
                      if (picked.length === 0) return;
                      const created = picked.map((it) => createGalleryImageBlock(it));
                      updateImageChildren([...realImages, ...created]);
                      if (created[0]) onSelectBlock?.(created[0].id);
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div style={gridStyle}>
              {allItems.map((item, idx) => {
                const itemContent = item.content || {};
                const safeImg = getMediaUrl(itemContent.url);
                const isReal = !isDynamic;
                const isSelected = isReal && selectedBlockId === item.id;
                const hidden = Boolean(itemContent.hidden);
                const itemStyles = isReal ? buildBlockInlineStyles(item, globalStyles, block.layout) : {};
                const ratio = c.aspectRatio && c.aspectRatio !== 'auto'
                  ? getAspectRatioCss(c.aspectRatio)
                  : getAspectRatioCss(itemContent.aspectRatio);
                const objectFit = c.cropImages === false ? 'contain' : itemContent.objectFit || 'cover';
                const objectPosition = getFocalPosition(itemContent.focalPoint || c.focalPoint || {});
                const spanCols = Math.max(1, Number(itemContent.gridSpanColumns || 1));
                const spanRows = Math.max(1, Number(itemContent.gridSpanRows || 1));

                return (
                  <figure
                    key={item.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isReal) onSelectBlock?.(item.id, { shiftKey: e.shiftKey, metaOrCtrlKey: e.ctrlKey || e.metaKey });
                    }}
                    style={{
                      ...itemStyles,
                      gridColumn: variationGrid ? `span ${spanCols}` : undefined,
                      gridRow: variationGrid ? `span ${spanRows}` : undefined,
                    }}
                    className={`relative overflow-hidden rounded-xl border bg-white ${
                      isSelected ? 'ring-2 ring-blue-600 border-blue-500' : 'border-slate-200'
                    } ${hidden ? 'opacity-40' : ''}`}
                  >
                    {safeImg ? (
                      <img
                        src={safeImg}
                        alt={itemContent.alt || `Gallery image ${idx + 1}`}
                        style={{
                          width: '100%',
                          height: ratio ? 'auto' : '11rem',
                          aspectRatio: ratio,
                          objectFit,
                          objectPosition,
                          display: 'block',
                        }}
                      />
                    ) : (
                      <div className="h-40 bg-slate-100 flex items-center justify-center text-slate-400">
                        <ImageIcon className="w-7 h-7" />
                      </div>
                    )}

                    {isReal && isSelected && !block.isLocked && (
                      <div
                        className="absolute top-1.5 right-1.5 z-10 flex flex-wrap items-center gap-1 max-w-[95%]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={idx === 0}
                          title="Move image left / earlier"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (idx === 0) return;
                            const next = [...realImages];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            updateImageChildren(next);
                          }}
                          className="w-6 h-6 rounded bg-white/95 border border-slate-200 text-slate-700 hover:bg-blue-50 shadow-xs flex items-center justify-center disabled:opacity-30"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === realImages.length - 1}
                          title="Move image right / later"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (idx === realImages.length - 1) return;
                            const next = [...realImages];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            updateImageChildren(next);
                          }}
                          className="w-6 h-6 rounded bg-white/95 border border-slate-200 text-slate-700 hover:bg-blue-50 shadow-xs flex items-center justify-center disabled:opacity-30"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          title="Replace image"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectBlock?.(item.id);
                            onOpenMediaLibrary?.(item.id);
                          }}
                          className="px-1.5 h-6 rounded bg-white/95 border border-slate-200 text-[10px] font-semibold text-slate-700 hover:bg-blue-50 shadow-xs"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          title={hidden ? 'Show image' : 'Hide image'}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateContent(item.id, { hidden: !hidden });
                          }}
                          className="w-6 h-6 rounded bg-white/95 border border-slate-200 text-slate-700 hover:bg-blue-50 shadow-xs flex items-center justify-center"
                        >
                          {hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                        <button
                          type="button"
                          title="Delete image"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteBlock?.(item.id);
                          }}
                          className="w-6 h-6 rounded bg-white/95 border border-slate-200 text-red-600 hover:bg-red-50 shadow-xs flex items-center justify-center"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {isReal && (
                      <figcaption className="px-2 py-1.5 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                        {renderCaptionEditor(item, isSelected)}
                        {isSelected && !itemContent.hidden && !block.isLocked && (
                          <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                            <span>Aspect {itemContent.aspectRatio || 'auto'}</span>
                            <span>Span {itemContent.gridSpanColumns || 1}×{itemContent.gridSpanRows || 1}</span>
                          </div>
                        )}
                      </figcaption>
                    )}
                    {hidden && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[9px] font-semibold">
                        Hidden
                      </span>
                    )}
                  </figure>
                );
              })}
            </div>
          )}

          {renderCaptionEditor(block, true)}

          {!block.isLocked && !isDynamic && allItems.length > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="pt-1"
            >
              <MediaPickerField
                label="Add Photos to Gallery"
                accept="image/*"
                kind="image"
                multiple
                onMultipleChange={(picked) => {
                  if (picked.length === 0) return;
                  const created = picked.map((it) => createGalleryImageBlock(it));
                  updateImageChildren([...realImages, ...created]);
                  if (created[0]) onSelectBlock?.(created[0].id);
                }}
              />
            </div>
          )}
        </div>
      );
    }

    case 'MEDIA_TEXT': {
      const mediaUrl = getMediaUrl(c.mediaUrl);
      const isVideo =
        c.mediaType === 'video' ||
        (c.mediaType !== 'image' && getMediaKindFromUrl(mediaUrl) === 'video');
      const mediaWidth = dragMediaWidth ?? Math.min(85, Math.max(15, Number(c.mediaWidth || 48)));
      const mediaRight = c.mediaPosition === 'right';
      const stack = c.stackOnMobile !== false;
      const alignCls =
        c.verticalAlign === 'top'
          ? 'items-start'
          : c.verticalAlign === 'bottom'
          ? 'items-end'
          : 'items-center';
      const children = block.children || [];
      const linkUrl =
        c.mediaLinkType === 'media'
          ? mediaUrl
          : c.mediaLinkType === 'custom'
          ? getMediaUrl(c.mediaLinkUrl)
          : '';
      const focal = getFocalPosition(c.focalPoint);

      let mediaInner: React.ReactNode;
      if (mediaUrl) {
        mediaInner = isVideo ? (
          <video
            src={mediaUrl}
            poster={getMediaUrl(c.mediaPoster) || undefined}
            controls
            playsInline
            className="w-full max-h-80 rounded-xl bg-black object-cover"
          />
        ) : (
          <img
            src={mediaUrl}
            alt={c.mediaAlt || 'Media'}
            style={{
              objectFit: c.cropToFill ? 'cover' : 'contain',
              objectPosition: focal,
              width: '100%',
              height: c.cropToFill ? '100%' : 'auto',
              minHeight: c.cropToFill ? '220px' : undefined,
              maxHeight: '20rem',
            }}
            className="rounded-xl"
          />
        );
      } else {
        mediaInner = (
          <div className="h-52 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-slate-400 text-xs gap-1.5">
            <ImageIcon className="w-7 h-7" />
            <span>Set image or video in Block Inspector</span>
          </div>
        );
      }

      const mediaPane = (
        <div style={{ flex: `0 0 ${mediaWidth}%` }} className="min-w-0 self-stretch flex flex-col justify-center">
          {linkUrl && !block.isLocked ? (
            <a
              href={linkUrl}
              onClick={(e) => e.preventDefault()}
              className="block"
            >
              {mediaInner}
            </a>
          ) : (
            mediaInner
          )}
        </div>
      );

      const textPane = (
        <div className="flex-1 min-w-0 space-y-2.5 flex flex-col justify-center">
          {children.length === 0 ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAddChild(block.id, 'PARAGRAPH');
              }}
              className="px-3 py-2 rounded-lg border border-dashed border-slate-300 text-xs text-slate-500"
            >
              + Add text block
            </button>
          ) : (
            renderChildBlocks(children)
          )}
        </div>
      );

      const dividerLeftPct = mediaRight ? 100 - mediaWidth : mediaWidth;

      return (
        <div className={`relative group/mt flex ${stack ? 'flex-col cpe-md:flex-row' : 'flex-row'} gap-6 ${alignCls}`}>
          {mediaRight ? (
            <>
              {textPane}
              {mediaPane}
            </>
          ) : (
            <>
              {mediaPane}
              {textPane}
            </>
          )}
          {!block.isLocked && (
            <span
              role="slider"
              aria-label="Resize media column width"
              style={{ left: `calc(${dividerLeftPct}% - 4px)` }}
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const container = e.currentTarget.parentElement;
                if (!container) return;
                const rect = container.getBoundingClientRect();
                if (!rect.width) return;
                let latest = mediaWidth;
                const onMove = (mv: MouseEvent) => {
                  const pct = mediaRight
                    ? ((rect.right - mv.clientX) / rect.width) * 100
                    : ((mv.clientX - rect.left) / rect.width) * 100;
                  latest = Math.max(15, Math.min(85, Math.round(pct)));
                  setDragMediaWidth(latest);
                };
                const onUp = () => {
                  window.removeEventListener('mousemove', onMove);
                  window.removeEventListener('mouseup', onUp);
                  setDragMediaWidth(null);
                  onUpdateContent(block.id, { mediaWidth: latest });
                };
                window.addEventListener('mousemove', onMove);
                window.addEventListener('mouseup', onUp);
              }}
              title="Drag to resize media width split"
              className={`hidden cpe-md:flex items-center justify-center absolute top-2 bottom-2 w-2 rounded-full cursor-ew-resize z-20 transition-opacity ${
                selectedBlockId === block.id ? 'opacity-100 bg-[#3858e9]/75' : 'opacity-0 group-hover/mt:opacity-80 bg-slate-400/70 hover:bg-[#3858e9]'
              }`}
            >
              <span className="w-0.5 h-6 rounded-full bg-white/90" />
            </span>
          )}
        </div>
      );
    }

    case 'VIDEO': {
      const safeVideo = getMediaUrl(c.url);
      const safePoster = getMediaUrl(c.posterUrl);
      const tracks: { id?: string; src?: string; label?: string; srcLang?: string; kind?: string }[] =
        Array.isArray(c.tracks) ? c.tracks : [];
      const dimWidth = block.styles?.dimensions?.width;
      const dimHeight = block.styles?.dimensions?.minHeight;
      if (!safeVideo) {
        return (
          <div
            style={{ minHeight: dimHeight || '176px' }}
            className="w-full h-full rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 flex flex-col items-center justify-center text-center space-y-2"
          >
            <VideoIcon className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-600">Video Block</p>
            <p className="text-[11px] text-slate-400">Upload or pick a video, or paste an MP4/WebM URL in the Block Inspector.</p>
            {onOpenMediaLibrary && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenMediaLibrary(block.id);
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
              >
                Open Media Library
              </button>
            )}
          </div>
        );
      }

      const resolvedVidWidth = c.width || dimWidth || '100%';
      const resolvedVidHeight = c.height || dimHeight || undefined;

      return (
        <figure className="space-y-1.5 w-full h-full" onClick={(e) => e.stopPropagation()}>
          <div
            className="relative block w-full max-w-full"
            style={{
              width: resolvedVidWidth,
              height: resolvedVidHeight,
            }}
          >
            <video
              src={safeVideo}
              poster={safePoster || undefined}
              controls
              muted={Boolean(c.muted)}
              loop={Boolean(c.loop)}
              playsInline={c.playsInline !== false}
              preload={getPreloadValue(c.preload) || 'metadata'}
              style={{
                width: '100%',
                height: resolvedVidHeight ? '100%' : undefined,
                maxHeight: resolvedVidHeight ? 'none' : '420px',
              }}
              className="rounded-xl bg-black block object-cover"
            >
              {tracks
                .filter((t) => t && getMediaUrl(t.src))
                .map((t, idx) => (
                  <track
                    key={t.id || idx}
                    src={getMediaUrl(t.src)}
                    label={t.label || `Track ${idx + 1}`}
                    srcLang={t.srcLang || undefined}
                    kind={normalizeVideoTrackKind(t.kind, t.srcLang)}
                  />
                ))}
            </video>
            {selectedBlockId === block.id && !block.isLocked && (
              <>
                <span
                  role="slider"
                  aria-label="Resize video width"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onUpdateContent(block.id, { width: undefined });
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const box = e.currentTarget.parentElement;
                    if (!box) return;
                    const startX = e.clientX;
                    const startW = box.getBoundingClientRect().width || 320;
                    let latest = Math.round(startW);
                    const onMove = (mv: MouseEvent) => {
                      latest = Math.max(180, Math.min(1200, Math.round(startW + (mv.clientX - startX))));
                      box.style.width = `${latest}px`;
                    };
                    const onUp = () => {
                      window.removeEventListener('mousemove', onMove);
                      window.removeEventListener('mouseup', onUp);
                      onUpdateContent(block.id, { width: `${latest}px` });
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                  }}
                  title="Drag to resize video width (double-click to reset)"
                  className="absolute top-1/2 -right-2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ew-resize z-20"
                />
                <span
                  role="slider"
                  aria-label="Resize video height"
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onUpdateContent(block.id, { height: undefined });
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const box = e.currentTarget.parentElement;
                    if (!box) return;
                    const startY = e.clientY;
                    const startH = box.getBoundingClientRect().height || 240;
                    let latest = Math.round(startH);
                    const onMove = (mv: MouseEvent) => {
                      latest = Math.max(140, Math.min(720, Math.round(startH + (mv.clientY - startY))));
                      box.style.height = `${latest}px`;
                    };
                    const onUp = () => {
                      window.removeEventListener('mousemove', onMove);
                      window.removeEventListener('mouseup', onUp);
                      onUpdateContent(block.id, { height: `${latest}px` });
                    };
                    window.addEventListener('mousemove', onMove);
                    window.addEventListener('mouseup', onUp);
                  }}
                  title="Drag to resize video height (double-click to reset)"
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-[#3858e9] shadow cursor-ns-resize z-20"
                />
              </>
            )}
          </div>
          {renderCaptionEditor(block, true)}
        </figure>
      );
    }

    case 'AUDIO': {
      const safeAudio = getMediaUrl(c.url);
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Volume2 className="w-4 h-4 text-blue-600" />
            <span>{c.caption || 'Audio Recording'}</span>
          </div>
          {safeAudio ? (
            <audio
              src={safeAudio}
              controls
              loop={Boolean(c.loop)}
              preload={getPreloadValue(c.preload) || 'metadata'}
              className="w-full"
            />
          ) : (
            <div className="text-[11px] text-slate-400">Set an audio file in the Block Inspector.</div>
          )}
          {renderCaptionEditor(block, true)}
        </div>
      );
    }

    case 'FILE': {
      const safeFile = getMediaUrl(c.url);
      const hasFile = Boolean(safeFile);
      const showPdf = Boolean(c.pdfEmbed && isPdfUrl(safeFile));
      return (
        <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
          <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <FileDown className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-800">
                  <RichTextEditable
                    blockId={`${block.id}-file-label`}
                    tagName="span"
                    richText={c.labelHtml}
                    plainText={c.label || ''}
                    placeholder="File title"
                    disabled={block.isLocked}
                    onChange={(richText, text) =>
                      onUpdateContent(block.id, { labelHtml: richText, label: text })
                    }
                    className="inline-block rounded px-1 -mx-1 focus:ring-2 focus:ring-blue-400/40"
                  />
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {hasFile ? safeFile : 'Attach PDF / Document in Inspector'}
                </div>
              </div>
            </div>
            {c.showDownloadButton !== false && (
              <a
                href={hasFile ? safeFile : '#'}
                target={hasFile && c.openInNewTab ? '_blank' : undefined}
                rel={hasFile ? 'noopener noreferrer' : undefined}
                onClick={(e) => e.preventDefault()}
                style={{
                  backgroundColor: globalStyles?.palette?.primary || '#1d4ed8',
                  color: '#ffffff',
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-bold shrink-0"
              >
                Download
              </a>
            )}
          </div>
          {showPdf && (
            <div
              className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-[11px] text-slate-500"
              style={{ minHeight: `${Math.max(120, Number(c.pdfHeight || 600) / 3)}px` }}
            >
              PDF inline preview (public height: {Number(c.pdfHeight || 600)}px)
            </div>
          )}
        </div>
      );
    }

    case 'ICON': {
      const align = block.styles?.typography?.textAlign || 'left';
      const justify = align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start';
      const iconColor = block.styles?.color?.text || globalStyles?.palette?.primary || '#1d4ed8';
      const rotate = Number(c.rotate || 0);
      const flipH = Boolean(c.flipHorizontal);
      const flipV = Boolean(c.flipVertical);
      const label = String(c.label || '');
      const selected = selectedBlockId === block.id;

      return (
        <div className={`flex ${justify} relative`} onClick={(e) => e.stopPropagation()}>
          <span
            role={label ? 'img' : undefined}
            aria-label={label || undefined}
            aria-hidden={!label ? true : undefined}
            className="inline-flex items-center justify-center p-2 rounded-xl"
            style={{
              transform: `rotate(${rotate}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})`,
            }}
          >
            {renderCustomIcon(c.iconName || 'Sparkles', Number(c.size || 36), iconColor)}
          </span>
          {selected && !block.isLocked && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIconLibraryOpen(true);
              }}
              className="absolute top-0 right-0 px-2 py-1 rounded-md bg-slate-900 text-white text-[10px] font-semibold shadow"
            >
              Replace Icon
            </button>
          )}
          {iconLibraryOpen && (
            <div
              className="fixed inset-0 z-[70] bg-slate-950/55 flex items-center justify-center p-4"
              onClick={(e) => {
                e.stopPropagation();
                setIconLibraryOpen(false);
              }}
            >
              <div
                className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 space-y-3"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">Icon Library</span>
                  <button
                    type="button"
                    onClick={() => setIconLibraryOpen(false)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    Close
                  </button>
                </div>
                <CustomIconPicker
                  value={c.iconName || 'Sparkles'}
                  onChange={(iconName) => {
                    onUpdateContent(block.id, { iconName });
                    setIconLibraryOpen(false);
                  }}
                />
              </div>
            </div>
          )}
        </div>
      );
    }

    case 'PLAYLIST': {
      const tracks = Array.isArray(c.tracks) ? c.tracks : [];
      return (
        <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
          <PlaylistPlayer
            tracks={tracks}
            playOrder={c.playOrder === 'shuffle' ? 'shuffle' : 'sequential'}
            showImages={c.showImages !== false}
            showArtist={c.showArtist !== false}
            showTrackNumbers={c.showTrackNumbers !== false}
            showTrackLength={c.showTrackLength !== false}
            waveformStyle={c.waveformStyle === 'line' || c.waveformStyle === 'blocks' ? c.waveformStyle : 'bars'}
            waveformColor={c.waveformColor}
            waveformBg={c.waveformBg}
          />
        </div>
      );
    }

    default:
      return null;
  }
};
