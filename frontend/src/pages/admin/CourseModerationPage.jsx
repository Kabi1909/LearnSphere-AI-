import {
  Archive,
  BookOpen,
  CheckCircle2,
  Eye,
  LayoutGrid,
  List,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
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
import { ConfirmDialog } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { CardGridSkeleton, TableSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { getInitials } from '../../utils/formatters';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
];

const STATUS_BADGE_MAP = {
  published: { color: 'emerald', label: 'Published' },
  draft: { color: 'amber', label: 'Draft' },
  archived: { color: 'slate', label: 'Archived' },
};

export default function CourseModerationPage() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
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

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) => {
      const haystack = [
        c.title,
        c.category,
        c.level,
        c.instructorId?.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [courses, search]);

  const handleStatusChange = async (courseId, newStatus) => {
    setUpdatingId(courseId);
    try {
      const res = await courseApi.updateCourseStatus(courseId, newStatus);
      setCourses((prev) =>
        prev.map((c) => (c._id === courseId ? res.data.course : c))
      );
      toast.success(res.message);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to change course status'));
    } finally {
      setUpdatingId(null);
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
              {filteredCourses.length} course{filteredCourses.length === 1 ? '' : 's'}
            </Badge>
          )
        }
      />

      {/* Search, Status Tabs & View Mode Bar */}
      <Card padding={false} className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, categories, or instructors..."
              className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-8 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50/70 p-1">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    statusFilter === tab.value
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50/70 p-1"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                aria-pressed={viewMode === 'table'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === 'table'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Visual card grid view"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        viewMode === 'grid' ? (
          <CardGridSkeleton count={6} />
        ) : (
          <TableSkeleton rows={5} columns={5} />
        )
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={search.trim() ? 'No matching courses found' : 'No courses in this status'}
          description={
            search.trim()
              ? 'Try clearing your search query or switching the status filter above.'
              : 'Switch the status filter above to view courses in other states.'
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {search.trim() && (
                <Button variant="secondary" onClick={() => setSearch('')}>
                  Clear Search
                </Button>
              )}
              {statusFilter !== 'all' && (
                <Button variant="secondary" onClick={() => setStatusFilter('all')}>
                  Show All Courses
                </Button>
              )}
            </div>
          }
        />
      ) : viewMode === 'table' ? (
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
              {filteredCourses.map((c) => {
                const statusMeta = STATUS_BADGE_MAP[c.status] || {
                  color: 'slate',
                  label: c.status,
                };
                const isUpdating = updatingId === c._id;

                return (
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
                            {c.level && <Badge color="slate">{c.level}</Badge>}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {c.instructorId?.name || 'Instructor'}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 tabular-nums">
                      {c.lessonCount} lessons · {c.enrollmentCount} students
                    </TableCell>
                    <TableCell>
                      <Badge color={statusMeta.color} dot>
                        {statusMeta.label}
                      </Badge>
                    </TableCell>
                    <TableCell align="right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {c.status === 'published' ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={isUpdating}
                            onClick={() => handleStatusChange(c._id, 'archived')}
                          >
                            <Archive className="w-3.5 h-3.5 text-amber-600" />
                            Archive
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            loading={isUpdating}
                            onClick={() => handleStatusChange(c._id, 'published')}
                            className="!bg-emerald-600 hover:!bg-emerald-700 !text-white !border-emerald-600 shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Publish
                          </Button>
                        )}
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
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredCourses.map((c, idx) => {
            const statusMeta = STATUS_BADGE_MAP[c.status] || {
              color: 'slate',
              label: c.status,
            };
            const isUpdating = updatingId === c._id;

            return (
              <Card
                key={c._id}
                hover
                padding={false}
                revealDelay={Math.min(idx, 8) * 75}
                className="group overflow-hidden flex flex-col"
              >
                <div className="relative h-40 overflow-hidden bg-slate-900">
                  <img
                    src={c.thumbnail?.url || getCategoryCoverImage(c.category)}
                    alt={c.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                    <Badge
                      color={statusMeta.color}
                      dot
                      className="shadow-sm bg-white/95 backdrop-blur-md"
                    >
                      {statusMeta.label}
                    </Badge>
                    {c.level && (
                      <span className="rounded-full bg-white/90 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-800 ring-1 ring-white/70 shadow-sm">
                        {c.level}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <Badge color="brand">{c.category}</Badge>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.75rem]">
                      {c.title}
                    </h3>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                        {getInitials(c.instructorId?.name)}
                      </span>
                      <span className="text-xs font-medium text-slate-700 truncate">
                        {c.instructorId?.name || 'Instructor'}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                        {c.lessonCount} lessons
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {c.enrollmentCount} students
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    {c.status === 'published' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={isUpdating}
                        onClick={() => handleStatusChange(c._id, 'archived')}
                      >
                        <Archive className="w-3.5 h-3.5 text-amber-600" />
                        Archive
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        loading={isUpdating}
                        onClick={() => handleStatusChange(c._id, 'published')}
                        className="!bg-emerald-600 hover:!bg-emerald-700 !text-white !border-emerald-600 shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Publish
                      </Button>
                    )}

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
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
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
