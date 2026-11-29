import {
  Award,
  BookOpen,
  CheckCircle2,
  PlusCircle,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as analyticsApi from '../../api/analytics.api';
import { extractErrorMessage } from '../../api/axios';
import {
  ActivityAreaChart,
  MetricsBarChart,
} from '../../components/charts/AnalyticsCharts';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Spinner } from '../../components/common/Spinner';
import { StatCard } from '../../components/common/StatCard';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime } from '../../utils/formatters';

export default function InstructorDashboard() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .getInstructorAnalytics()
      .then((res) => setData(res.data))
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load analytics')))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!data) return null;

  const { kpis, coursePerformance, activityTrend, recentAttempts } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Instructor Studio</h1>
          <p className="text-sm text-slate-500">
            Monitor student engagement, course completions, and quiz performance.
          </p>
        </div>
        <Link to="/instructor/courses/new">
          <Button>
            <PlusCircle className="w-4 h-4" />
            Create Course
          </Button>
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Courses"
          value={kpis.totalCourses}
          subtitle={`${kpis.publishedCourses} published · ${kpis.totalQuizzes} quizzes`}
          icon={BookOpen}
          accent="brand"
        />
        <StatCard
          title="Enrolled Students"
          value={kpis.totalEnrollments}
          subtitle={`${kpis.uniqueStudents} unique learners`}
          icon={Users}
          accent="emerald"
        />
        <StatCard
          title="Avg Completion"
          value={`${kpis.avgCompletionRate}%`}
          subtitle="Across active enrollments"
          icon={TrendingUp}
          accent="sky"
        />
        <StatCard
          title="Avg Quiz Score"
          value={`${kpis.avgQuizScore}%`}
          subtitle="Auto-graded assessments"
          icon={Award}
          accent="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            Course Completion & Quiz Scores (%)
          </h2>
          {coursePerformance.length === 0 ? (
            <p className="text-sm text-slate-500 py-16 text-center">
              Create your first course to see course metrics.
            </p>
          ) : (
            <MetricsBarChart
              data={coursePerformance}
              xKey="courseTitle"
              bars={[
                { key: 'avgProgress', label: 'Avg Progress %', color: '#4f46e5' },
                { key: 'avgQuizScore', label: 'Avg Quiz %', color: '#10b981' },
              ]}
            />
          )}
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            14-Day Student Activity
          </h2>
          <ActivityAreaChart
            data={activityTrend}
            series={[
              { key: 'lessonsCompleted', label: 'Lessons Completed', color: '#4f46e5' },
              { key: 'quizzesSubmitted', label: 'Quiz Attempts', color: '#10b981' },
              { key: 'enrollments', label: 'New Enrollments', color: '#f59e0b' },
            ]}
          />
        </Card>
      </div>

      {/* Recent Submissions */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Recent Student Quiz Submissions
          </h2>
          <Link
            to="/instructor/courses"
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            Manage Courses →
          </Link>
        </div>
        {recentAttempts.length === 0 ? (
          <p className="text-sm text-slate-500">No quiz attempts recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Student</th>
                  <th className="py-2.5 pr-4">Course</th>
                  <th className="py-2.5 pr-4">Quiz</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAttempts.map((att) => (
                  <tr key={att._id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {att.studentId?.name || 'Student'}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {att.courseId?.title || '—'}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {att.quizId?.title || '—'}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge color={att.passed ? 'emerald' : 'rose'}>
                        <CheckCircle2 className="w-3 h-3" />
                        {att.percentage}% ({att.passed ? 'Passed' : 'Failed'})
                      </Badge>
                    </td>
                    <td className="py-3 text-xs text-slate-500">
                      {formatRelativeTime(att.submittedAt)}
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
