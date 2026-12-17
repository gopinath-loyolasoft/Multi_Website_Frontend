import React, { useState } from 'react';
import { EditorBlock } from '../../types/customPageEditor.types';

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

interface BlockBoundingControlsProps {
  block: EditorBlock;
  onUpdateBlock: (id: string, partial: Partial<EditorBlock>) => void;
}

export const BlockBoundingControls: React.FC<BlockBoundingControlsProps> = ({
  block,
  onUpdateBlock,
}) => {
  const [liveHud, setLiveHud] = useState<{ w?: string; h?: string } | null>(null);
  const pos = block.styles?.position;
  const dims = block.styles?.dimensions;
  const isFloating = pos?.mode === 'floating';

  const commitDimensions = (patch: {
    width?: string | undefined;
    minHeight?: string | undefined;
    marginLeft?: string;
    marginRight?: string;
    posX?: number;
    posY?: number;
  }) => {
    const nextDims = { ...dims };
    if ('width' in patch) {
      if (patch.width === undefined) delete nextDims.width;
      else nextDims.width = patch.width;
    }
    if ('minHeight' in patch) {
      if (patch.minHeight === undefined) delete nextDims.minHeight;
      else nextDims.minHeight = patch.minHeight;
    }
    if (patch.marginLeft !== undefined || patch.marginRight !== undefined) {
      nextDims.margin = {
        ...dims?.margin,
        ...(patch.marginLeft !== undefined ? { left: patch.marginLeft } : {}),
        ...(patch.marginRight !== undefined ? { right: patch.marginRight } : {}),
      };
    }

    onUpdateBlock(block.id, {
      styles: {
        ...block.styles,
        dimensions: nextDims,
        ...(patch.posX !== undefined || patch.posY !== undefined
          ? {
              position: {
                ...pos,
                ...(patch.posX !== undefined ? { posX: patch.posX } : {}),
                ...(patch.posY !== undefined ? { posY: patch.posY } : {}),
              },
            }
          : {}),
      },
    });
  };

  const startResize = (e: React.MouseEvent, direction: ResizeDir) => {
    e.preventDefault();
    e.stopPropagation();
    const wrapper = (e.currentTarget as HTMLElement).parentElement;
    if (!wrapper) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const parentWidth = wrapper.parentElement?.clientWidth || 800;
    const rect = wrapper.getBoundingClientRect();
    const initialW = rect.width || 320;
    const initialH = rect.height || 48;
    const initialLeft = pos?.posX ?? (wrapper.offsetLeft || 40);
    const initialTop = pos?.posY ?? (wrapper.offsetTop || 40);

    const computeNext = (clientX: number, clientY: number) => {
      const dx = clientX - startX;
      const dy = clientY - startY;

      let newW = initialW;
      let newH = initialH;
      let newX = initialLeft;
      let newY = initialTop;

      if (direction.includes('e')) {
        const maxEastW = isFloating ? Math.max(96, parentWidth - initialLeft) : parentWidth;
        newW = Math.min(maxEastW, Math.max(96, initialW + dx));
      }
      if (direction.includes('w')) {
        if (isFloating) {
          const rightEdge = initialLeft + initialW;
          const maxLeft = Math.max(0, rightEdge - 96);
          newX = Math.min(maxLeft, Math.max(0, initialLeft + dx));
          newW = Math.max(96, rightEdge - newX);
        } else {
          newW = Math.min(parentWidth, Math.max(96, initialW - dx));
        }
      }
      if (direction.includes('s')) newH = Math.max(36, initialH + dy);
      if (direction.includes('n')) {
        if (isFloating) {
          const bottomEdge = initialTop + initialH;
          const maxTop = Math.max(0, bottomEdge - 36);
          newY = Math.min(maxTop, Math.max(0, initialTop + dy));
          newH = Math.max(36, bottomEdge - newY);
        } else {
          newH = Math.max(36, initialH - dy);
        }
      }

      if (isFloating) {
        return {
          wStr: `${Math.round(newW)}px`,
          hStr: `${Math.round(newH)}px`,
          x: Math.round(newX),
          y: Math.round(newY),
        };
      }

      const ratio = Math.min(100, Math.max(20, (newW / parentWidth) * 100));
      let snappedW = `${Math.round(ratio)}%`;
      if (Math.abs(ratio - 100) < 4) snappedW = '100%';
      else if (Math.abs(ratio - 75) < 3.5) snappedW = '75%';
      else if (Math.abs(ratio - 50) < 3.5) snappedW = '50%';
      else if (Math.abs(ratio - 33.33) < 3.5) snappedW = '33.333%';
      else if (Math.abs(ratio - 25) < 3.5) snappedW = '25%';

      return {
        wStr: snappedW,
        hStr: `${Math.round(newH)}px`,
        x: undefined as number | undefined,
        y: undefined as number | undefined,
      };
    };

    const onMove = (mv: MouseEvent) => {
      const next = computeNext(mv.clientX, mv.clientY);
      if (direction.includes('e') || direction.includes('w')) {
        wrapper.style.width = next.wStr;
        if (!isFloating) {
          if (direction.includes('e') && !direction.includes('w')) {
            wrapper.style.marginLeft = '0px';
            wrapper.style.marginRight = 'auto';
          } else if (direction.includes('w') && !direction.includes('e')) {
            wrapper.style.marginLeft = 'auto';
            wrapper.style.marginRight = '0px';
          }
        }
      }
      if (direction.includes('n') || direction.includes('s')) {
        wrapper.style.minHeight = next.hStr;
      }
      if (isFloating && next.x !== undefined && direction.includes('w')) {
        wrapper.style.left = `${next.x}px`;
      }
      if (isFloating && next.y !== undefined && direction.includes('n')) {
        wrapper.style.top = `${next.y}px`;
      }
      setLiveHud({
        w: direction.includes('e') || direction.includes('w') ? next.wStr : dims?.width || '100%',
        h: direction.includes('n') || direction.includes('s') ? next.hStr : dims?.minHeight || 'Auto',
      });
    };

    const onUp = (up: MouseEvent) => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      const final = computeNext(up.clientX, up.clientY);
      setLiveHud(null);
      commitDimensions({
        ...(direction.includes('e') || direction.includes('w') ? { width: final.wStr } : {}),
        ...(direction.includes('n') || direction.includes('s') ? { minHeight: final.hStr } : {}),
        ...(!isFloating && direction.includes('e') && !direction.includes('w')
          ? { marginLeft: '0px', marginRight: 'auto' }
          : {}),
        ...(!isFloating && direction.includes('w') && !direction.includes('e')
          ? { marginLeft: 'auto', marginRight: '0px' }
          : {}),
        ...(isFloating && final.x !== undefined && direction.includes('w') ? { posX: final.x } : {}),
        ...(isFloating && final.y !== undefined && direction.includes('n') ? { posY: final.y } : {}),
      });
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const resetAxis = (e: React.MouseEvent, axis: 'w' | 'h' | 'both') => {
    e.stopPropagation();
    if (axis === 'w') commitDimensions({ width: undefined });
    else if (axis === 'h') commitDimensions({ minHeight: undefined });
    else commitDimensions({ width: undefined, minHeight: undefined });
  };

  const handleCls =
    'w-3 h-3 bg-white border-2 border-blue-600 rounded-sm z-40 shadow-sm hover:scale-125 transition';

  return (
    <>
      <div
        role="slider"
        aria-label="Resize top-left"
        onDoubleClick={(e) => resetAxis(e, 'both')}
        onMouseDown={(e) => startResize(e, 'nw')}
        className={`absolute -top-1.5 -left-1.5 cursor-nwse-resize ${handleCls}`}
        title="Resize Top-Left (double-click to reset)"
      />
      <div
        role="slider"
        aria-label="Resize top height"
        onDoubleClick={(e) => resetAxis(e, 'h')}
        onMouseDown={(e) => startResize(e, 'n')}
        className={`absolute -top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize ${handleCls}`}
        title="Resize Height (Top)"
      />
      <div
        role="slider"
        aria-label="Resize top-right"
        onDoubleClick={(e) => resetAxis(e, 'both')}
        onMouseDown={(e) => startResize(e, 'ne')}
        className={`absolute -top-1.5 -right-1.5 cursor-nesw-resize ${handleCls}`}
        title="Resize Top-Right (double-click to reset)"
      />
      <div
        role="slider"
        aria-label="Resize right width"
        onDoubleClick={(e) => resetAxis(e, 'w')}
        onMouseDown={(e) => startResize(e, 'e')}
        className={`absolute top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize ${handleCls}`}
        title="Resize Width (Right)"
      />
      <div
        role="slider"
        aria-label="Resize bottom-right corner"
        onDoubleClick={(e) => resetAxis(e, 'both')}
        onMouseDown={(e) => startResize(e, 'se')}
        className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-blue-600 border-2 border-white rounded-sm cursor-nwse-resize z-40 shadow-sm hover:scale-125 transition"
        title="Resize Width & Height (double-click to reset)"
      />
      <div
        role="slider"
        aria-label="Resize bottom height"
        onDoubleClick={(e) => resetAxis(e, 'h')}
        onMouseDown={(e) => startResize(e, 's')}
        className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize ${handleCls}`}
        title="Resize Height (Bottom)"
      />
      <div
        role="slider"
        aria-label="Resize bottom-left"
        onDoubleClick={(e) => resetAxis(e, 'both')}
        onMouseDown={(e) => startResize(e, 'sw')}
        className={`absolute -bottom-1.5 -left-1.5 cursor-nesw-resize ${handleCls}`}
        title="Resize Bottom-Left (double-click to reset)"
      />
      <div
        role="slider"
        aria-label="Resize left width"
        onDoubleClick={(e) => resetAxis(e, 'w')}
        onMouseDown={(e) => startResize(e, 'w')}
        className={`absolute top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize ${handleCls}`}
        title="Resize Width (Left)"
      />

      {/* Live Dimension & Coordinate HUD Badge */}
      <div className="absolute -bottom-6 left-1 z-40 flex items-center gap-1.5 bg-slate-900/95 text-white text-[9px] font-mono px-2 py-0.5 rounded-md shadow-lg border border-slate-700 select-none pointer-events-none whitespace-nowrap">
        {isFloating && (
          <>
            <span className="text-slate-400">X:</span>
            <span className="text-yellow-400 font-bold">{pos?.posX ?? 40}px</span>
            <span className="text-slate-400">Y:</span>
            <span className="text-yellow-400 font-bold">{pos?.posY ?? 40}px</span>
            <span className="text-slate-600">|</span>
          </>
        )}
        <span className="text-slate-400">W:</span>
        <span className="text-blue-300 font-bold">{liveHud?.w || dims?.width || '100%'}</span>
        <span className="text-slate-400">H:</span>
        <span className="text-emerald-300 font-bold">{liveHud?.h || dims?.minHeight || 'Auto'}</span>
      </div>
    </>
  );
};
