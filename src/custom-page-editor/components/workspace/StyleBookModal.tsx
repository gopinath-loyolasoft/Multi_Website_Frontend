import React, { useState } from 'react';
import { BookOpen, Sparkles, X } from 'lucide-react';
import { CustomPageStyles, EditorBlock, EditorBlockType } from '../../types/customPageEditor.types';
import { PublicBlockRenderer } from '../../renderer/PublicBlockRenderer';
import { buildGlobalCssVariables, SiteStylesInjector } from '../../renderer/SiteStylesInjector';

interface StyleBookModalProps {
  open: boolean;
  globalStyles: CustomPageStyles | null;
  onSelectBlockType?: (blockType: EditorBlockType) => void;
  onClose: () => void;
}

const SAMPLE_BLOCKS: { label: string; category: string; block: EditorBlock }[] = [
  {
    label: 'Heading (H2)',
    category: 'Typography',
    block: {
      id: 'sb-heading',
      type: 'HEADING',
      content: { level: 2, text: 'Welcome to Academic Excellence & Innovation' },
      styles: {},
    },
  },
  {
    label: 'Paragraph Text',
    category: 'Typography',
    block: {
      id: 'sb-paragraph',
      type: 'PARAGRAPH',
      content: {
        text: 'Body copy automatically inherits your active typography, line height, palette text color, and any block-level defaults configured under Blocks.',
      },
      styles: {},
    },
  },
  {
    label: 'Quote Callout',
    category: 'Typography',
    block: {
      id: 'sb-quote',
      type: 'QUOTE',
      content: {
        text: 'Education is the passport to the future, preparing learners for leadership and service.',
        citation: 'College Chancellor',
      },
      styles: {},
    },
  },
  {
    label: 'Primary Button',
    category: 'Actions',
    block: {
      id: 'sb-button',
      type: 'BUTTON',
      content: { text: 'Apply for Admissions 2027', url: '#apply', variant: 'primary' },
      styles: {},
    },
  },
  {
    label: 'Group Surface Card',
    category: 'Design & Layout',
    block: {
      id: 'sb-group',
      type: 'GROUP',
      content: {},
      styles: {
        color: { background: '#f8fafc' },
        dimensions: { padding: { top: '16px', right: '16px', bottom: '16px', left: '16px' } },
        border: { radius: '12px', width: '1px', style: 'solid', color: '#e2e8f0' },
      },
      children: [
        {
          id: 'sb-group-p',
          type: 'PARAGRAPH',
          content: { text: 'Nested blocks inside Group containers inherit block spacing and surface tokens.' },
          styles: {},
        },
      ],
    },
  },
  {
    label: 'Separator Divider',
    category: 'Design & Layout',
    block: {
      id: 'sb-separator',
      type: 'SEPARATOR',
      content: { style: 'solid', width: 'wide' },
      styles: {},
    },
  },
  {
    label: 'Query Loop Cards',
    category: 'Theme & Dynamic',
    block: {
      id: 'sb-query',
      type: 'QUERY_LOOP',
      content: {
        columns: 2,
        sourceMode: 'custom',
        layoutMode: 'grid',
        showDate: true,
        showImage: false,
        items: [
          { title: 'Research & Innovation Hub', date: 'Featured', excerpt: 'State-of-the-art laboratories across AI and Biotech.', linkUrl: '#' },
          { title: 'Campus Scholarships', date: 'Open Now', excerpt: 'Merit and need-based tuition support programs.', linkUrl: '#' },
        ],
      },
      styles: {},
    },
  },
];

export const StyleBookModal: React.FC<StyleBookModalProps> = ({
  open,
  globalStyles,
  onSelectBlockType,
  onClose,
}) => {
  const [filterCat, setFilterCat] = useState<string>('ALL');
  if (!open) return null;

  const categories = ['ALL', ...Array.from(new Set(SAMPLE_BLOCKS.map((s) => s.category)))];
  const visibleSamples =
    filterCat === 'ALL' ? SAMPLE_BLOCKS : SAMPLE_BLOCKS.filter((s) => s.category === filterCat);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[88vh] rounded-2xl bg-white border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Site Editor Style Book</h3>
              <p className="text-[11px] text-slate-500">
                Live specimen preview of how Global Styles and Block Defaults render across blocks.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-2.5 border-b border-slate-200 bg-white flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                filterCat === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div
          style={buildGlobalCssVariables(globalStyles)}
          className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/70"
        >
          <SiteStylesInjector globalStyles={globalStyles} />
          {visibleSamples.map((sample) => (
            <div
              key={sample.block.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">{sample.label}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                    {sample.block.type}
                  </span>
                </div>
                {onSelectBlockType && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBlockType(sample.block.type);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    <Sparkles className="w-3 h-3" /> Customize Global Default
                  </button>
                )}
              </div>
              <PublicBlockRenderer block={sample.block} globalStyles={globalStyles} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
