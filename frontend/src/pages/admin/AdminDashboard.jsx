import {
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Megaphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import * as analyticsApi from '../../api/analytics.api';
import { extractErrorMessage } from '../../api/axios';
import * as notificationApi from '../../api/notification.api';
import {
  ActivityAreaChart,
  DistributionPieChart,
  MetricsBarChart,
} from '../../components/charts/AnalyticsCharts';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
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
import { PageHeader } from '../../components/common/PageHeader';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { StatCard } from '../../components/common/StatCard';
import { useToast } from '../../hooks/useToast';

export default function AdminDashboard() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    analyticsApi
      .getAdminAnalytics()
      .then((res) => setData(res.data))
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load analytics')))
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Overview"
        subtitle="Real-time LearnSphere AI metrics, enrollment activity, and system health."
        badge={
          <Badge color="emerald" dot>
            System Healthy
          </Badge>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={kpis.totalUsers}
          subtitle={`${kpis.activeUsers} active · ${kpis.suspendedUsers} suspended`}
          icon={Users}
          accent="brand"
        />
        <StatCard
          title="Courses"
          value={kpis.totalCourses}
          subtitle={`${kpis.publishedCourses} published`}
          icon={BookOpen}
          accent="emerald"
        />
        <StatCard
          title="Enrollments"
          value={kpis.totalEnrollments}
          subtitle={`${kpis.completedEnrollments} completions`}
          icon={GraduationCap}
          accent="sky"
        />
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
        <Card className="lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              30-Day Platform Activity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily lesson completions, enrollments, and quiz submissions
            </p>
          </div>
          <ActivityAreaChart
            data={activityTrend}
            series={[
              { key: 'lessonsCompleted', label: 'Lessons Completed', color: '#4f46e5' },
              { key: 'enrollments', label: 'Enrollments', color: '#10b981' },
              { key: 'quizzesSubmitted', label: 'Quizzes', color: '#f59e0b' },
            ]}
          />
        </Card>

        <Card>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Users by Role</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution across platform workspaces
            </p>
          </div>
          <DistributionPieChart data={usersByRole} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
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
            bars={[
              { key: 'courses', label: 'Courses', color: '#6366f1' },
              { key: 'enrollments', label: 'Enrollments', color: '#10b981' },
            ]}
          />
        </Card>

        {/* Platform Announcement */}
        <Card>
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
                  <TableHeaderCell>Course</TableHeaderCell>
                  <TableHeaderCell>Instructor</TableHeaderCell>
                  <TableHeaderCell>Category</TableHeaderCell>
                  <TableHeaderCell>Lessons</TableHeaderCell>
                  <TableHeaderCell align="right">Enrollments</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {topCourses.map((c) => (
                  <TableRow key={c._id}>
                    <TableCell className="font-semibold text-slate-900">
                      {c.title}
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {c.instructorId?.name}
                    </TableCell>
                    <TableCell>
                      <Badge color="brand">{c.category}</Badge>
                    </TableCell>
                    <TableCell className="text-slate-600 tabular-nums">
                      {c.lessonCount}
                    </TableCell>
                    <TableCell align="right">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 tabular-nums">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        {c.enrollmentCount}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </div>
    </div>
  );
}
