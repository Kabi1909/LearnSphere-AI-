import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Code2,
  GraduationCap,
  Layers,
  Layout,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as courseApi from '../../api/course.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CourseCover } from '../../components/common/CourseCover';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Reveal } from '../../components/common/Reveal';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { formatDuration, getInitials } from '../../utils/formatters';

const PREVIEW_TABS = [
  {
    id: 'student',
    label: 'Student View',
    url: 'learnsphere.ai / course-player',
    badge: 'Live AI Tutor',
    badgeColor: 'emerald',
    icon: GraduationCap,
  },
  {
    id: 'instructor',
    label: 'Instructor AI Quiz',
    url: 'learnsphere.ai / quiz-generator',
    badge: 'Gemini JSON',
    badgeColor: 'purple',
    icon: Sparkles,
  },
  {
    id: 'admin',
    label: 'Admin Analytics',
    url: 'learnsphere.ai / admin-overview',
    badge: 'Real-Time',
    badgeColor: 'sky',
    icon: BarChart3,
  },
];

const STUDENT_QA_SAMPLES = [
  {
    chip: 'HttpOnly cookies',
    question: 'Why store refresh tokens in HttpOnly cookies instead of localStorage?',
    highlight: 'HttpOnly cookies',
    answer:
      'cannot be accessed by client-side JavaScript, preventing XSS token theft while enabling silent session rotation.',
  },
  {
    chip: 'JWT refresh',
    question: 'How does silent JWT refresh keep students signed in securely?',
    highlight: 'Axios 401 interceptors',
    answer:
      'rotate expired 15-minute access tokens automatically via /auth/refresh without interrupting video playback or quizzes.',
  },
  {
    chip: 'RBAC checks',
    question: 'How does the backend enforce Student vs Instructor permissions?',
    highlight: 'authorize() RBAC guards',
    answer:
      'verify JWT role claims and check course ownership inside Express services before any write operation executes.',
  },
];

const PLATFORM_HIGHLIGHTS = [
  {
    title: 'Google Gemini AI',
    subtitle: 'Lesson-grounded tutor & quiz generator',
    icon: Sparkles,
    accent:
      'bg-brand-500/20 text-brand-300 ring-brand-400/30 shadow-[0_0_18px_rgba(99,102,241,0.3)]',
  },
  {
    title: 'Server-Side Grading',
    subtitle: 'Tamper-proof scoring & instant feedback',
    icon: Zap,
    accent:
      'bg-emerald-500/20 text-emerald-300 ring-emerald-400/30 shadow-[0_0_18px_rgba(16,185,129,0.28)]',
  },
  {
    title: '3 Role Workspaces',
    subtitle: 'Student, Instructor & Admin RBAC flows',
    icon: Layers,
    accent:
      'bg-purple-500/20 text-purple-300 ring-purple-400/30 shadow-[0_0_18px_rgba(168,85,247,0.28)]',
  },
  {
    title: 'Live Analytics',
    subtitle: 'MongoDB aggregations with Recharts UI',
    icon: BarChart3,
    accent:
      'bg-sky-500/20 text-sky-300 ring-sky-400/30 shadow-[0_0_18px_rgba(14,165,233,0.28)]',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Enroll in a Structured Track',
    desc: 'Browse curated courses across Web Development, AI, and Frontend Engineering, preview lessons, and enroll in one click.',
    icon: BookOpen,
    accent: 'bg-brand-50 text-brand-600 ring-brand-200/80',
  },
  {
    step: '02',
    title: 'Learn with Gemini AI Tutor',
    desc: 'Watch lectures, read Markdown guides, generate instant AI study notes, and chat with a tutor grounded in your exact lesson.',
    icon: Bot,
    accent: 'bg-purple-50 text-purple-600 ring-purple-200/80',
  },
  {
    step: '03',
    title: 'Master Auto-Graded Quizzes',
    desc: 'Take timed assessments with instant server-side grading, pass/fail rings, detailed explanations, and progress analytics.',
    icon: ClipboardCheck,
    accent: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80',
  },
];

