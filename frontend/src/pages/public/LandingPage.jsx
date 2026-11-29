import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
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

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [activePreview, setActivePreview] = useState('student');

  useEffect(() => {
    courseApi
      .listCourses({ limit: 3, sort: 'popular' })
      .then((res) => setFeaturedCourses(res.data.courses || []))
      .catch(() => {})
      .finally(() => setLoadingCourses(false));
  }, []);

  const currentTabMeta =
    PREVIEW_TABS.find((t) => t.id === activePreview) || PREVIEW_TABS[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <PublicNavbar />

      {/* Crisp Light SaaS Mesh Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-brand-50/35 to-[#F8FAFC]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #cbd5e1 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 right-1/4 h-96 w-96 rounded-full bg-brand-400/15 blur-3xl" />
        <div className="pointer-events-none absolute top-24 -left-24 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-xs backdrop-blur">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                Powered by Google Gemini AI & Modern MERN
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 leading-[1.08]">
                The AI-Native LMS for{' '}
                <span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                  Smarter Learning
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Deliver structured courses, generate quizzes with Gemini AI, auto-grade assessments on the server, and guide every learner with a lesson-grounded AI Tutor.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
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

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  3 Dedicated Role Workspaces
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Context-Grounded AI Tutor
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Live Recharts Analytics
                </span>
              </div>
            </div>

            {/* Right Interactive 3-Tab SaaS Product Preview Window */}
            <div className="lg:col-span-6 space-y-3">
              {/* Interactive Tab Switcher */}
              <div className="inline-flex w-full sm:w-auto rounded-xl border border-slate-200/90 bg-white/90 backdrop-blur p-1 shadow-xs">
                {PREVIEW_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activePreview === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActivePreview(tab.id)}
                      className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-brand-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Preview Window Frame */}
              <div className="relative">
                <div className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-tr from-brand-500/15 via-indigo-400/10 to-sky-400/15 blur-xl" />
                <div className="relative rounded-2xl border border-slate-200/90 bg-white shadow-modal overflow-hidden">
                  {/* Window Top Bar */}
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/85 px-4 py-3">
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
                        <div className="rounded-lg bg-brand-600 text-white px-3 py-2 text-xs ml-8">
                          Why store refresh tokens in HttpOnly cookies instead of localStorage?
                        </div>
                        <div className="rounded-lg bg-white border border-slate-200/80 px-3 py-2.5 text-xs text-slate-700 leading-relaxed shadow-xs">
                          <span className="font-semibold text-slate-900">HttpOnly cookies</span>{' '}
                          cannot be accessed by client-side JavaScript, preventing XSS token theft while enabling silent session rotation.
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
          </div>
        </div>
      </section>

      {/* 3-Step "How It Works" Visual Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-6 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge color="sky" className="mb-3">
            How It Works
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            From enrollment to mastery in three steps
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Desktop horizontal connector line */}
          <div
            className="hidden md:block pointer-events-none absolute top-11 left-[16%] right-[16%] h-px bg-gradient-to-r from-brand-200 via-purple-200 to-emerald-200"
            aria-hidden="true"
          />

          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                hover
                className="relative text-center flex flex-col items-center transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative mb-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ring-inset shadow-xs ${item.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Bento Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge color="brand" className="mb-3">
            Platform Capabilities
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Everything needed for modern AI-assisted education
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600">
            Clean workflows tailored for Students, Instructors, and Administrators in one cohesive workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card
            padding={false}
            hover
            className="group lg:col-span-7 overflow-hidden flex flex-col justify-between bg-gradient-to-br from-white to-brand-50/40"
          >
            <div>
              <div className="relative h-44 sm:h-48 w-full overflow-hidden border-b border-slate-100 bg-brand-50/50">
                <img
                  src="/images/landing/feature-ai-tutor.jpg"
                  alt="Context-Grounded AI Learning Assistant"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/50 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-brand-700 shadow-xs ring-1 ring-brand-200/70">
                  <Bot className="w-3.5 h-3.5" />
                  Gemini AI Tutor
                </div>
              </div>
              <div className="p-6 pb-0">
                <h3 className="text-xl font-bold text-slate-900">
                  Context-Grounded AI Learning Assistant
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-xl">
                  Every student gets an interactive Gemini AI Tutor drawer inside the Course Player plus a full-screen multi-session study hub and instant AI lesson summaries.
                </p>
              </div>
            </div>
            <div className="p-6 pt-5 flex flex-wrap gap-2">
              {[
                'Explain simply',
                'Real-world example',
                'Summarize lesson',
                'Multi-session history',
              ].map((chip) => (
                <span
                  key={chip}
                  className="rounded-lg border border-brand-200/70 bg-white px-3 py-1 text-xs font-medium text-brand-700 shadow-xs"
                >
                  ✦ {chip}
                </span>
              ))}
            </div>
          </Card>

          <Card
            padding={false}
            hover
            className="group lg:col-span-5 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 sm:h-48 w-full overflow-hidden border-b border-slate-100 bg-purple-50/50">
                <img
                  src="/images/landing/feature-quiz-gen.jpg"
                  alt="AI Quiz Generator"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/50 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-purple-700 shadow-xs ring-1 ring-purple-200/70">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Quiz Studio
                </div>
              </div>
              <div className="p-6 pb-0">
                <h3 className="text-xl font-bold text-slate-900">AI Quiz Generator</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Instructors generate Zod-validated MCQ and True/False draft quizzes directly from lesson content in seconds—ready to review, edit, and publish.
                </p>
              </div>
            </div>
            <div className="p-6 pt-5">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Structured JSON Schema</span>
                <Badge color="emerald" dot>
                  Validated Draft
                </Badge>
              </div>
            </div>
          </Card>

          <Card
            padding={false}
            hover
            className="group lg:col-span-5 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-40 sm:h-44 w-full overflow-hidden border-b border-slate-100 bg-emerald-50/50">
                <img
                  src="/images/landing/feature-auto-grading.jpg"
                  alt="Secure Automatic Grading"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/45 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-emerald-700 shadow-xs ring-1 ring-emerald-200/70">
                  <Zap className="w-3.5 h-3.5" />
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
            className="group lg:col-span-7 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-40 sm:h-44 w-full overflow-hidden border-b border-slate-100 bg-sky-50/50">
                <img
                  src="/images/landing/feature-analytics.jpg"
                  alt="Real-Time Learning Analytics & Notifications"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/45 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-sky-700 shadow-xs ring-1 ring-sky-200/70">
                  <BarChart3 className="w-3.5 h-3.5" />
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

        {/* Light Role Cards with Visual Headers */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              role: 'For Students',
              image: '/images/landing/role-student.jpg',
              icon: GraduationCap,
              accent: 'bg-brand-50 text-brand-600 ring-brand-200/70',
              borderTop: 'border-t-brand-500',
              points: [
                'Self-paced curriculum player & resume tracking',
                'Instant quiz scores & detailed answer explanations',
                'On-demand AI Tutor & study note summaries',
              ],
            },
            {
              role: 'For Instructors',
              image: '/images/landing/role-instructor.svg',
              icon: BookOpen,
              accent: 'bg-sky-50 text-sky-600 ring-sky-200/70',
              borderTop: 'border-t-sky-500',
              points: [
                'Course, lesson ordering, video & PDF builders',
                'One-click Gemini AI Quiz Generator & review',
                'Student roster telemetry & course announcements',
              ],
            },
            {
              role: 'For Administrators',
              image: '/images/landing/role-admin.svg',
              icon: ShieldCheck,
              accent: 'bg-purple-50 text-purple-600 ring-purple-200/70',
              borderTop: 'border-t-purple-500',
              points: [
                'Role management & instant account suspension',
                'Cross-platform course moderation controls',
                'Platform-wide KPIs & broadcast announcements',
              ],
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Card
                key={card.role}
                padding={false}
                hover
                className={`group overflow-hidden border-t-4 ${card.borderTop}`}
              >
                <div className="relative h-36 w-full overflow-hidden border-b border-slate-100 bg-slate-50">
                  <img
                    src={card.image}
                    alt={card.role}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/15 via-transparent to-transparent pointer-events-none" />
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className={`rounded-lg p-2 ring-1 ring-inset ${card.accent}`}>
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
              </Card>
            );
          })}
        </div>
      </section>

      {/* Featured Courses (Live MongoDB Data) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <Badge color="emerald" className="mb-2">
              Live Catalog
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Popular Courses
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Start learning with structured lessons and AI-guided practice
            </p>
          </div>
          <Link to="/courses">
            <Button variant="secondary" size="sm">
              View All Courses
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {loadingCourses ? (
          <CardGridSkeleton count={3} />
        ) : featuredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <Link key={course._id} to={`/courses/${course._id}`} className="group block">
                <Card
                  padding={false}
                  hover
                  className="overflow-hidden h-full flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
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
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                          {getInitials(course.instructorId?.name)}
                        </span>
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {course.instructorId?.name || 'Instructor'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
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
      </section>

      {/* Bold Gradient Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-700 to-slate-900 px-6 py-12 sm:px-12 sm:py-16 text-white shadow-modal">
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
                    className="border-white/20 bg-white text-brand-700 hover:bg-brand-50"
                  >
                    Go to Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button
                      size="lg"
                      variant="secondary"
                      className="border-white/20 bg-white text-brand-700 hover:bg-brand-50"
                    >
                      Get Started Free
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button
                      size="lg"
                      variant="ghost"
                      className="border border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    >
                      Try Demo Accounts
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <GraduationCap className="w-4 h-4 text-brand-600" />
            LearnSphere AI
          </div>
          <p>AI-Powered Learning Management System · MERN + Google Gemini</p>
        </div>
      </footer>
    </div>
  );
}
