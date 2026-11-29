import { BookOpen, PlayCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as enrollmentApi from '../../api/enrollment.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Spinner } from '../../components/common/Spinner';
import { useToast } from '../../hooks/useToast';
import { formatDuration } from '../../utils/formatters';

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Learning</h1>
          <p className="text-sm text-slate-500">
            Resume your enrolled courses and track completion milestones.
          </p>
        </div>

        <div className="flex gap-2">
          {['all', 'active', 'completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === tab
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses here yet"
          description="Explore the catalog and enroll in your next course to start learning."
          action={
            <Link to="/courses">
              <Button>Browse Course Catalog</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((enr) => {
            const c = enr.courseId;
            return (
              <Card key={enr._id} padding={false} className="overflow-hidden flex flex-col">
                <div className="h-36 bg-gradient-to-br from-brand-600 to-indigo-800 flex items-center justify-center overflow-hidden">
                  {c.thumbnail?.url ? (
                    <img
                      src={c.thumbnail.url}
                      alt={c.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <BookOpen className="w-10 h-10 text-white/80" />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge color="brand">{c.category}</Badge>
                      <Badge color={enr.status === 'completed' ? 'emerald' : 'sky'}>
                        {enr.status}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-slate-900">{c.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Instructor: {c.instructorId?.name} · {c.lessonCount} lessons ·{' '}
                      {formatDuration(c.estimatedDurationMinutes)}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <ProgressBar value={enr.progressPercent} size="sm" />
                    <Link to={`/learn/${c._id}`} className="block">
                      <Button className="w-full" size="sm">
                        <PlayCircle className="w-4 h-4" />
                        {enr.progressPercent === 100 ? 'Review Course' : 'Continue Course'}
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
