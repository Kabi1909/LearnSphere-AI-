import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as courseApi from '../../api/course.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { formatDuration } from '../../utils/formatters';

export default function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState([]);

  useEffect(() => {
    courseApi
      .listCourses({ limit: 3, sort: 'popular' })
      .then((res) => setFeaturedCourses(res.data.courses || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3.5 py-1 text-xs font-medium text-brand-200 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-brand-300" />
              Powered by Google Gemini AI & Modern MERN Architecture
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Smarter Learning & Teaching with{' '}
              <span className="text-brand-400">LearnSphere AI</span>
            </h1>
            <p className="mt-5 text-lg text-slate-300 leading-relaxed max-w-2xl">
              An intelligent Learning Management System combining structured courses, automatic quiz grading, real-time analytics, and a context-aware Gemini AI Tutor & Quiz Generator.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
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
                    <Button
                      size="lg"
                      variant="secondary"
                      className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                    >
                      Browse Courses
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* AI & Platform Capabilities */}
      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Built for Students, Instructors & Admins
          </h2>
          <p className="mt-2 text-slate-600">
            Every role gets tailored workflows, real-time telemetry, and AI acceleration.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="mb-3 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">AI Learning Assistant</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Context-grounded tutoring directly inside every lesson plus multi-session study chat and instant AI lesson summaries.
            </p>
          </Card>

          <Card>
            <div className="mb-3 inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">AI Quiz Generator & Auto-Grading</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Instructors generate structured MCQ & True/False drafts from lesson content in seconds, with instant server-side grading and explanations.
            </p>
          </Card>

          <Card>
            <div className="mb-3 inline-flex rounded-xl bg-sky-50 p-3 text-sky-600">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">Actionable Learning Analytics</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Interactive Recharts dashboards tracking student completion streaks, quiz performance, course engagement, and platform growth.
            </p>
          </Card>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-slate-900 text-white border-slate-800">
            <div className="flex items-center gap-2 text-brand-300 font-semibold text-sm mb-2">
              <GraduationCap className="w-4 h-4" />
              For Students
            </div>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Self-paced curriculum player & progress tracking
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Instant quiz scores & detailed answer explanations
              </li>
            </ul>
          </Card>

          <Card className="bg-slate-900 text-white border-slate-800">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm mb-2">
              <BookOpen className="w-4 h-4" />
              For Instructors
            </div>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Course, video, PDF material & quiz builders
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Per-course student roster & announcement tools
              </li>
            </ul>
          </Card>

          <Card className="bg-slate-900 text-white border-slate-800">
            <div className="flex items-center gap-2 text-sky-300 font-semibold text-sm mb-2">
              <ShieldCheck className="w-4 h-4" />
              For Administrators
            </div>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                User role & account status management
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Course moderation & platform-wide broadcasts
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* Featured Courses */}
      {featuredCourses.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 w-full">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Popular Courses</h2>
              <p className="text-sm text-slate-600">Jump into our top-rated tracks</p>
            </div>
            <Link to="/courses" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all courses →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <Link key={course._id} to={`/courses/${course._id}`} className="group">
                <Card padding={false} className="overflow-hidden h-full flex flex-col hover:border-brand-300 transition-colors">
                  <div className="h-40 bg-gradient-to-br from-brand-600 to-indigo-800 flex items-center justify-center overflow-hidden">
                    {course.thumbnail?.url ? (
                      <img
                        src={course.thumbnail.url}
                        alt={course.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <BookOpen className="w-12 h-12 text-white/80" />
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <Badge color="brand">{course.category}</Badge>
                        <Badge color="slate">{course.level}</Badge>
                      </div>
                      <h3 className="font-semibold text-slate-900 group-hover:text-brand-600 transition-colors">
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                        {course.description}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {course.enrollmentCount} enrolled
                      </span>
                      <span>
                        {course.lessonCount} lessons · {formatDuration(course.estimatedDurationMinutes)}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        LearnSphere AI — Full-Stack MERN Learning Management System
      </footer>
    </div>
  );
}
