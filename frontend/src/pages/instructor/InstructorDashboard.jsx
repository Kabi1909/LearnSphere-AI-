import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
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
import { PageHeader } from '../../components/common/PageHeader';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { StatCard } from '../../components/common/StatCard';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime, getInitials } from '../../utils/formatters';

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
    return <DashboardSkeleton />;
  }

  if (!data) return null;

  const { kpis, coursePerformance, activityTrend, recentAttempts } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instructor Studio"
        subtitle="Monitor student engagement, course completions, and assessment mastery."
        actions={
          <>
            <Link to="/instructor/courses">
              <Button variant="secondary">My Courses</Button>
            </Link>
            <Link to="/instructor/courses/new">
              <Button>
                <PlusCircle className="w-4 h-4" />
                Create Course
              </Button>
            </Link>
          </>
        }
      />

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
      <div className="pt-6 border-t border-slate-200/70 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Course Completion & Quiz Scores (%)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Average learner progress vs. assessment outcomes per course
            </p>
          </div>
          {coursePerformance.length === 0 ? (
            <EmptyState
              compact
              icon={BookOpen}
              title="No course metrics yet"
              description="Create and publish your first course to track learner outcomes."
              action={
                <Link to="/instructor/courses/new">
                  <Button size="sm">Create First Course</Button>
                </Link>
              }
            />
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
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              14-Day Student Activity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily lesson completions, quiz attempts, and new enrollments
            </p>
          </div>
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
      <div className="pt-6 border-t border-slate-200/70 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recent Student Quiz Submissions
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest auto-graded assessment results across your courses
            </p>
          </div>
          <Link
            to="/instructor/courses"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            Manage Courses →
          </Link>
        </div>

        {recentAttempts.length === 0 ? (
          <EmptyState
            compact
            icon={ClipboardList}
            title="No quiz submissions yet"
            description="Once students complete your published quizzes, their scores will appear here."
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Student</TableHeaderCell>
                  <TableHeaderCell>Course</TableHeaderCell>
                  <TableHeaderCell>Quiz</TableHeaderCell>
                  <TableHeaderCell>Score</TableHeaderCell>
                  <TableHeaderCell align="right">Submitted</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentAttempts.map((att) => (
                  <TableRow key={att._id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                          {getInitials(att.studentId?.name)}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {att.studentId?.name || 'Student'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {att.courseId?.title || '—'}
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {att.quizId?.title || '—'}
                    </TableCell>
                    <TableCell>
                      <Badge color={att.passed ? 'emerald' : 'rose'} dot>
                        <CheckCircle2 className="w-3 h-3" />
                        {att.percentage}% ({att.passed ? 'Passed' : 'Failed'})
                      </Badge>
                    </TableCell>
                    <TableCell align="right" className="text-xs text-slate-500 tabular-nums">
                      {formatRelativeTime(att.submittedAt)}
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