const LEARNING_TRACKS = [
  {
    title: 'Full-Stack Engineering',
    subtitle: 'MongoDB, Express REST APIs, React & JWT security workflows',
    to: '/courses?category=Web%20Development',
    icon: Code2,
    iconBg: 'from-brand-600 to-cyan-500 shadow-brand-500/25',
    badge: 'Backend + API',
  },
  {
    title: 'AI & Machine Learning',
    subtitle: 'Google Gemini SDK, context grounding & structured quiz pipelines',
    to: '/courses?category=Artificial%20Intelligence',
    icon: BrainCircuit,
    iconBg: 'from-violet-600 to-indigo-600 shadow-violet-500/25',
    badge: 'Gemini Native',
  },
  {
    title: 'Frontend Systems',
    subtitle: 'Accessible React UI architecture, Tailwind CSS & Recharts telemetry',
    to: '/courses?category=Frontend%20Engineering',
    icon: Layout,
    iconBg: 'from-emerald-600 to-teal-500 shadow-emerald-500/25',
    badge: 'Design + UI',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How does the Gemini AI Learning Assistant stay accurate?',
    answer:
      'Whenever a student opens the AI Tutor inside a lesson or launches a course-bound session, the backend loads the active course description and lesson Markdown into Gemini system instructions—keeping explanations strictly grounded in your curriculum.',
  },
  {
    question: 'How are online quizzes secured against cheating?',
    answer:
      'Question answer keys (correctOptionIndex) and answer explanations are stripped from student GET responses by the server. Submissions are validated, graded, and logged exclusively on the backend before returning results.',
  },
  {
    question: 'Can I test Student, Instructor, and Admin dashboards immediately?',
    answer:
      'Yes! Visit the Sign In page and use the one-click .edu quick-fill demo pills (student@learnsphere.edu, instructor@learnsphere.edu, or admin@learnsphere.edu) to explore every role workspace instantly.',
  },
  {
    question: 'What happens if external Gemini or Cloudinary keys are missing?',
    answer:
      'LearnSphere AI ships with automatic resilience: AI chat, lesson summaries, and quiz generation gracefully fall back to a grounded demo mode, while image, video, and PDF uploads fall back seamlessly to local /uploads storage.',
  },
];

const SOFT_CTA_CLASS =
  '!bg-brand-50 !text-brand-700 !border-brand-200/80 hover:!bg-brand-100 hover:!border-brand-300 hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98]';

