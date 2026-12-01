import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardList,
  Layers,
  PlusCircle,
  Sparkles,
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
import { Reveal } from '../../components/common/Reveal';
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

      {/* Quick Actions Launchpad Banner */}
      <Reveal className="rounded-2xl border border-slate-200/80 bg-gradient-to-r from-white via-brand-50/40 to-indigo-50/50 p-4 sm:p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-brand-600 text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-sm font-bold text-slate-900">
              Quick Actions Launchpad
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Jump straight into your teaching workflows
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              to: '/instructor/courses/new',
              title: 'Create Course',
              desc: 'Start a new course with lessons & cover art',
              icon: PlusCircle,
              iconBg: 'bg-gradient-to-br from-brand-600 to-indigo-600 text-white shadow-sm shadow-brand-500/25',
              hoverBorder: 'hover:border-brand-300',
            },
            {
              to: '/instructor/courses',
              title: 'Manage Courses',
              desc: 'Edit curriculum, materials & AI quizzes',
              icon: Layers,
              iconBg: 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-sm shadow-sky-500/25',
              hoverBorder: 'hover:border-sky-300',
            },
            {
              to: '/ai-assistant',
              title: 'AI Assistant',
              desc: 'Brainstorm outlines, examples & quiz prompts',
              icon: Bot,
              iconBg: 'bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-sm shadow-violet-500/25',
              hoverBorder: 'hover:border-violet-300',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-white/95 p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card ${item.hoverBorder}`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${item.iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {item.desc}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-600" />
              </Link>
            );
          })}
        </div>
      </Reveal>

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
        <Card revealDelay={0}>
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

        <Card revealDelay={90}>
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
