import {
  BookOpen,
  BrainCircuit,
  Cloud,
  Code2,
  Database,
  Layout,
  Palette,
  Shield,
  Smartphone,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const CATEGORY_THEMES = {
  'artificial intelligence': {
    gradient: 'from-violet-600 via-indigo-600 to-brand-700',
    icon: BrainCircuit,
    image: '/images/courses/artificial-intelligence.jpg',
  },
  ai: {
    gradient: 'from-violet-600 via-indigo-600 to-brand-700',
    icon: BrainCircuit,
    image: '/images/courses/artificial-intelligence.jpg',
  },
  'web development': {
    gradient: 'from-brand-600 via-blue-600 to-cyan-600',
    icon: Code2,
    image: '/images/courses/web-development.jpg',
  },
  'frontend engineering': {
    gradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    icon: Layout,
    image: '/images/courses/frontend-engineering.jpg',
  },
  'data science': {
    gradient: 'from-sky-600 via-indigo-600 to-purple-700',
    icon: Database,
    image: '/images/courses/data-science.jpg',
  },
  'cloud & devops': {
    gradient: 'from-amber-600 via-slate-800 to-slate-900',
    icon: Cloud,
    image: '/images/courses/cloud-devops.jpg',
  },
  devops: {
    gradient: 'from-amber-600 via-slate-800 to-slate-900',
    icon: Cloud,
    image: '/images/courses/cloud-devops.jpg',
  },
  cybersecurity: {
    gradient: 'from-rose-600 via-slate-800 to-slate-900',
    icon: Shield,
    image: '/images/courses/cybersecurity.jpg',
  },
  'mobile development': {
    gradient: 'from-amber-500 via-orange-600 to-rose-600',
    icon: Smartphone,
    image: '/images/courses/mobile-development.jpg',
  },
  'ui/ux design': {
    gradient: 'from-fuchsia-600 via-purple-600 to-indigo-700',
    icon: Palette,
    image: '/images/courses/ui-ux-design.jpg',
  },
};

const DEFAULT_THEME = {
  gradient: 'from-brand-600 via-indigo-600 to-brand-800',
  icon: BookOpen,
  image: '/images/courses/web-development.jpg',
};

export function getCategoryCoverImage(category = '') {
  const key = category?.trim().toLowerCase();
  return CATEGORY_THEMES[key]?.image || DEFAULT_THEME.image;
}

export function CourseCover({
  thumbnailUrl,
  title = '',
  category = '',
  level,
  durationText,
  className = 'h-44',
  iconSize = 'w-11 h-11',
  children,
}) {
  const theme = CATEGORY_THEMES[category?.trim().toLowerCase()] || DEFAULT_THEME;
  const Icon = theme.icon;

  // Prefer custom uploaded thumbnail; fall back to bespoke category artwork, then gradient+icon
  const [customFailed, setCustomFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  useEffect(() => {
    setCustomFailed(false);
    setFallbackFailed(false);
  }, [thumbnailUrl, category]);

  const activeImageSrc =
    thumbnailUrl && !customFailed
      ? thumbnailUrl
      : !fallbackFailed
        ? theme.image
        : null;

  const handleImageError = () => {
    if (thumbnailUrl && !customFailed) {
      setCustomFailed(true);
    } else {
      setFallbackFailed(true);
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${theme.gradient} flex items-center justify-center ${className}`}
    >
      {activeImageSrc ? (
        <>
          <img
            src={activeImageSrc}
            alt={title || category || 'Course cover'}
            loading="lazy"
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-slate-950/10 to-slate-950/20 pointer-events-none" />
        </>
      ) : (
        <>
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)',
              backgroundSize: '18px 18px',
            }}
          />
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15 blur-2xl" />
          <div className="absolute -left-8 -bottom-8 h-28 w-28 rounded-full bg-black/15 blur-2xl" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md ring-1 ring-white/25 text-white shadow-lg transition-transform duration-300 group-hover:scale-105">
            <Icon className={iconSize} />
          </div>
        </>
      )}

      {/* Optional frosted-glass top overlays */}
      {(level || durationText) && (
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
          {level ? (
            <span className="rounded-full bg-slate-950/45 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold capitalize text-white ring-1 ring-white/25 shadow-xs">
              {level}
            </span>
          ) : (
            <span />
          )}
          {durationText && (
            <span className="rounded-full bg-slate-950/45 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/25 tabular-nums shadow-xs">
              {durationText}
            </span>
          )}
        </div>
      )}

      {children}
    </div>
  );
}
