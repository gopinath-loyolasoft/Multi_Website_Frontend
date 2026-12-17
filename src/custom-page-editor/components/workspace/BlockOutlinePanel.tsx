import React from 'react';
import { Clock, FileText, Hash, AlignLeft, Layers } from 'lucide-react';
import { EditorBlock } from '../../types/customPageEditor.types';
import { countTotalBlocks } from '../../utils/blockTree';

interface BlockOutlinePanelProps {
  blocks: EditorBlock[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
}

interface OutlineStats {
  words: number;
  characters: number;
  headings: { id: string; level: number; text: string }[];
}

const collectOutlineStats = (blocks: EditorBlock[]): OutlineStats => {
  let textBuffer = '';
  const headings: { id: string; level: number; text: string }[] = [];

  const walk = (list: EditorBlock[]) => {
    for (const block of list) {
      const c = block.content || {};
      if (block.type === 'HEADING') {
        const headingText = String(c.text || '').trim() || '(Untitled heading)';
        headings.push({
          id: block.id,
          level: Math.min(6, Math.max(1, Number(c.level || 2))),
          text: headingText,
        });
        textBuffer += ` ${headingText}`;
      } else if (typeof c.text === 'string' && c.text.trim()) {
        textBuffer += ` ${c.text}`;
      } else if (Array.isArray(c.items)) {
        textBuffer += ` ${c.items.join(' ')}`;
      } else if (typeof c.html === 'string' && c.html.trim()) {
        textBuffer += ` ${c.html.replace(/<[^>]+>/g, ' ')}`;
      }

      if (block.children?.length) {
        walk(block.children);
      }
    }
  };

  walk(blocks);
  const clean = textBuffer.trim();
  const words = clean ? clean.split(/\s+/).filter(Boolean).length : 0;
  const characters = clean.length;

  return { words, characters, headings };
};

export const BlockOutlinePanel: React.FC<BlockOutlinePanelProps> = ({
  blocks,
  selectedBlockId,
  onSelectBlock,
}) => {
  const { words, characters, headings } = collectOutlineStats(blocks);
  const totalBlocks = countTotalBlocks(blocks);
  const readingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 200)) : 0;

  return (
    <div className="p-3 space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-1.5">
        <div className="p-2.5 rounded-lg bg-[#f9f9f9] border border-[#e0e0e0] text-center">
          <AlignLeft className="w-3.5 h-3.5 text-[#3858e9] mx-auto mb-1" />
          <div className="font-bold text-sm text-[#1e1e1e]">{words}</div>
          <div className="text-[10px] text-[#757575]">Words</div>
        </div>
        <div className="p-2.5 rounded-lg bg-[#f9f9f9] border border-[#e0e0e0] text-center">
          <Hash className="w-3.5 h-3.5 text-[#3858e9] mx-auto mb-1" />
          <div className="font-bold text-sm text-[#1e1e1e]">{characters}</div>
          <div className="text-[10px] text-[#757575]">Characters</div>
        </div>
        <div className="p-2.5 rounded-lg bg-[#f9f9f9] border border-[#e0e0e0] text-center">
          <Layers className="w-3.5 h-3.5 text-[#3858e9] mx-auto mb-1" />
          <div className="font-bold text-sm text-[#1e1e1e]">{totalBlocks}</div>
          <div className="text-[10px] text-[#757575]">Blocks</div>
        </div>
        <div className="p-2.5 rounded-lg bg-[#f9f9f9] border border-[#e0e0e0] text-center">
          <Clock className="w-3.5 h-3.5 text-emerald-600 mx-auto mb-1" />
          <div className="font-bold text-sm text-[#1e1e1e]">{readingMinutes}m</div>
          <div className="text-[10px] text-[#757575]">Read Time</div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1">
          Document Heading Outline ({headings.length})
        </div>
        {headings.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-center text-[11px] text-slate-400">
            <FileText className="w-4 h-4 mx-auto mb-1 text-slate-300" />
            Add Heading blocks (H1–H6) to build a structural outline.
          </div>
        ) : (
          <div className="space-y-0.5">
            {headings.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => onSelectBlock(h.id)}
                style={{ paddingLeft: `${8 + (h.level - 1) * 12}px` }}
                className={`w-full pr-2 py-1.5 rounded-lg text-left flex items-center gap-2 transition ${
                  selectedBlockId === h.id
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span
                  className={`text-[9px] font-bold px-1 rounded shrink-0 ${
                    selectedBlockId === h.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  H{h.level}
                </span>
                <span className="truncate font-medium">{h.text}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
