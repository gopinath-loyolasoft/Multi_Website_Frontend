import React from 'react';
import 'katex/dist/katex.min.css';
import { renderMathToString } from '../../utils/mathRender';

interface MathRendererProps {
  expression: string;
  format?: 'latex' | 'mathml';
  displayMode?: boolean;
  className?: string;
}

export const MathRenderer: React.FC<MathRendererProps> = ({
  expression,
  format = 'latex',
  displayMode = true,
  className = '',
}) => {
  const html = renderMathToString(expression, format, displayMode);
  if (!html) {
    return <span className={`text-slate-400 text-sm ${className}`}>Empty math expression</span>;
  }
  return (
    <span
      className={`cpe-math-render inline-block max-w-full overflow-x-auto ${
        displayMode ? 'block text-center py-1' : ''
      } ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
