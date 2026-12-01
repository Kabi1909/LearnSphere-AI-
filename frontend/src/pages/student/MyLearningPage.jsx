import { BookOpen, CheckCircle2, Clock, PlayCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as enrollmentApi from '../../api/enrollment.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CourseCover } from '../../components/common/CourseCover';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { formatDuration, getInitials } from '../../utils/formatters';

const FILTER_TABS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

function MiniCircularProgressBadge({ percent = 0 }) {
  const clamped = Math.min(100, Math.max(0, Number(percent) || 0));
  const r = 13;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/45 backdrop-blur-md pl-1 pr-2.5 py-1 text-[11px] font-bold text-white ring-1 ring-white/25 shadow-sm">
      <svg className="h-6 w-6 -rotate-90" viewBox="0 0 32 32">
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="3"
        />
        <circle
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="tabular-nums">{clamped}%</span>
    </div>
  );
}

export default function MyLearningPage() {
  const toast = useToast();
  const [enrollments, setEnrollments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enrollmentApi
      .getMyEnrollments()
      .then((res) => setEnrollments(res.data.enrollments || []))
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load enrollments')))
      .finally(() => setLoading(false));
  }, [toast]);

  const filtered = enrollments.filter((e) =>
    filter === 'all' ? true : e.status === filter
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Learning"
        subtitle="Resume your enrolled courses and track completion milestones."
        badge={
          !loading && (
            <Badge color="brand" className="tabular-nums">
              {enrollments.length} enrolled
            </Badge>
          )
        }
        actions={
          <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  filter === tab.value
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={filter === 'all' ? 'No enrolled courses yet' : `No ${filter} courses`}
          description={
            filter === 'all'
              ? 'Explore the catalog and enroll in your next course to start learning.'
              : 'Switch filters or browse new courses to keep building momentum.'
          }
          action={
            filter === 'all' ? (
              <Link to="/courses">
                <Button>Browse Course Catalog</Button>
              </Link>
            ) : (
              <Button variant="secondary" onClick={() => setFilter('all')}>
                View All Enrollments
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((enr, idx) => {
            const c = enr.courseId;
            const isCompleted =
              enr.status === 'completed' || enr.progressPercent === 100;

            return (
              <Card
                key={enr._id}
                padding={false}
                hover
                revealDelay={Math.min(idx, 8) * 80}
                className="group overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <CourseCover
                  thumbnailUrl={c.thumbnail?.url}
                  title={c.title}
                  category={c.category}
                  level={c.level}
                  className="h-40"
                >
                  {/* Top-Right Ribbon / Circular Progress Indicator */}
                  <div className="absolute top-3 right-3 z-10">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-md ring-2 ring-white/30">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : (
                      <MiniCircularProgressBadge percent={enr.progressPercent} />
                    )}
                  </div>
                </CourseCover>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <Badge color="brand">{c.category}</Badge>
                      <Badge color={isCompleted ? 'emerald' : 'sky'} dot>
                        {enr.status}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                      {c.title}
                    </h3>
                    {enr.lastAccessedLessonId && (
                      <p className="mt-1 text-xs text-slate-500 truncate">
                        Last lesson: {enr.lastAccessedLessonId.title}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5 min-w-0">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                          {getInitials(c.instructorId?.name)}
                        </span>
                        <span className="truncate font-medium text-slate-700">
                          {c.instructorId?.name}
                        </span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {c.lessonCount} · {formatDuration(c.estimatedDurationMinutes)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <ProgressBar value={enr.progressPercent} size="sm" />
                    <Link to={`/learn/${c._id}`} className="block">
                      <Button className="w-full" size="sm">
                        <PlayCircle className="w-4 h-4" />
                        {isCompleted ? 'Review Course' : 'Continue Course'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
