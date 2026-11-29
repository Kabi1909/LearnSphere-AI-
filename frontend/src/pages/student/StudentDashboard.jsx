import {
  Award,
  BookOpen,
  CheckCircle2,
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
import { ProgressBar } from '../../components/common/ProgressBar';
import { Spinner } from '../../components/common/Spinner';
import { StatCard } from '../../components/common/StatCard';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime } from '../../utils/formatters';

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
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!analytics) return null;

  const { kpis, courseProgress, activityTrend, recentAttempts } = analytics;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500">
            Track your active courses, quiz mastery, and daily learning momentum.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/ai-assistant">
            <Button variant="secondary">
              <Sparkles className="w-4 h-4 text-brand-600" />
              AI Assistant
            </Button>
          </Link>
          <Link to="/courses">
            <Button>
              <Compass className="w-4 h-4" />
              Explore Courses
            </Button>
          </Link>
        </div>
      </div>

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
          title="Completion Focus"
          value={
            kpis.enrolledCourses > 0
              ? `${Math.round(
                  courseProgress.reduce((s, c) => s + c.progressPercent, 0) /
                    kpis.enrolledCourses
                )}%`
              : '0%'
          }
          subtitle="Average progress across courses"
          icon={PlayCircle}
          accent="sky"
        />
      </div>

      {/* Continue Learning */}
      {enrollments.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Continue Learning</h2>
            <Link
              to="/student/learning"
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrollments.slice(0, 3).map((enr) => (
              <Card key={enr._id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge color="brand">{enr.courseId.category}</Badge>
                    <Badge color={enr.status === 'completed' ? 'emerald' : 'slate'}>
                      {enr.status}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-slate-900">{enr.courseId.title}</h3>
                  {enr.lastAccessedLessonId && (
                    <p className="mt-1 text-xs text-slate-500 truncate">
                      Last lesson: {enr.lastAccessedLessonId.title}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <ProgressBar value={enr.progressPercent} size="sm" />
                  <Link to={`/learn/${enr.courseId._id}`} className="block">
                    <Button size="sm" className="w-full">
                      <PlayCircle className="w-4 h-4" />
                      {enr.progressPercent === 100 ? 'Review Course' : 'Resume Learning'}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            14-Day Learning Activity
          </h2>
          <ActivityAreaChart
            data={activityTrend}
            series={[
              { key: 'lessonsCompleted', label: 'Lessons', color: '#4f46e5' },
              { key: 'quizzesSubmitted', label: 'Quizzes', color: '#10b981' },
              { key: 'aiChats', label: 'AI Tutor Chats', color: '#8b5cf6' },
            ]}
          />
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            Course Progress Breakdown (%)
          </h2>
          {courseProgress.length === 0 ? (
            <p className="text-sm text-slate-500 py-16 text-center">
              Enroll in a course to visualize your progress.
            </p>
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
        <h2 className="text-base font-semibold text-slate-900 mb-3">Recent Quiz Results</h2>
        {recentAttempts.length === 0 ? (
          <p className="text-sm text-slate-500">You have not attempted any quizzes yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentAttempts.map((att) => (
              <div
                key={att._id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {att.quizId?.title || 'Quiz'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {att.courseId?.title} · Attempt #{att.attemptNumber} ·{' '}
                    {formatRelativeTime(att.submittedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge color={att.passed ? 'emerald' : 'rose'}>
                    {att.percentage}% ({att.passed ? 'Passed' : 'Failed'})
                  </Badge>
                  {att.quizId?._id && (
                    <Link
                      to={`/quizzes/${att.quizId._id}/result`}
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      View Review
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
