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
import { Input, Textarea } from '../../components/common/Input';
import { Spinner } from '../../components/common/Spinner';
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
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!data) return null;

  const { kpis, usersByRole, coursesByCategory, activityTrend, topCourses } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-sm text-slate-500">
          Real-time LearnSphere AI metrics, enrollment activity, and system health.
        </p>
      </div>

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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            30-Day Platform Activity
          </h2>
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
          <h2 className="text-base font-semibold text-slate-900 mb-3">Users by Role</h2>
          <DistributionPieChart data={usersByRole} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            Courses & Enrollments by Category
          </h2>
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
          <div className="flex items-center gap-2 mb-3">
            <Megaphone className="w-5 h-5 text-brand-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Broadcast Platform Announcement
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Send a notification to all active instructors and students.
          </p>
          <form onSubmit={handleBroadcast} className="space-y-3">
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
            <Button type="submit" loading={sending}>
              Send Broadcast
            </Button>
          </form>
        </Card>
      </div>

      {/* Top Courses */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900 mb-4">Top Courses</h2>
        {topCourses.length === 0 ? (
          <p className="text-sm text-slate-500">No published courses yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5 pr-4">Instructor</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Lessons</th>
                  <th className="py-2.5">Enrollments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topCourses.map((c) => (
                  <tr key={c._id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">{c.title}</td>
                    <td className="py-3 pr-4 text-slate-600">{c.instructorId?.name}</td>
                    <td className="py-3 pr-4">
                      <Badge color="brand">{c.category}</Badge>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{c.lessonCount}</td>
                    <td className="py-3 font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      {c.enrollmentCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
