import { BookOpen, Eye, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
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
import { ConfirmDialog } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
];

export default function CourseModerationPage() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await courseApi.listCourses({ status: statusFilter, limit: 50 });
      setCourses(res.data.courses || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load courses'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const handleStatusChange = async (courseId, newStatus) => {
    try {
      const res = await courseApi.updateCourseStatus(courseId, newStatus);
      setCourses((prev) =>
        prev.map((c) => (c._id === courseId ? res.data.course : c))
      );
      toast.success(res.message);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to change course status'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await courseApi.deleteCourse(deleteTarget._id);
      toast.success('Course deleted');
      setDeleteTarget(null);
      loadCourses();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete course'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Moderation"
        subtitle="Review, publish, archive, or remove courses across the platform."
        badge={
          !loading && (
            <Badge color="brand" className="tabular-nums">
              {courses.length} course{courses.length === 1 ? '' : 's'}
            </Badge>
          )
        }
        actions={
          <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  statusFilter === tab.value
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
        <TableSkeleton rows={5} columns={5} />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses in this status"
          description="Switch the status filter above to view courses in other states."
          action={
            statusFilter !== 'all' && (
              <Button variant="secondary" onClick={() => setStatusFilter('all')}>
                Show All Courses
              </Button>
            )
          }
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Course</TableHeaderCell>
                <TableHeaderCell>Instructor</TableHeaderCell>
                <TableHeaderCell>Metrics</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell align="right">Actions</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {courses.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={c.thumbnail?.url || getCategoryCoverImage(c.category)}
                        alt={c.title}
                        loading="lazy"
                        className="h-11 w-16 shrink-0 rounded-lg object-cover ring-1 ring-slate-200/80 shadow-xs"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate max-w-xs">
                          {c.title}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <Badge color="brand">{c.category}</Badge>
                          <Badge color="slate">{c.level}</Badge>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {c.instructorId?.name}
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 tabular-nums">
                    {c.lessonCount} lessons · {c.enrollmentCount} students
                  </TableCell>
                  <TableCell>
                    <select
                      value={c.status}
                      onChange={(e) => handleStatusChange(c._id, e.target.value)}
                      className="rounded-lg border border-slate-200/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:border-slate-300 focus:border-brand-500 focus:outline-none"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </TableCell>
                  <TableCell align="right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link to={`/courses/${c._id}`}>
                        <Button size="sm" variant="secondary">
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteTarget(c)}
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        aria-label={`Delete ${c.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Course"
        message={`Delete "${deleteTarget?.title}" and all its lessons, quizzes, and enrollments?`}
        confirmLabel="Delete Course"
      />
    </div>
  );
}
