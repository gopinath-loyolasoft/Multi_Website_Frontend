import React from 'react';
import {
  AlignLeft,
  Archive,
  BookOpen,
  BoxSelect,
  Braces,
  CalendarDays,
  ChevronDown,
  ChevronDownSquare,
  ChevronRight,
  Code2,
  Columns2,
  Columns3,
  Feather,
  FileCode2,
  FileDown,
  Files,
  FileText,
  FolderTree,
  Globe,
  GraduationCap,
  Home,
  Link2,
  LogIn,
  MessageSquare,
  Music,
  PanelTop,
  SlidersHorizontal,
  Timer,
  User,
  Heading,
  Image as ImageIcon,
  ImagePlus,
  Images,
  LayoutGrid,
  LayoutTemplate,
  List,
  ListCollapse,
  Menu,
  Minus,
  MousePointerClick,
  MoveVertical,
  PanelLeft,
  Quote,
  Rows3,
  Rss,
  Scissors,
  Search,
  Share2,
  Sigma,
  Sparkles,
  SplitSquareHorizontal,
  SquareArrowOutUpRight,
  Table,
  Tag,
  Tags,
  Type,
  Video,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { BlockCatalogEntry } from '../../constants/blockCatalog';
import { EditorBlock } from '../../types/customPageEditor.types';
import { PublicBlockRenderer } from '../../renderer/PublicBlockRenderer';

const ICON_MAP: Record<string, LucideIcon> = {
  AlignLeft,
  Archive,
  BookOpen,
  BoxSelect,
  Braces,
  CalendarDays,
  ChevronDown,
  ChevronDownSquare,
  ChevronRight,
  Code2,
  Columns2,
  Columns3,
  Feather,
  FileCode2,
  FileDown,
  Files,
  FileText,
  FolderTree,
  Globe,
  GraduationCap,
  Home,
  Link2,
  LogIn,
  MessageSquare,
  Music,
  PanelTop,
  SlidersHorizontal,
  Timer,
  User,
  X,
  Heading,
  Image: ImageIcon,
  ImagePlus,
  Images,
  LayoutGrid,
  LayoutTemplate,
  List,
  ListCollapse,
  Menu,
  Minus,
  MousePointerClick,
  MoveVertical,
  PanelLeft,
  Quote,
  Rows3,
  Rss,
  Scissors,
  Search,
  Share2,
  Sigma,
  Sparkles,
  SplitSquareHorizontal,
  SquareArrowOutUpRight,
  Table,
  Tag,
  Tags,
  Type,
  Video,
  Volume2,
};

export const BlockCatalogIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  const Icon = ICON_MAP[name] || Sparkles;
  return <Icon className={className} />;
};

