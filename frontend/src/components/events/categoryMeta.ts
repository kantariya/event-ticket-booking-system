import {
  Calendar,
  Mic2,
  Music2,
  Sparkles,
  Trophy,
  type LucideIcon,
} from "lucide-react";

export interface CategoryVisual {
  label: string;
  icon: LucideIcon;
  gradient: string;
  accentText: string;
}

const KNOWN_CATEGORIES: Record<string, CategoryVisual> = {
  concert: {
    label: "Concerts",
    icon: Music2,
    gradient: "from-violet-600/35 via-fuchsia-600/20 to-bg-card",
    accentText: "text-violet-300",
  },
  conference: {
    label: "Conferences",
    icon: Mic2,
    gradient: "from-indigo-600/35 via-cyan-600/20 to-bg-card",
    accentText: "text-cyan-300",
  },
  sports: {
    label: "Sports",
    icon: Trophy,
    gradient: "from-emerald-600/35 via-teal-600/20 to-bg-card",
    accentText: "text-emerald-300",
  },
  theatre: {
    label: "Theatre",
    icon: Sparkles,
    gradient: "from-rose-600/35 via-amber-600/20 to-bg-card",
    accentText: "text-rose-300",
  },
};

export const CORE_CATEGORY_FILTERS = [
  { key: "", label: "All Events", icon: Calendar },
  { key: "concert", label: "Concerts", icon: Music2 },
  { key: "conference", label: "Conferences", icon: Mic2 },
  { key: "sports", label: "Sports", icon: Trophy },
  { key: "theatre", label: "Theatre", icon: Sparkles },
];

export function getCategoryVisual(category: string): CategoryVisual {
  const normalized = category.trim().toLowerCase();
  const known = KNOWN_CATEGORIES[normalized];
  if (known) {
    return known;
  }

  return {
    label: category.trim() || "Event",
    icon: Sparkles,
    gradient: "from-slate-600/35 via-violet-600/20 to-bg-card",
    accentText: "text-violet-300",
  };
}