const ELEVATED_CARD_CLASS =
  'border-slate-200/90 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-4px_rgba(15,23,42,0.04)]';

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [activePreview, setActivePreview] = useState('student');
  const [activeQaIdx, setActiveQaIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  useEffect(() => {
    courseApi
      .listCourses({ limit: 3, sort: 'popular' })
      .then((res) => setFeaturedCourses(res.data.courses || []))
      .catch(() => {})
      .finally(() => setLoadingCourses(false));
  }, []);

  const currentTabMeta =
    PREVIEW_TABS.find((t) => t.id === activePreview) || PREVIEW_TABS[0];
  const currentQa = STUDENT_QA_SAMPLES[activeQaIdx] || STUDENT_QA_SAMPLES[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <PublicNavbar />

      {/* Crisp Light SaaS Mesh Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-indigo-50/95 via-white to-sky-100/75">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #cbd5e1 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 right-1/4 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" />
        <div className="pointer-events-none absolute top-24 -left-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div
                style={{ animationDelay: '0ms' }}
                className="animate-reveal-up inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-[0_1px_2px_rgba(15,23,42,0.05)] backdrop-blur"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                Powered by Google Gemini AI & Modern MERN
              </div>

              <h1
                style={{ animationDelay: '90ms' }}
                className="animate-reveal-up text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 leading-[1.08]"
              >
                The AI-Native LMS for{' '}
                <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                  Smarter Learning
                </span>
              </h1>

              <p
                style={{ animationDelay: '180ms' }}
                className="animate-reveal-up text-base sm:text-lg text-slate-700 leading-relaxed max-w-xl"
              >
                Deliver structured courses, generate quizzes with Gemini AI, auto-grade assessments on the server, and guide every learner with a lesson-grounded AI Tutor.
              </p>

              <div
                style={{ animationDelay: '270ms' }}
                className="animate-reveal-up flex flex-wrap items-center gap-3 pt-1"
              >
                {isAuthenticated ? (
                  <Link to={ROLE_HOME_ROUTES[user.role] || '/courses'}>
                    <Button size="lg">
                      Open My Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/register">
                      <Button size="lg">
                        Start Learning Free
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link to="/courses">
                      <Button size="lg" variant="secondary">
                        Explore Catalog
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              <div
                style={{ animationDelay: '360ms' }}
                className="animate-reveal-up flex flex-wrap items-center gap-2.5 pt-2"
              >
                {[
                  '3 Dedicated Role Workspaces',
                  'Context-Grounded AI Tutor',
                  'Live Recharts Analytics',
                ].map((trustItem) => (
                  <span
                    key={trustItem}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    {trustItem}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Interactive 3-Tab SaaS Product Preview Window */}
            <div
              style={{ animationDelay: '200ms' }}
              className="lg:col-span-6 space-y-3 animate-reveal-scale"
            >
              {/* Interactive Tab Switcher */}
              <div className="inline-flex w-full sm:w-auto rounded-xl border border-slate-200/90 bg-white/95 backdrop-blur p-1 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
                {PREVIEW_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activePreview === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActivePreview(tab.id)}
                      className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                        active
                          ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-[0_2px_8px_rgba(79,70,229,0.28),inset_0_1px_0_rgba(255,255,255,0.22)]'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Preview Window Frame + Outer Frosted Glass Bezel */}
              <div className="relative">
                <div className="pointer-events-none absolute -top-10 -right-10 h-60 w-60 rounded-full bg-brand-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-10 -left-10 h-56 w-56 rounded-full bg-sky-400/25 blur-3xl" />

                {/* Outer Frosted Glass Bezel */}
                <div className="relative rounded-3xl bg-white/60 p-2 backdrop-blur-md ring-1 ring-slate-900/10 shadow-[0_25px_65px_-15px_rgba(30,27,75,0.18)]">
                  <div className="relative rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                  {/* Window Top Bar */}
                  <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <span className="rounded-md bg-white border border-slate-200/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-500">
                      {currentTabMeta.url}
                    </span>
                    <Badge color={currentTabMeta.badgeColor} dot>
                      {currentTabMeta.badge}
                    </Badge>
                  </div>

                  {/* Tab 1: Student View */}
                  {activePreview === 'student' && (
                    <div className="p-5 space-y-4 animate-fade-in">
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                            Active Course
                          </p>
                          <p className="text-sm font-bold text-slate-900 truncate">
                            Full-Stack MERN Mastery
                          </p>
                        </div>
                        <div className="w-32 shrink-0">
                          <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                            <span>Progress</span>
                            <span className="text-brand-600 tabular-nums">75%</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-brand-500 to-indigo-600" />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-brand-100 bg-gradient-to-br from-brand-50/70 to-white p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs font-bold text-brand-700">
                            <div className="rounded-lg bg-brand-600 p-1 text-white">
                              <Bot className="w-3.5 h-3.5" />
                            </div>
                            Gemini AI Learning Assistant
                          </div>
                          <span className="text-[10px] font-medium text-brand-600 bg-brand-100/70 px-2 py-0.5 rounded-full">
                            Lesson Grounded
                          </span>
                        </div>

                        {/* Interactive Sample Question Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {STUDENT_QA_SAMPLES.map((sample, idx) => {
                            const selected = idx === activeQaIdx;
                            return (
                              <button
                                key={sample.chip}
                                type="button"
                                onClick={() => setActiveQaIdx(idx)}
                                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-[0.98] ${
                                  selected
                                    ? 'bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-[0_1px_2px_rgba(79,70,229,0.28),inset_0_1px_0_rgba(255,255,255,0.22)]'
                                    : 'border border-brand-200/80 bg-white text-brand-700 hover:bg-brand-50'
                                }`}
                              >
                                {sample.chip}
                              </button>
                            );
                          })}
                        </div>

                        <div key={activeQaIdx} className="space-y-2.5 animate-fade-in">
                          <div className="rounded-lg bg-brand-600 text-white px-3 py-2 text-xs ml-8 shadow-xs">
                            {currentQa.question}
                          </div>
                          <div className="rounded-lg bg-white border border-slate-200/80 px-3 py-2.5 text-xs text-slate-700 leading-relaxed shadow-xs">
                            <span className="font-semibold text-slate-900">
                              {currentQa.highlight}
                            </span>{' '}
                            {currentQa.answer}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 flex items-center gap-3">
                          <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
                            <Award className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[11px] font-medium text-slate-500">
                              Auto-Graded Quiz
                            </p>
                            <p className="text-sm font-bold text-slate-900 tabular-nums">
                              94% · Passed
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-medium text-slate-500">
                              Weekly Activity
                            </p>
                            <p className="text-sm font-bold text-slate-900 tabular-nums">
                              12 lessons
                            </p>
                          </div>
                          <div className="flex items-end gap-1 h-8">
                            {[40, 65, 50, 85, 70, 100].map((h, i) => (
                              <span
                                key={i}
                                className="w-1.5 rounded-t bg-brand-500/80"
                                style={{ height: `${h}%` }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Instructor AI Quiz Generator Preview */}
                  {activePreview === 'instructor' && (
                    <div className="p-5 space-y-4 animate-fade-in">
                      <div className="rounded-xl border border-purple-200/80 bg-gradient-to-r from-purple-50/70 to-brand-50/50 p-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="rounded-lg bg-purple-600 p-1.5 text-white shrink-0">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              AI Quiz Generator · Lesson 2
                            </p>
                            <p className="text-[11px] text-slate-600 truncate">
                              5 Medium Questions · MCQ + True/False
                            </p>
                          </div>
                        </div>
                        <Badge color="emerald" dot>
                          Zod Validated
                        </Badge>
                      </div>

                      <div className="rounded-xl border border-slate-200/90 bg-white p-4 space-y-2.5 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                            Draft Question #1 · 2 pts
                          </span>
                          <Badge color="slate">MCQ</Badge>
                        </div>
                        <p className="text-xs font-bold text-slate-900">
                          Which layer verifies that an instructor owns the course before allowing edits?
                        </p>
                        <div className="space-y-1.5 text-[11px]">
                          <div className="rounded-lg border border-emerald-300 bg-emerald-50/80 px-3 py-1.5 font-semibold text-emerald-900 flex items-center justify-between">
                            <span>A. Backend RBAC + service ownership check</span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          </div>
                          <div className="rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-slate-600">
                            B. Frontend sidebar visibility only
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                        <span className="font-medium text-slate-600">
                          Human-in-the-loop review before publishing
                        </span>
                        <span className="rounded-lg bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                          Publish Quiz
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Admin Analytics Preview */}
                  {activePreview === 'admin' && (
                    <div className="p-5 space-y-4 animate-fade-in">
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { label: 'Active Users', val: '1,240', color: 'text-brand-600' },
                          { label: 'Published', val: '38', color: 'text-emerald-600' },
                          { label: 'Avg Pass Rate', val: '88%', color: 'text-purple-600' },
                        ].map((k) => (
                          <div
                            key={k.label}
                            className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3"
                          >
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              {k.label}
                            </p>
                            <p className={`mt-1 text-lg font-extrabold tabular-nums ${k.color}`}>
                              {k.val}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-white p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-900">
                            30-Day Platform Engagement
                          </p>
                          <span className="text-[11px] font-semibold text-emerald-600">
                            +24% this month
                          </span>
                        </div>
                        <div className="flex items-end justify-between gap-2 h-24 pt-2">
                          {[35, 48, 42, 66, 58, 74, 68, 86, 80, 95, 88, 100].map(
                            (bar, idx) => (
                              <div
                                key={idx}
                                className="flex-1 rounded-t-md bg-gradient-to-t from-brand-600 to-sky-400/90 transition-all"
                                style={{ height: `${bar}%` }}
                              />
                            )
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <ShieldCheck className="w-4 h-4 text-purple-600" />
                          Role Governance & Course Moderation
                        </span>
                        <Badge color="emerald" dot>
                          Active
                        </Badge>
                      </div>
                    </div>
                  )}
                  </div>
                </div>
              </div>

              {/* Glass Telemetry Badges (docked cleanly below bezel — zero overlap or clipping) */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 px-1 pt-0.5">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.14)]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-brand-600 shrink-0">
                    <Sparkles className="w-3 h-3" />
                  </span>
                  <span>Lesson-Grounded Gemini AI</span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.14)]">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shrink-0">
                    <Zap className="w-3 h-3" />
                  </span>
                  <span>Server-Side Auto-Grading</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* High-Contrast Dark Slate Platform Highlights Banner */}
      <section className="bg-[#F8FAFC] w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-2">
          <Reveal className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800/90 p-4 sm:p-5 text-white shadow-lg">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)',
                backgroundSize: '22px 22px',
              }}
              aria-hidden="true"
            />
            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {PLATFORM_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 transition-all duration-200 hover:bg-white/[0.08] hover:border-white/20"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${item.accent}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-300 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3-Step "How It Works" Visual Strip */}
      <section className="bg-[#F8FAFC] w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <Reveal className="text-center max-w-2xl mx-auto mb-10">
            <Badge color="sky" className="mb-3 font-semibold">
              How It Works
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              From enrollment to mastery in three steps
            </h2>
          </Reveal>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Desktop horizontal connector line */}
            <div
              className="hidden md:block pointer-events-none absolute top-11 left-[16%] right-[16%] h-px bg-gradient-to-r from-brand-200 via-purple-200 to-emerald-200"
              aria-hidden="true"
            />

            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.step}
                  hover
                  revealDelay={idx * 85}
                  className={`relative text-center flex flex-col items-center pt-8 ${ELEVATED_CARD_CLASS}`}
                >
                  <span className="absolute top-4 left-4 inline-flex h-7 min-w-[2rem] items-center justify-center rounded-lg bg-slate-900 px-2 text-[11px] font-bold text-white shadow-xs tabular-nums">
                    {item.step}
                  </span>
                  <div className="mb-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ring-inset shadow-xs ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bento Features & Role Cards Section */}
      <section
        id="features"
        className="bg-white border-y border-slate-200/70 w-full"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <Badge color="brand" className="mb-3 font-semibold">
              Platform Capabilities
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Everything needed for modern AI-assisted education
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Clean workflows tailored for Students, Instructors, and Administrators in one cohesive workspace.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card
              padding={false}
              hover
              revealDelay={0}
              className={`group lg:col-span-7 overflow-hidden flex flex-col justify-between bg-gradient-to-br from-white to-brand-50/40 ${ELEVATED_CARD_CLASS}`}
            >
              <div>
                <div className="relative h-44 sm:h-48 w-full overflow-hidden border-b border-slate-100 bg-brand-50/50">
                  <img
                    src="/images/landing/feature-ai-tutor.jpg"
                    alt="Context-Grounded AI Learning Assistant"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-slate-900/10 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white shadow-md ring-1 ring-white/15">
                    <Bot className="w-3.5 h-3.5 text-brand-300" />
                    Gemini AI Tutor
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">
                    Context-Grounded AI Learning Assistant
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-xl">
                    Every student gets an interactive Gemini AI Tutor drawer inside the Course Player plus a full-screen multi-session study hub and instant AI lesson summaries.
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4 flex flex-wrap gap-2">
                {[
                  'Explain simply',
                  'Real-world example',
                  'Summarize lesson',
                  'Multi-session history',
                ].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-brand-200/80 bg-white px-3 py-1 text-xs font-medium text-brand-700 shadow-2xs"
                  >
                    ✦ {chip}
                  </span>
                ))}
              </div>
            </Card>

            <Card
              padding={false}
              hover
              revealDelay={85}
              className={`group lg:col-span-5 overflow-hidden flex flex-col justify-between ${ELEVATED_CARD_CLASS}`}
            >
              <div>
                <div className="relative h-44 sm:h-48 w-full overflow-hidden border-b border-slate-100 bg-purple-50/50">
                  <img
                    src="/images/landing/feature-quiz-gen.jpg"
                    alt="AI Quiz Generator"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-slate-900/10 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white shadow-md ring-1 ring-white/15">
                    <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                    AI Quiz Studio
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">AI Quiz Generator</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Instructors generate Zod-validated MCQ and True/False draft quizzes directly from lesson content in seconds—ready to review, edit, and publish.
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between text-xs shadow-2xs">
                  <span className="font-semibold text-slate-700">Structured JSON Schema</span>
                  <Badge color="emerald" dot>
                    Validated Draft
                  </Badge>
                </div>
              </div>
            </Card>

            <Card
              padding={false}
              hover
              revealDelay={170}
              className={`group lg:col-span-5 overflow-hidden flex flex-col justify-between ${ELEVATED_CARD_CLASS}`}
            >
              <div>
                <div className="relative h-40 sm:h-44 w-full overflow-hidden border-b border-slate-100 bg-emerald-50/50">
                  <img
                    src="/images/landing/feature-auto-grading.jpg"
                    alt="Secure Automatic Grading"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-slate-900/10 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white shadow-md ring-1 ring-white/15">
                    <Zap className="w-3.5 h-3.5 text-emerald-300" />
                    Instant Grading
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">
                    Secure Automatic Grading
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Answer keys stay strictly on the server until submission. Students receive instant scores, pass/fail rings, attempt limits, and question explanations.
                  </p>
                </div>
              </div>
            </Card>

            <Card
              padding={false}
              hover
              revealDelay={255}
              className={`group lg:col-span-7 overflow-hidden flex flex-col justify-between ${ELEVATED_CARD_CLASS}`}
            >
              <div>
                <div className="relative h-40 sm:h-44 w-full overflow-hidden border-b border-slate-100 bg-sky-50/50">
                  <img
                    src="/images/landing/feature-analytics.jpg"
                    alt="Real-Time Learning Analytics & Notifications"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-slate-900/10 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white shadow-md ring-1 ring-white/15">
                    <BarChart3 className="w-3.5 h-3.5 text-sky-300" />
                    Live Telemetry
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900">
                    Real-Time Learning Analytics & Notifications
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Recharts dashboards aggregate MongoDB learning activity across 14–30 day windows alongside live unread notification alerts for enrollments, grades, and announcements.
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Role Cards with Visual Headers & Dark Scrims */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                role: 'For Students',
                badge: 'Learner Hub',
                image: '/images/landing/role-student.jpg',
                icon: GraduationCap,
                accent: 'bg-brand-50 text-brand-600 ring-brand-200/70',
                pillIconClass: 'text-brand-300',
                borderTop: 'border-t-brand-500',
                points: [
                  'Self-paced curriculum player & resume tracking',
                  'Instant quiz scores & detailed answer explanations',
                  'On-demand AI Tutor & study note summaries',
                ],
              },
              {
                role: 'For Instructors',
                badge: 'Course Studio',
                image: '/images/landing/role-instructor.svg',
                icon: BookOpen,
                accent: 'bg-sky-50 text-sky-600 ring-sky-200/70',
                pillIconClass: 'text-sky-300',
                borderTop: 'border-t-sky-500',
                points: [
                  'Course, lesson ordering, video & PDF builders',
                  'One-click Gemini AI Quiz Generator & review',
                  'Student roster telemetry & course announcements',
                ],
              },
              {
                role: 'For Administrators',
                badge: 'Governance',
                image: '/images/landing/role-admin.svg',
                icon: ShieldCheck,
                accent: 'bg-purple-50 text-purple-600 ring-purple-200/70',
                pillIconClass: 'text-purple-300',
                borderTop: 'border-t-purple-500',
                points: [
                  'Role management & instant account suspension',
                  'Cross-platform course moderation controls',
                  'Platform-wide KPIs & broadcast announcements',
                ],
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <Card
                  key={card.role}
                  padding={false}
                  hover
                  revealDelay={idx * 85}
                  className={`group overflow-hidden border-t-4 flex flex-col ${ELEVATED_CARD_CLASS} ${card.borderTop}`}
                >
                  <div className="relative h-36 w-full overflow-hidden border-b border-slate-100 bg-slate-50">
                    <img
                      src={card.image}
                      alt={card.role}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/45 via-slate-900/10 to-transparent pointer-events-none" />
                    <div className="absolute bottom-2.5 left-4 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm ring-1 ring-white/15">
                      <Icon className={`w-3 h-3 ${card.pillIconClass}`} />
                      {card.badge}
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="p-5">
                      <div className="flex items-center gap-2.5 mb-3">
                        <div className={`rounded-xl p-2 ring-1 ring-inset ${card.accent}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{card.role}</h3>
                      </div>
                      <ul className="space-y-2 text-sm text-slate-600">
                        {card.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
                      <Link
                        to="/login"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                      >
                        <span>Try Demo</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Learning Tracks Strip */}
      <section className="bg-[#F8FAFC] w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <Badge color="brand" className="mb-2 font-semibold">
                Curated Paths
              </Badge>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Explore by Track
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Jump directly into a focused domain in the live catalog
              </p>
            </div>
            <Link
              to="/courses"
              className="group/link inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Browse All Categories
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {LEARNING_TRACKS.map((track, idx) => {
              const Icon = track.icon;
              return (
                <Link key={track.title} to={track.to} className="group block">
                  <Card
                    padding={false}
                    hover
                    revealDelay={idx * 85}
                    className={`h-full flex flex-col justify-between overflow-hidden ${ELEVATED_CARD_CLASS}`}
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md transition-transform duration-300 group-hover:scale-105 ${track.iconBg}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <Badge color="slate">{track.badge}</Badge>
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                          {track.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {track.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-brand-600">
                      <span>Browse Track</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Courses (Live MongoDB Data) */}
      <section className="bg-white border-y border-slate-200/70 w-full">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <Badge color="emerald" className="mb-2 font-semibold">
                Live Catalog
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Popular Courses
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Start learning with structured lessons and AI-guided practice
              </p>
            </div>
            <Link to="/courses">
              <Button variant="secondary" size="sm" className={SOFT_CTA_CLASS}>
                View All Courses
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </Reveal>

          {loadingCourses ? (
            <CardGridSkeleton count={3} />
          ) : featuredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCourses.map((course, idx) => (
                <Link key={course._id} to={`/courses/${course._id}`} className="group block">
                  <Card
                    padding={false}
                    hover
                    revealDelay={idx * 85}
                    className={`overflow-hidden h-full flex flex-col ${ELEVATED_CARD_CLASS}`}
                  >
                    <CourseCover
                      thumbnailUrl={course.thumbnail?.url}
                      title={course.title}
                      category={course.category}
                      level={course.level}
                      durationText={formatDuration(course.estimatedDurationMinutes)}
                      className="h-44"
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <Badge color="brand">{course.category}</Badge>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.75rem] group-hover:text-brand-600 transition-colors">
                          {course.title}
                        </h3>
                        <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {course.description}
                        </p>
                        {course.tags?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {course.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center rounded-full bg-slate-100/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200/70"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                              {getInitials(course.instructorId?.name)}
                            </span>
                            <span className="text-xs font-medium text-slate-700 truncate">
                              {course.instructorId?.name || 'Instructor'}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 group-hover:text-brand-600 transition-colors shrink-0">
                            <span>Explore</span>
                            <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="flex items-center gap-1 tabular-nums">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            {course.enrollmentCount} enrolled
                          </span>
                          <span className="flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {course.lessonCount} lessons
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section className="bg-[#F8FAFC] w-full">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
          <Reveal className="text-center mb-8">
            <Badge color="purple" className="mb-2.5 font-semibold">
              FAQ
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Frequently Asked Questions
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Architecture, security, and AI capabilities at a glance
            </p>
          </Reveal>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <Reveal
                  key={item.question}
                  delay={idx * 80}
                  className={`rounded-2xl border bg-white overflow-hidden transition-all duration-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
                    isOpen
                      ? 'border-brand-200/90 border-l-4 border-l-brand-600 shadow-card-hover'
                      : 'border-slate-200/95 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isOpen
                          ? 'bg-brand-50 text-brand-600'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-3 text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 bg-slate-50/50 animate-fade-in">
                      {item.answer}
                    </div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bold Gradient Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <Reveal
          variant="scale"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-700 to-slate-900 px-6 py-12 sm:px-12 sm:py-16 text-white shadow-modal"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
          />
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-400/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-white/20">
                <Sparkles className="w-3.5 h-3.5" />
                Ready in seconds
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Ready to transform how you learn or teach with AI?
              </h2>
              <p className="text-sm sm:text-base text-brand-100/90 leading-relaxed">
                Create a free Student or Instructor account—or sign in with a seeded demo role to explore every dashboard immediately.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {isAuthenticated ? (
                <Link to={ROLE_HOME_ROUTES[user.role] || '/courses'}>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="rounded-xl !border-white/80 !bg-white !text-brand-700 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] hover:!bg-indigo-50 hover:!text-brand-800 hover:!border-white hover:shadow-[0_10px_24px_-4px_rgba(255,255,255,0.28)] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98]"
                  >
                    Go to Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <Link to="/register">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="rounded-xl !border-white/80 !bg-white !text-brand-700 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] hover:!bg-indigo-50 hover:!text-brand-800 hover:!border-white hover:shadow-[0_10px_24px_-4px_rgba(255,255,255,0.28)] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98]"
                  >
                    Get Started Free
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3-Column SaaS Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Column 1: Brand & Stack */}
            <div className="md:col-span-5 space-y-3.5">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white shadow-sm">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  LearnSphere <span className="text-brand-600">AI</span>
                </span>
              </Link>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm">
                Full-stack AI-powered Learning Management System built for structured instruction, automated assessment, and lesson-grounded AI tutoring.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['React + Vite', 'Node + Express', 'MongoDB', 'Google Gemini'].map(
                  (tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200/90 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600"
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* Column 2: Quick Navigation */}
            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Platform
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                <li>
                  <Link to="/" className="hover:text-brand-600 transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/courses" className="hover:text-brand-600 transition-colors">
                    Course Catalog
                  </Link>
                </li>
                <li>
                  <a href="#features" className="hover:text-brand-600 transition-colors">
                    Platform Features
                  </a>
                </li>
                <li>
                  <Link to="/login" className="hover:text-brand-600 transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-brand-600 transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Workspaces */}
            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Role Workspaces
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
                <li>
                  <Link
                    to={isAuthenticated && user?.role === 'student' ? '/student/dashboard' : '/login'}
                    className="inline-flex items-center gap-1.5 hover:text-brand-600 transition-colors"
                  >
                    Student Learning Hub
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </li>
                <li>
                  <Link
                    to={isAuthenticated && user?.role === 'instructor' ? '/instructor/dashboard' : '/login'}
                    className="inline-flex items-center gap-1.5 hover:text-brand-600 transition-colors"
                  >
                    Instructor Studio &amp; Quiz AI
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </li>
                <li>
                  <Link
                    to={isAuthenticated && user?.role === 'admin' ? '/admin/dashboard' : '/login'}
                    className="inline-flex items-center gap-1.5 hover:text-brand-600 transition-colors"
                  >
                    Administrator Console
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} LearnSphere AI. All rights reserved.</p>
            <p>Secured with JWT Refresh Rotation, RBAC &amp; Zod Validation</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