export const BlockMiniPreview: React.FC<{ entry: BlockCatalogEntry }> = ({ entry }) => {
  const t = entry.type;

  const renderGraphic = () => {
    switch (t) {
      case 'HEADING':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-3">
            <div className="text-sm font-extrabold text-slate-900">Code is Poetry</div>
          </div>
        );
      case 'TEXT_BLOCK':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2.5 text-[10px] leading-relaxed text-slate-700">
            Double click to edit text field with custom font, size &amp; color.
          </div>
        );
      case 'PARAGRAPH':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2.5 text-[10px] leading-relaxed text-slate-600">
            Start with the basic building block of all narrative content across your college site pages.
          </div>
        );
      case 'QUOTE':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2.5">
            <div className="border-l-2 border-slate-800 pl-2 text-[10px] italic text-slate-700">
              In quoting others, we cite ourselves.
            </div>
            <div className="text-[9px] text-slate-400 pl-2 mt-1">— Julio Cortázar</div>
          </div>
        );
      case 'IMAGE':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2">
            <div className="h-20 rounded bg-gradient-to-br from-sky-200 via-blue-100 to-slate-200 flex items-center justify-center">
              <ImageIcon className="w-7 h-7 text-slate-500" />
            </div>
            <div className="text-[9px] text-slate-400 mt-1 text-center">Sample visual media block</div>
          </div>
        );
      case 'GALLERY':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2 grid grid-cols-2 gap-1.5">
            <div className="h-14 rounded bg-gradient-to-br from-slate-700 to-slate-500 flex items-center justify-center">
              <Images className="w-4 h-4 text-white/80" />
            </div>
            <div className="h-14 rounded bg-gradient-to-br from-sky-700 to-cyan-500 flex items-center justify-center">
              <ImageIcon className="w-4 h-4 text-white/80" />
            </div>
          </div>
        );
      case 'AUDIO':
        return (
          <div className="bg-slate-100 rounded-full border border-slate-200 px-3 py-2 flex items-center gap-2 text-[10px] text-slate-700">
            <Volume2 className="w-3.5 h-3.5 text-slate-700 shrink-0" />
            <span>0:00 / 0:24</span>
            <div className="flex-1 h-1 rounded-full bg-slate-300" />
          </div>
        );
      case 'BUTTON':
      case 'BUTTONS':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-3 flex items-center justify-center gap-2">
            <span className="px-2.5 py-1 rounded bg-slate-900 text-white text-[10px] font-semibold">
              Find out more
            </span>
            {t === 'BUTTONS' && (
              <span className="px-2.5 py-1 rounded bg-slate-800 text-white text-[10px] font-semibold">
                Contact us
              </span>
            )}
          </div>
        );
      case 'COLUMNS':
      case 'GRID':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2 grid grid-cols-3 gap-1.5">
            {[1, 2, 3].map((col) => (
              <div key={col} className="h-12 rounded bg-slate-100 border border-slate-200 p-1 space-y-1">
                <div className="h-2 w-3/4 bg-slate-300 rounded" />
                <div className="h-1.5 w-full bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        );
      case 'FILE':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2.5 flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-600 underline truncate">prospectus_final.pdf</span>
            <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[9px] font-semibold shrink-0">
              Download
            </span>
          </div>
        );
      case 'COVER':
        return (
          <div className="bg-slate-900 rounded-md p-3 text-center text-white space-y-1">
            <div className="text-xs font-extrabold">Campus Hero Banner</div>
            <div className="text-[9px] text-slate-300">Overlay image + headline</div>
          </div>
        );
      case 'MEDIA_TEXT':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2 grid grid-cols-2 gap-2 items-center">
            <div className="h-12 rounded bg-sky-100 flex items-center justify-center">
              <ImageIcon className="w-4 h-4 text-sky-600" />
            </div>
            <div className="space-y-1">
              <div className="h-2 w-4/5 bg-slate-700 rounded" />
              <div className="h-1.5 w-full bg-slate-200 rounded" />
            </div>
          </div>
        );
      case 'VIDEO':
        return (
          <div className="bg-slate-900 rounded-md p-3 h-16 flex flex-col items-center justify-center text-white/85">
            <Video className="w-5 h-5" />
            <span className="text-[9px] mt-0.5">Video Player</span>
          </div>
        );
      case 'LIST':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2.5 text-[10px] text-slate-700 space-y-1">
            <div>• First structured item</div>
            <div>• Second bullet point</div>
          </div>
        );
      case 'CODE':
      case 'PREFORMATTED':
        return (
          <div className="bg-slate-900 rounded-md p-2.5 font-mono text-[9px] text-emerald-300">
            {'<section>Code block</section>'}
          </div>
        );
      case 'ACCORDION':
      case 'DETAILS':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2 space-y-1 text-[10px]">
            <div className="font-bold text-slate-800 flex items-center justify-between">
              <span>Expandable FAQ Item</span>
              <span>▾</span>
            </div>
            <div className="text-[9px] text-slate-400">Hidden details revealed on click</div>
          </div>
        );
      case 'SEPARATOR':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-4 flex items-center justify-center">
            <div className="w-20 h-0.5 bg-slate-700 rounded" />
          </div>
        );
      case 'SPACER':
        return (
          <div className="bg-white rounded-md border border-dashed border-slate-300 p-3 text-center text-[10px] text-slate-400">
            ↕ Vertical Spacer
          </div>
        );
      case 'GROUP':
      case 'ROW':
      case 'STACK':
        return (
          <div className="bg-white rounded-md border border-dashed border-blue-300 p-2 flex gap-1.5">
            <div className="flex-1 h-8 rounded bg-blue-50 border border-blue-100" />
            <div className="flex-1 h-8 rounded bg-blue-50 border border-blue-100" />
          </div>
        );
      case 'TABLE':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-1.5 grid grid-cols-2 gap-1 text-[9px] text-slate-600">
            <div className="bg-slate-100 px-1.5 py-1 rounded font-bold">Course</div>
            <div className="bg-slate-100 px-1.5 py-1 rounded font-bold">Seats</div>
            <div className="px-1.5 py-0.5">B.Sc CS</div>
            <div className="px-1.5 py-0.5">60</div>
          </div>
        );
      case 'SEARCH':
        return (
          <div className="bg-white rounded-md border border-slate-200 p-2 flex items-center gap-1.5 text-[10px] text-slate-400">
            <Search className="w-3 h-3" />
            <span>Search portal...</span>
          </div>
        );
      default:
        return (
          <div className="bg-white rounded-md border border-slate-200 p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <BlockCatalogIcon name={entry.iconName} className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-800 truncate">{entry.label}</div>
              <div className="text-[10px] text-slate-400 truncate">{entry.category} block</div>
            </div>
          </div>
        );
    }
  };

  return <div className="rounded-lg bg-slate-100 p-2 border border-slate-200/80">{renderGraphic()}</div>;
};

export const PatternMiniPreview: React.FC<{ blocks?: EditorBlock[]; heightClass?: string }> = ({
  blocks = [],
  heightClass = 'h-28',
}) => {
  if (!blocks || blocks.length === 0) {
    return (
      <div
        className={`${heightClass} rounded-lg border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-[11px] text-slate-400`}
      >
        Empty pattern
      </div>
    );
  }

  return (
    <div
      className={`${heightClass} relative overflow-hidden rounded-lg border border-slate-200 bg-white pointer-events-none select-none`}
    >
      <div
        style={{ width: '250%', transform: 'scale(0.4)', transformOrigin: 'top left' }}
        className="p-4 space-y-3"
      >
        {blocks.slice(0, 3).map((block) => (
          <PublicBlockRenderer key={block.id} block={block} />
        ))}
      </div>
    </div>
  );
};
