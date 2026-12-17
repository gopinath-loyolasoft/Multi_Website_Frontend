import React from 'react';
import { BlockSemanticElement, CustomDuotoneColors } from '../../types/customPageEditor.types';
import { hexToUnitRgb } from './blockStyleMapper';

export const DuotoneSvgFilter: React.FC<{ blockId: string; duotoneColors?: CustomDuotoneColors }> = ({
  blockId,
  duotoneColors,
}) => {
  if (!duotoneColors?.shadow || !duotoneColors?.highlight) return null;
  const safeId = `cpe-duotone-${blockId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [sr, sg, sb] = hexToUnitRgb(duotoneColors.shadow);
  const [hr, hg, hb] = hexToUnitRgb(duotoneColors.highlight);
  return (
    <svg width="0" height="0" className="sr-only" aria-hidden="true">
      <defs>
        <filter id={safeId} colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0 0 0 1 0"
          />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={`${sr.toFixed(4)} ${hr.toFixed(4)}`} />
            <feFuncG type="table" tableValues={`${sg.toFixed(4)} ${hg.toFixed(4)}`} />
            <feFuncB type="table" tableValues={`${sb.toFixed(4)} ${hb.toFixed(4)}`} />
          </feComponentTransfer>
        </filter>
      </defs>
    </svg>
  );
};

interface SemanticBlockWrapperProps extends React.HTMLAttributes<HTMLElement> {
  element?: BlockSemanticElement;
  blockId: string;
}

export const SemanticBlockWrapper: React.FC<SemanticBlockWrapperProps> = ({
  element,
  blockId,
  children,
  ...rest
}) => {
  const attrs = { ...rest, 'data-cpe-block-id': blockId };
  switch (element) {
    case 'header':
      return <header {...attrs}>{children}</header>;
    case 'main':
      return <main {...attrs}>{children}</main>;
    case 'section':
      return <section {...attrs}>{children}</section>;
    case 'article':
      return <article {...attrs}>{children}</article>;
    case 'aside':
      return <aside {...attrs}>{children}</aside>;
    case 'footer':
      return <footer {...attrs}>{children}</footer>;
    default:
      return <div {...attrs}>{children}</div>;
  }
};
