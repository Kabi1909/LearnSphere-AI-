import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as analyticsApi from '../../api/analytics.api';
import { extractErrorMessage } from '../../api/axios';
import * as enrollmentApi from '../../api/enrollment.api';
import {
  ActivityAreaChart,
  MetricsBarChart,
} from '../../components/charts/AnalyticsCharts';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import {
  CourseCover,
  getCategoryCoverImage,
} from '../../components/common/CourseCover';
import { EmptyState } from '../../components/common/EmptyState';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Reveal } from '../../components/common/Reveal';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { StatCard } from '../../components/common/StatCard';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatDuration, formatRelativeTime } from '../../utils/formatters';

function HeroProgressRing({ percentage = 0 }) {
  const clamped = Math.min(100, Math.max(0, Number(percentage) || 0));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="animate-reveal-scale relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 92 92">
        <circle
          cx="46"
          cy="46"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="7"
        />
        <circle
          cx="46"
          cy="46"
          r={radius}
          fill="none"
          stroke="#ffffff"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="text-xl font-extrabold tracking-tight tabular-nums">
          {clamped}%
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-brand-100">
          Overall
        </span>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.getStudentAnalytics(),
      enrollmentApi.getMyEnrollments(),
    ])
      .then(([aRes, eRes]) => {
        setAnalytics(aRes.data);
        setEnrollments(eRes.data.enrollments || []);
      })
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!analytics) return null;

  const { kpis, courseProgress, activityTrend, recentAttempts } = analytics;

  const avgCourseProgress =
    kpis.enrolledCourses > 0
      ? Math.round(
          courseProgress.reduce((s, c) => s + c.progressPercent, 0) /
            kpis.enrolledCourses
        )
      : 0;

  // Most recently accessed active course (fallback to most recent enrollment)
  const spotlightEnrollment =
    enrollments.find((e) => e.status === 'active') || enrollments[0] || null;

  return (
    <div className="space-y-6">
      {/* Welcome Hero Card with Soft Indigo-to-Sky Gradient & Circular Progress Ring */}
      <Reveal className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-indigo-600 to-sky-600 p-6 sm:p-7 text-white shadow-card-hover">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.65) 1px, transparent 0)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-violet-400/20 blur-3xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-center gap-5">
            <HeroProgressRing percentage={avgCourseProgress} />
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                Student Learning Hub
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome back, {user?.name?.split(' ')[0]}!
              </h1>
              <p className="text-xs sm:text-sm text-brand-100 max-w-lg leading-relaxed">
                You&apos;ve completed{' '}
                <span className="font-bold text-white tabular-nums">
                  {kpis.lessonsCompleted} lesson{kpis.lessonsCompleted === 1 ? '' : 's'}
                </span>{' '}
                across{' '}
                <span className="font-bold text-white tabular-nums">
                  {kpis.enrolledCourses} course{kpis.enrolledCourses === 1 ? '' : 's'}
                </span>
                . Keep your learning streak going today.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link to="/ai-assistant">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="border border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Assistant
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="border border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Explore Catalog
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Prominent "Resume Last Lesson" Spotlight CTA */}
          <div className="lg:col-span-5">
            {spotlightEnrollment ? (
              <div className="rounded-xl border border-white/20 bg-white/15 backdrop-blur-md p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-100">
                    Spotlight · Jump Back In
                  </span>
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    {spotlightEnrollment.progressPercent}% done
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={
                      spotlightEnrollment.courseId.thumbnail?.url ||
                      getCategoryCoverImage(spotlightEnrollment.courseId.category)
                    }
                    alt={spotlightEnrollment.courseId.title}
                    className="h-12 w-16 shrink-0 rounded-lg object-cover ring-1 ring-white/30 shadow-xs"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">
                      {spotlightEnrollment.courseId.title}
                    </p>
                    <p className="text-xs text-brand-100 truncate mt-0.5">
                      {spotlightEnrollment.lastAccessedLessonId
                        ? `Last lesson: ${spotlightEnrollment.lastAccessedLessonId.title}`
                        : 'Ready to begin Lesson 1'}
                    </p>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{ width: `${spotlightEnrollment.progressPercent}%` }}
                  />
                </div>
                <Link
                  to={`/learn/${spotlightEnrollment.courseId._id}`}
                  className="block pt-0.5"
                >
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full border-white/20 bg-white text-brand-700 hover:bg-brand-50 font-semibold"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Resume Last Lesson
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="rounded-xl border border-white/20 bg-white/15 backdrop-blur-md p-4 space-y-3">
                <p className="text-sm font-bold text-white">Start Your First Track</p>
                <p className="text-xs text-brand-100 leading-relaxed">
                  Enroll in a course to unlock interactive lessons, quizzes, and your AI Tutor.
                </p>
                <Link to="/courses" className="block">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full border-white/20 bg-white text-brand-700 hover:bg-brand-50 font-semibold"
                  >
                    <Compass className="w-4 h-4" />
                    Browse Course Catalog
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </Reveal>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Enrolled Courses"
          value={kpis.enrolledCourses}
          subtitle={`${kpis.completedCourses} completed · ${kpis.inProgressCourses} active`}
          icon={BookOpen}
          accent="brand"
        />
        <StatCard
          title="Lessons Completed"
          value={kpis.lessonsCompleted}
          subtitle="Across all enrolled tracks"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Avg Quiz Score"
          value={`${kpis.avgQuizScore}%`}
          subtitle={`${kpis.quizzesAttempted} attempts (${kpis.passedQuizzes} passed)`}
          icon={Award}
          accent="purple"
        />
        <StatCard
          title="Overall Progress"
          value={`${avgCourseProgress}%`}
          subtitle="Average completion rate"
          icon={PlayCircle}
          accent="sky"
        />
      </div>

      {/* Continue Learning */}
      <div className="pt-6 border-t border-slate-200/70 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Continue Learning</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pick up right where you left off
            </p>
          </div>
          {enrollments.length > 0 && (
            <Link
              to="/student/learning"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {enrollments.length === 0 ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="Start your first course"
            description="Browse the catalog to enroll in a course and unlock lessons, quizzes, and the AI Tutor."
            action={
              <Link to="/courses">
                <Button size="sm">Browse Course Catalog</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {enrollments.slice(0, 3).map((enr, idx) => (
              <Card
                key={enr._id}
                padding={false}
                hover
                revealDelay={idx * 80}
                className="group overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <CourseCover
                  thumbnailUrl={enr.courseId.thumbnail?.url}
                  title={enr.courseId.title}
                  category={enr.courseId.category}
                  level={enr.courseId.level}
                  durationText={formatDuration(enr.courseId.estimatedDurationMinutes)}
                  className="h-32"
                  iconSize="w-9 h-9"
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge color="brand">{enr.courseId.category}</Badge>
                      <Badge
                        color={enr.status === 'completed' ? 'emerald' : 'sky'}
                        dot
                      >
                        {enr.status}
                      </Badge>
                    </div>
                    <h3 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {enr.courseId.title}
                    </h3>
                    {enr.lastAccessedLessonId && (
                      <p className="mt-1 text-xs text-slate-500 truncate">
                        Up next: {enr.lastAccessedLessonId.title}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <ProgressBar value={enr.progressPercent} size="sm" />
                    <Link to={`/learn/${enr.courseId._id}`} className="block">
                      <Button size="sm" className="w-full">
                        <PlayCircle className="w-4 h-4" />
                        {enr.progressPercent === 100
                          ? 'Review Course'
                          : 'Resume Learning'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="pt-6 border-t border-slate-200/70 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card revealDelay={0}>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              14-Day Learning Activity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Your lessons completed, quizzes submitted, and AI tutor sessions
            </p>
          </div>
          <ActivityAreaChart
            data={activityTrend}
            series={[
              { key: 'lessonsCompleted', label: 'Lessons', color: '#4f46e5' },
              { key: 'quizzesSubmitted', label: 'Quizzes', color: '#10b981' },
              { key: 'aiChats', label: 'AI Tutor Chats', color: '#8b5cf6' },
            ]}
          />
        </Card>

        <Card revealDelay={90}>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Course Progress Breakdown (%)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Completion percentage across each enrolled course
            </p>
          </div>
          {courseProgress.length === 0 ? (
            <EmptyState
              compact
              icon={Compass}
              title="No active enrollments yet"
              description="Enroll in a course to visualize your progress chart here."
            />
          ) : (
            <MetricsBarChart
              data={courseProgress}
              xKey="courseTitle"
              bars={[{ key: 'progressPercent', label: 'Progress %', color: '#4f46e5' }]}
            />
          )}
        </Card>
      </div>

      {/* Recent Quizzes */}
      <Card>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">Recent Quiz Results</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Review past attempts and question explanations
          </p>
        </div>
        {recentAttempts.length === 0 ? (
          <EmptyState
            compact
            icon={ClipboardList}
            title="No quizzes attempted yet"
            description="Complete a course quiz to see your score and detailed breakdown here."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {recentAttempts.map((att) => (
              <div
                key={att._id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm hover:bg-slate-50/70 px-2 -mx-2 rounded-lg transition-colors"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {att.quizId?.title || 'Quiz'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {att.courseId?.title} · Attempt #{att.attemptNumber} ·{' '}
                    {formatRelativeTime(att.submittedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge color={att.passed ? 'emerald' : 'rose'} dot>
                    {att.percentage}% ({att.passed ? 'Passed' : 'Failed'})
                  </Badge>
                  {att.quizId?._id && (
                    <Link to={`/quizzes/${att.quizId._id}/result`}>
                      <Button size="sm" variant="secondary">
                        Review
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
