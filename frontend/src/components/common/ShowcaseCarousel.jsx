import {
  ArrowRight,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Code2,
  Database,
  Layout,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './Button';
import { Reveal } from './Reveal';

const AUTOPLAY_MS = 5500;

const SHOWCASE_SLIDES = [
  {
    id: 'ai',
    image: '/images/courses/artificial-intelligence.jpg',
    shortLabel: 'AI & ML',
    eyebrow: 'Featured Domain · Gemini Native',
    title: 'Master Applied AI & LLM Engineering',
    description:
      'Build context-grounded tutors, prompt pipelines, and structured JSON workflows powered by Google Gemini.',
    tags: ['Gemini AI Tutor', 'Structured Quizzes', 'Hands-On Labs'],
    cta: 'Explore AI Courses',
    to: '/courses?category=Artificial%20Intelligence',
    icon: BrainCircuit,
    fallbackGradient: 'from-violet-950 via-indigo-900 to-brand-900',
    accentBadge: 'bg-violet-500/25 text-violet-200 ring-violet-300/30',
  },
  {
    id: 'web',
    image: '/images/courses/web-development.jpg',
    shortLabel: 'Full-Stack',
    eyebrow: 'Most Popular Track · MERN',
    title: 'Architect Production Full-Stack Apps',
    description:
      'Go from MongoDB schema design and Express REST APIs to secure JWT refresh rotation and role-based dashboards.',
    tags: ['MERN Stack', 'RBAC Security', 'Auto-Graded Quizzes'],
    cta: 'Browse Web Dev',
    to: '/courses?category=Web%20Development',
    icon: Code2,
    fallbackGradient: 'from-slate-950 via-brand-950 to-sky-900',
    accentBadge: 'bg-sky-500/25 text-sky-200 ring-sky-300/30',
  },
  {
    id: 'frontend',
    image: '/images/courses/frontend-engineering.jpg',
    shortLabel: 'Frontend',
    eyebrow: 'Interactive UI Systems',
    title: 'Craft Modern React & Design Systems',
    description:
      'Design responsive interfaces with Tailwind CSS, reusable component patterns, and live Recharts telemetry.',
    tags: ['React + Vite', 'Tailwind CSS', 'Live Analytics'],
    cta: 'View Frontend Track',
    to: '/courses?category=Frontend%20Engineering',
    icon: Layout,
    fallbackGradient: 'from-emerald-950 via-teal-900 to-slate-900',
    accentBadge: 'bg-emerald-500/25 text-emerald-200 ring-emerald-300/30',
  },
  {
    id: 'data',
    image: '/images/courses/data-science.jpg',
    shortLabel: 'Data Science',
    eyebrow: 'Analytics & Insights',
    title: 'Turn Raw Data Into Clear Decisions',
    description:
      'Learn practical aggregation pipelines, statistical intuition, and interactive data visualization workflows.',
    tags: ['Data Pipelines', 'Visualizations', 'Guided Practice'],
    cta: 'Explore Data Science',
    to: '/courses?category=Data%20Science',
    icon: Database,
    fallbackGradient: 'from-indigo-950 via-sky-950 to-purple-950',
    accentBadge: 'bg-indigo-500/25 text-indigo-200 ring-indigo-300/30',
  },
  {
    id: 'cloud',
    image: '/images/courses/cloud-devops.jpg',
    shortLabel: 'Cloud & DevOps',
    eyebrow: 'Production Readiness',
    title: 'Ship Secure, Resilient Cloud Systems',
    description:
      'Master deployment pipelines, observability, media storage architecture, and API hardening best practices.',
    tags: ['CI/CD Workflows', 'Cloud Storage', 'API Hardening'],
    cta: 'Explore Cloud & DevOps',
    to: '/courses?category=Cloud%20%26%20DevOps',
    icon: Cloud,
    fallbackGradient: 'from-slate-950 via-slate-900 to-amber-950',
    accentBadge: 'bg-amber-500/25 text-amber-200 ring-amber-300/30',
  },
];

const getPrefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function ShowcaseCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverOrFocusPaused, setHoverOrFocusPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(getPrefersReducedMotion);
  const [failedImages, setFailedImages] = useState({});

  const touchStartRef = useRef({ x: 0, y: 0, active: false });
  const totalSlides = SHOWCASE_SLIDES.length;
  const isAutoPlaying = !userPaused && !hoverOrFocusPaused && !reducedMotion;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  const goTo = useCallback(
    (index) => {
      setActiveIdx(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides]
  );

  const goNext = useCallback(() => {
    goTo(activeIdx + 1);
  }, [activeIdx, goTo]);

  const goPrev = useCallback(() => {
    goTo(activeIdx - 1);
  }, [activeIdx, goTo]);

  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, activeIdx, totalSlides]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, active: true };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current.active) return;
    const touch = e.changedTouches?.[0];
    touchStartRef.current.active = false;
    if (!touch) return;

    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;

    // Ignore predominantly vertical scroll gestures
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <Reveal>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured Learning Tracks Showcase"
        aria-live="off"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHoverOrFocusPaused(true)}
        onMouseLeave={() => setHoverOrFocusPaused(false)}
        onFocus={() => setHoverOrFocusPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setHoverOrFocusPaused(false);
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="rounded-3xl bg-white/80 p-2 backdrop-blur-md ring-1 ring-slate-900/10 shadow-[0_24px_60px_-18px_rgba(15,23,42,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <div className="relative rounded-2xl bg-slate-950 overflow-hidden">
          {/* Top-Right Non-Overlapping Control Bar */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 px-2.5 py-1.5 text-white shadow-lg">
            <span className="px-1.5 text-[11px] font-bold tracking-wider text-slate-200 tabular-nums">
              {String(activeIdx + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
            </span>
            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
              aria-pressed={userPaused}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-200 hover:bg-white/15 hover:text-white transition-colors"
            >
              {userPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-200 hover:bg-white/15 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-200 hover:bg-white/15 hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Sliding Track */}
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(-${activeIdx * 100}%)` }}
          >
            {SHOWCASE_SLIDES.map((slide, idx) => {
              const Icon = slide.icon;
              const isActive = idx === activeIdx;
              const imgFailed = Boolean(failedImages[slide.id]);

              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className="relative w-full shrink-0 min-h-[340px] sm:min-h-[380px] lg:min-h-[410px] flex items-end"
                >
                  {/* Artwork / Fallback Gradient */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${slide.fallbackGradient}`}
                  >
                    {!imgFailed && (
                      <img
                        src={slide.image}
                        alt={slide.title}
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                        }
                        className={`h-full w-full object-cover transition-transform duration-[4500ms] ease-out motion-reduce:transition-none motion-reduce:scale-100 ${
                          isActive ? 'scale-105' : 'scale-100'
                        }`}
                      />
                    )}
                    {/* High-contrast multi-stop scrims */}
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/70 to-slate-950/20" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                  </div>

                  {/* Slide Content */}
                  <div className="relative z-10 w-full p-6 pt-16 sm:p-10 sm:pt-16 lg:p-12 flex flex-col justify-end">
                    <div className="max-w-2xl space-y-4">
                      <div
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset backdrop-blur-md ${slide.accentBadge}`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{slide.eyebrow}</span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                        {slide.title}
                      </h2>

                      <p className="text-xs sm:text-sm lg:text-base text-slate-200/95 leading-relaxed max-w-xl">
                        {slide.description}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {slide.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 backdrop-blur-sm px-3 py-1 text-[11px] font-semibold text-white/95"
                          >
                            <Sparkles className="w-3 h-3 text-brand-300" />
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <Link to={slide.to} tabIndex={isActive ? 0 : -1}>
                          <Button
                            size="md"
                            variant="secondary"
                            className="rounded-xl !border-white/85 !bg-white !text-brand-700 shadow-[0_8px_22px_-4px_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] hover:!bg-indigo-50 hover:!text-brand-800 hover:!border-white"
                          >
                            {slide.cta}
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Link
                          to="/courses"
                          tabIndex={isActive ? 0 : -1}
                          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors"
                        >
                          Browse All Courses
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Interactive 5-Tab Selector Strip with Live Progress */}
          <div className="border-t border-white/10 bg-slate-950/90 backdrop-blur-md p-2.5 sm:px-4 sm:py-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SHOWCASE_SLIDES.map((slide, idx) => {
                const Icon = slide.icon;
                const isActive = idx === activeIdx;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group relative overflow-hidden rounded-xl border px-3 py-2 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-white/25 bg-white/[0.12] text-white shadow-sm'
                        : 'border-white/5 bg-white/[0.03] text-slate-400 hover:border-white/15 hover:bg-white/[0.07] hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-brand-300' : 'text-slate-400 group-hover:text-slate-300'
                        }`}
                      />
                      <span className="text-xs font-semibold truncate">
                        {slide.shortLabel}
                      </span>
                    </div>

                    {/* Progress / Active Indicator Bar */}
                    <div className="mt-2 h-0.5 w-full rounded-full bg-white/10 overflow-hidden">
                      {isActive &&
                        (isAutoPlaying ? (
                          <div
                            key={`${activeIdx}-playing`}
                            className="h-full w-full rounded-full bg-gradient-to-r from-brand-400 via-indigo-300 to-sky-300 animate-carousel-progress"
                          />
                        ) : (
                          <div className="h-full w-full rounded-full bg-brand-400" />
                        ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
