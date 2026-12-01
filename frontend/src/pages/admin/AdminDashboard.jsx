import {
  Activity,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Cloud,
  GraduationCap,
  HardDrive,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as analyticsApi from '../../api/analytics.api';
import api, { extractErrorMessage } from '../../api/axios';
import * as notificationApi from '../../api/notification.api';
import {
  ActivityAreaChart,
  DistributionPieChart,
  MetricsBarChart,
} from '../../components/charts/AnalyticsCharts';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { getCategoryCoverImage } from '../../components/common/CourseCover';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../../components/common/DataTable';
import { EmptyState } from '../../components/common/EmptyState';
import { Input, Textarea } from '../../components/common/Input';
import { Reveal } from '../../components/common/Reveal';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { StatCard } from '../../components/common/StatCard';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

const ACTIVITY_SERIES = [
  { key: 'lessonsCompleted', label: 'Lessons Completed', color: '#4f46e5' },
  { key: 'enrollments', label: 'Enrollments', color: '#10b981' },
  { key: 'quizzesSubmitted', label: 'Quizzes', color: '#f59e0b' },
];

const CATEGORY_BARS = [
  { key: 'courses', label: 'Courses', color: '#4f46e5' },
  { key: 'enrollments', label: 'Enrollments', color: '#10b981' },
];

const BROADCAST_TEMPLATES = [
  {
    label: 'New AI Feature',
    title: 'New Gemini AI Tutor Capabilities Live',
    message:
      'Students can now ask deeper lesson-grounded questions and get step-by-step explanations directly inside every course player.',
  },
  {
    label: 'Platform Maintenance',
    title: 'Scheduled Platform Maintenance Window',
    message:
      'LearnSphere AI will undergo brief routine maintenance this Sunday from 02:00 to 02:30 UTC. Progress and quiz scores remain safely preserved.',
  },
  {
    label: 'New Courses Live',
    title: 'Fresh Engineering & AI Tracks Now Open',
    message:
      'Explore newly published courses in our catalog with hands-on lessons, auto-graded quizzes, and AI study guidance.',
  },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [loading, setLoading] = useState(true);

  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [sending, setSending] = useState(false);
  const [activityRange, setActivityRange] = useState('14d');

  const visibleActivityTrend = useMemo(() => {
    const list = data?.activityTrend || [];
    return activityRange === '14d' ? list.slice(-14) : list;
  }, [data?.activityTrend, activityRange]);

  const fetchHealth = useCallback(async () => {
    setCheckingHealth(true);
    try {
      const res = await api.get('/health');
      setHealth(res.data?.data || null);
      setHealthError(false);
    } catch {
      setHealth(null);
      setHealthError(true);
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    Promise.allSettled([analyticsApi.getAdminAnalytics(), api.get('/health')])
      .then(([analyticsRes, healthRes]) => {
        if (analyticsRes.status === 'fulfilled') {
          setData(analyticsRes.value.data);
        } else {
          toast.error(
            extractErrorMessage(analyticsRes.reason, 'Failed to load analytics')
          );
        }

        if (healthRes.status === 'fulfilled') {
          setHealth(healthRes.value.data?.data || null);
          setHealthError(false);
        } else {
          setHealth(null);
          setHealthError(true);
        }
      })
      .finally(() => setLoading(false));
  }, [toast]);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await notificationApi.announce(announcement);
      toast.success(res.message);
      setAnnouncement({ title: '', message: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to send announcement'));
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!data) return null;

  const { kpis, usersByRole, coursesByCategory, activityTrend, topCourses } = data;
  const firstName = user?.name?.split(' ')[0] || 'Admin';
  const apiHealthy = !healthError && health?.status === 'ok';
  const geminiLive = health?.integrations?.gemini === 'configured';
  const storageCloud = health?.integrations?.cloudinary === 'configured';
  const maxEnrollments = Math.max(
    1,
    ...(topCourses || []).map((c) => c.enrollmentCount || 0)
  );

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner with Live Platform Health Pills */}
      <Reveal className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-brand-950 to-indigo-950 p-6 sm:p-7 text-white shadow-card">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="absolute -top-20 -right-16 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 backdrop-blur-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Executive Command Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome back, {firstName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Overseeing{' '}
              <span className="font-semibold text-white tabular-nums">
                {kpis.totalUsers} users
              </span>
              ,{' '}
              <span className="font-semibold text-white tabular-nums">
                {kpis.publishedCourses} published courses
              </span>
              , and{' '}
              <span className="font-semibold text-white tabular-nums">
                {kpis.totalAISessions} AI tutoring sessions
              </span>{' '}
              in real time.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link to="/admin/users">
                <Button
                  size="sm"
                  variant="ghost"
                  className="border border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Users className="w-3.5 h-3.5" />
                  Manage Users
                </Button>
              </Link>
              <Link to="/admin/courses">
                <Button
                  size="sm"
                  variant="ghost"
                  className="border border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Course Moderation
                </Button>
              </Link>
            </div>
          </div>

          {/* Live Platform Health Status Pills */}
          <div className="rounded-xl border border-white/15 bg-white/10 backdrop-blur-md p-4 space-y-3 lg:min-w-[320px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-300" />
                Live Platform Health
              </span>
              <button
                type="button"
                onClick={fetchHealth}
                disabled={checkingHealth}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-brand-200 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50"
                title="Refresh /api/v1/health status"
              >
                <RefreshCw
                  className={`w-3 h-3 ${checkingHealth ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {/* API Status Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/40 px-3 py-1.5 text-xs">
                <span
                  className={`h-2 w-2 rounded-full ${
                    apiHealthy
                      ? 'bg-emerald-400 animate-pulse'
                      : 'bg-rose-400'
                  }`}
                />
                <span className="text-slate-300">API:</span>
                <span
                  className={`font-semibold ${
                    apiHealthy ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {apiHealthy ? 'Operational' : 'Offline'}
                </span>
              </div>

              {/* Gemini Mode Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/40 px-3 py-1.5 text-xs">
                <Sparkles
                  className={`w-3.5 h-3.5 ${
                    geminiLive ? 'text-violet-300' : 'text-amber-300'
                  }`}
                />
                <span className="text-slate-300">Gemini:</span>
                <span
                  className={`font-semibold ${
                    geminiLive ? 'text-violet-200' : 'text-amber-200'
                  }`}
                >
                  {health ? (geminiLive ? 'Live API' : 'Demo Fallback') : '—'}
                </span>
              </div>

              {/* Storage Mode Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/40 px-3 py-1.5 text-xs">
                {storageCloud ? (
                  <Cloud className="w-3.5 h-3.5 text-sky-300" />
                ) : (
                  <HardDrive className="w-3.5 h-3.5 text-slate-300" />
                )}
                <span className="text-slate-300">Storage:</span>
                <span
                  className={`font-semibold ${
                    storageCloud ? 'text-sky-200' : 'text-slate-100'
                  }`}
                >
                  {health ? (storageCloud ? 'Cloudinary' : 'Local Storage') : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/users"
          className="group/kpi relative block rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        >
          <StatCard
            title="Total Users"
            value={kpis.totalUsers}
            subtitle={`${kpis.activeUsers} active · ${kpis.suspendedUsers} suspended`}
            icon={Users}
            accent="brand"
          />
          <span className="pointer-events-none absolute bottom-3 right-3.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-brand-600 opacity-0 translate-x-0.5 transition-all duration-200 group-hover/kpi:opacity-100 group-hover/kpi:translate-x-0">
            Manage <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>
        <Link
          to="/admin/courses"
          className="group/kpi relative block rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        >
          <StatCard
            title="Courses"
            value={kpis.totalCourses}
            subtitle={`${kpis.publishedCourses} published`}
            icon={BookOpen}
            accent="emerald"
          />
          <span className="pointer-events-none absolute bottom-3 right-3.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600 opacity-0 translate-x-0.5 transition-all duration-200 group-hover/kpi:opacity-100 group-hover/kpi:translate-x-0">
            Moderate <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>
        <Link
          to="/admin/courses"
          className="group/kpi relative block rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        >
          <StatCard
            title="Enrollments"
            value={kpis.totalEnrollments}
            subtitle={`${kpis.completedEnrollments} completions`}
            icon={GraduationCap}
            accent="sky"
          />
          <span className="pointer-events-none absolute bottom-3 right-3.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-600 opacity-0 translate-x-0.5 transition-all duration-200 group-hover/kpi:opacity-100 group-hover/kpi:translate-x-0">
            Catalog <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>
        <StatCard
          title="Assessments & AI"
          value={`${kpis.avgQuizScore}% avg`}
          subtitle={`${kpis.totalQuizAttempts} attempts · ${kpis.totalAISessions} AI chats`}
          icon={Sparkles}
          accent="purple"
        />
      </div>

      {/* Charts */}
      <div className="pt-6 border-t border-slate-200/70 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card revealDelay={0} className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {activityRange === '14d' ? '14-Day' : '30-Day'} Platform Activity
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Daily lesson completions, enrollments, and quiz submissions
              </p>
            </div>
            <div
              className="inline-flex rounded-lg border border-slate-200/90 bg-slate-100/80 p-0.5"
              role="group"
              aria-label="Activity timeframe"
            >
              {[
                { key: '14d', label: '14D' },
                { key: '30d', label: '30D' },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setActivityRange(option.key)}
                  aria-pressed={activityRange === option.key}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                    activityRange === option.key
                      ? 'bg-white text-brand-700 shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <ActivityAreaChart data={visibleActivityTrend} series={ACTIVITY_SERIES} />
        </Card>

        <Card revealDelay={90}>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Users by Role</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution across platform workspaces
            </p>
          </div>
          <DistributionPieChart data={usersByRole} totalLabel="Users" />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card revealDelay={0}>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Courses & Enrollments by Category
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Catalog breadth and learner demand by domain
            </p>
          </div>
          <MetricsBarChart
            data={coursesByCategory}
            xKey="category"
            bars={CATEGORY_BARS}
          />
        </Card>

        {/* Platform Announcement */}
        <Card revealDelay={90}>
          <div className="flex items-start gap-3 mb-4">
            <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600 ring-1 ring-inset ring-brand-200/70">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Broadcast Platform Announcement
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Deliver a notification to all active instructors and students.
              </p>
            </div>
          </div>
          <form onSubmit={handleBroadcast} className="space-y-3.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 mb-2">
                Quick templates
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BROADCAST_TEMPLATES.map((tpl) => {
                  const isSelected =
                    announcement.title === tpl.title &&
                    announcement.message === tpl.message;
                  return (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() =>
                        setAnnouncement({ title: tpl.title, message: tpl.message })
                      }
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        isSelected
                          ? 'border-brand-300 bg-brand-50 text-brand-700 shadow-xs'
                          : 'border-slate-200/90 bg-slate-50/70 text-slate-600 hover:border-brand-200 hover:bg-brand-50/40 hover:text-brand-700'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Input
              label="Title"
              required
              placeholder="e.g., New Gemini AI Features Available"
              value={announcement.title}
              onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
            />
            <Textarea
              label="Message"
              required
              rows={3}
              placeholder="Write your platform-wide announcement..."
              value={announcement.message}
              onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
            />

            {/* Live Notification Tray Preview */}
            <div className="rounded-xl border border-brand-200/80 bg-brand-50/50 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  Live User Preview
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-inset ring-brand-200/80">
                  Notification Tray
                </span>
              </div>
              <div className="flex items-start gap-3 rounded-lg border border-brand-200/70 bg-white p-2.5 shadow-2xs">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-200/70">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {announcement.title.trim() || 'Announcement headline preview'}
                    </p>
                    <span className="text-[10px] font-medium text-slate-500 shrink-0">
                      Just now
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {announcement.message.trim() ||
                      'Your platform-wide message to all active students and instructors will appear here.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-1">
              <Button type="submit" loading={sending}>
                Send Broadcast
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Top Courses */}
      <div className="pt-6 border-t border-slate-200/70 space-y-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Top Performing Courses</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Highest enrollment tracks currently live on the platform
          </p>
        </div>

        {topCourses.length === 0 ? (
          <EmptyState
            compact
            icon={BookOpen}
            title="No published courses yet"
            description="Published courses and enrollment rankings will appear here."
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell className="w-20 text-slate-600">Rank</TableHeaderCell>
                  <TableHeaderCell className="text-slate-600">Course</TableHeaderCell>
                  <TableHeaderCell className="text-slate-600">Instructor</TableHeaderCell>
                  <TableHeaderCell className="text-slate-600">Category</TableHeaderCell>
                  <TableHeaderCell className="text-slate-600">Lessons</TableHeaderCell>
                  <TableHeaderCell align="right" className="text-slate-600">
                    Enrollments
                  </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topCourses.map((c, index) => {
                  const pct = Math.max(
                    8,
                    Math.round(((c.enrollmentCount || 0) / maxEnrollments) * 100)
                  );
                  const rawTitle = c.title || '';
                  const hasDraftSuffix = /\s*\(draft\)\s*$/i.test(rawTitle);
                  const isDraft = c.status === 'draft' || hasDraftSuffix;
                  const displayTitle = rawTitle.replace(/\s*\(draft\)\s*$/i, '');

                  return (
                    <TableRow key={c._id}>
                      <TableCell>
                        {index === 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-200/90 tabular-nums">
                            <Trophy className="w-3.5 h-3.5 text-amber-500" />
                            #1
                          </span>
                        ) : index === 1 ? (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-inset ring-slate-300/80 tabular-nums">
                            #2
                          </span>
                        ) : index === 2 ? (
                          <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-orange-700 ring-1 ring-inset ring-orange-200/90 tabular-nums">
                            #3
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200/70 tabular-nums">
                            #{index + 1}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <img
                            src={c.thumbnail?.url || getCategoryCoverImage(c.category)}
                            alt={displayTitle}
                            loading="lazy"
                            className="h-10 w-14 shrink-0 rounded-lg object-cover ring-1 ring-slate-200/80 shadow-xs"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <Link
                                to={`/courses/${c._id}`}
                                className="font-semibold text-slate-900 hover:text-brand-600 transition-colors line-clamp-1"
                              >
                                {displayTitle}
                              </Link>
                              {isDraft && (
                                <Badge color="amber" dot className="shrink-0">
                                  Draft
                                </Badge>
                              )}
                            </div>
                            {c.level && (
                              <p className="text-[11px] font-medium text-slate-600 capitalize mt-0.5">
                                {c.level}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-slate-700">
                        {c.instructorId?.name || 'Instructor'}
                      </TableCell>
                      <TableCell>
                        <Badge color="brand">{c.category}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-700 tabular-nums">
                        {c.lessonCount}
                      </TableCell>
                      <TableCell align="right">
                        <div className="inline-flex items-center justify-end gap-2.5">
                          <div className="hidden sm:block w-24 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 tabular-nums">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            {c.enrollmentCount}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </div>
    </div>
  );
}
