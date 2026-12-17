import React, { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Award,
  Trophy,
  Building2,
  MapPin,
  ShieldCheck,
  Users,
  Globe,
  Sparkles,
  Lightbulb,
  Rocket,
  Zap,
  TrendingUp,
  Briefcase,
  Target,
  CheckCircle2,
  Layers,
  Cpu,
  Code,
  Star,
  Calendar,
  Clock,
  Mail,
  Phone,
  FileText,
  Search,
  Bell,
  Megaphone,
  Info,
  HelpCircle,
  Heart,
  LucideIcon,
} from 'lucide-react';

export interface CustomIconOption {
  name: string;
  label: string;
  category: string;
  icon: LucideIcon;
}

export const CUSTOM_EDITOR_ICONS: CustomIconOption[] = [
  { name: 'GraduationCap', label: 'Graduation', category: 'Education', icon: GraduationCap },
  { name: 'BookOpen', label: 'Curriculum', category: 'Education', icon: BookOpen },
  { name: 'Award', label: 'Award', category: 'Education', icon: Award },
  { name: 'Trophy', label: 'Trophy', category: 'Education', icon: Trophy },
  { name: 'Building2', label: 'Campus', category: 'Education', icon: Building2 },
  { name: 'Users', label: 'Community', category: 'Education', icon: Users },
  { name: 'Briefcase', label: 'Careers', category: 'Education', icon: Briefcase },
  { name: 'Lightbulb', label: 'Innovation', category: 'Education', icon: Lightbulb },
  { name: 'Cpu', label: 'Engineering', category: 'Tech', icon: Cpu },
  { name: 'Code', label: 'Computing', category: 'Tech', icon: Code },
  { name: 'Globe', label: 'Global', category: 'General', icon: Globe },
  { name: 'Sparkles', label: 'Highlight', category: 'General', icon: Sparkles },
  { name: 'Rocket', label: 'Launch', category: 'General', icon: Rocket },
  { name: 'Zap', label: 'Fast', category: 'General', icon: Zap },
  { name: 'Target', label: 'Mission', category: 'General', icon: Target },
  { name: 'TrendingUp', label: 'Growth', category: 'General', icon: TrendingUp },
  { name: 'CheckCircle2', label: 'Verified', category: 'General', icon: CheckCircle2 },
  { name: 'ShieldCheck', label: 'Trust', category: 'General', icon: ShieldCheck },
  { name: 'Layers', label: 'Structure', category: 'General', icon: Layers },
  { name: 'Star', label: 'Featured', category: 'General', icon: Star },
  { name: 'Heart', label: 'Care', category: 'General', icon: Heart },
  { name: 'MapPin', label: 'Location', category: 'Contact', icon: MapPin },
  { name: 'Calendar', label: 'Dates', category: 'Contact', icon: Calendar },
  { name: 'Clock', label: 'Hours', category: 'Contact', icon: Clock },
  { name: 'Mail', label: 'Email', category: 'Contact', icon: Mail },
  { name: 'Phone', label: 'Phone', category: 'Contact', icon: Phone },
  { name: 'FileText', label: 'Document', category: 'UI', icon: FileText },
  { name: 'Bell', label: 'Notice', category: 'UI', icon: Bell },
  { name: 'Megaphone', label: 'Announcement', category: 'UI', icon: Megaphone },
  { name: 'Info', label: 'Info', category: 'UI', icon: Info },
  { name: 'HelpCircle', label: 'FAQ', category: 'UI', icon: HelpCircle },
  { name: 'Search', label: 'Search', category: 'UI', icon: Search },
];

export const renderCustomIcon = (
  iconName?: string,
  size = 32,
  color?: string
): React.ReactNode => {
  const found = CUSTOM_EDITOR_ICONS.find((i) => i.name === iconName) || CUSTOM_EDITOR_ICONS[0];
  const IconComp = found.icon;
  return <IconComp size={size} style={color ? { color } : undefined} />;
};

interface CustomIconPickerProps {
  value?: string;
  onChange: (iconName: string) => void;
}

export const CustomIconPicker: React.FC<CustomIconPickerProps> = ({ value = 'Sparkles', onChange }) => {
  const [query, setQuery] = useState('');

  const filtered = CUSTOM_EDITOR_ICONS.filter(
    (item) =>
      !query.trim() ||
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-2">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter icons..."
        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 outline-none focus:border-blue-500"
      />
      <div className="grid grid-cols-6 gap-1.5 max-h-40 overflow-y-auto p-1 border border-slate-200 rounded-xl bg-slate-50">
        {filtered.map((item) => {
          const IconComp = item.icon;
          const active = value === item.name;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => onChange(item.name)}
              title={`${item.label} (${item.category})`}
              className={`p-2 rounded-lg flex items-center justify-center transition ${
                active ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-blue-50'
              }`}
            >
              <IconComp className="w-4 h-4" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
