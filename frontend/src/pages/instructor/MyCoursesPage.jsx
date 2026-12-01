import {
  BookOpen,
  ClipboardList,
  Clock,
  Edit,
  FileText,
  Megaphone,
  PlusCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import * as notificationApi from '../../api/notification.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CourseCover } from '../../components/common/CourseCover';
import { EmptyState } from '../../components/common/EmptyState';
import { Input, Textarea } from '../../components/common/Input';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { formatDuration } from '../../utils/formatters';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
];

export default function MyCoursesPage() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [announceCourse, setAnnounceCourse] = useState(null);
  const [announceForm, setAnnounceForm] = useState({ title: '', message: '' });
  const [announcing, setAnnouncing] = useState(false);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await courseApi.listMyCourses();
      setCourses(res.data.courses || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load courses'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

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
      toast.error(extractErrorMessage(err, 'Could not update status'));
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

  const handleAnnounce = async (e) => {
    e.preventDefault();
    if (!announceCourse) return;
    setAnnouncing(true);
    try {
      const res = await notificationApi.announce({
        courseId: announceCourse._id,
        ...announceForm,
      });
      toast.success(res.message);
      setAnnounceCourse(null);
      setAnnounceForm({ title: '', message: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to send announcement'));
    } finally {
      setAnnouncing(false);
    }
  };

  const visibleCourses = courses.filter((c) =>
    statusFilter === 'all' ? true : c.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Courses"
        subtitle="Create courses, organize lessons, generate AI quizzes, and engage enrolled learners."
        badge={
          !loading && (
            <Badge color="brand" className="tabular-nums">
              {courses.length} course{courses.length === 1 ? '' : 's'}
            </Badge>
          )
        }
        actions={
          <Link to="/instructor/courses/new">
            <Button>
              <PlusCircle className="w-4 h-4" />
              New Course
            </Button>
          </Link>
        }
      />

      {/* Segmented Status Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-slate-200/70">
        <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs mb-3">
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
        {!loading && (
          <p className="text-xs font-medium text-slate-500 mb-3 tabular-nums">
            Showing {visibleCourses.length} of {courses.length} courses
          </p>
        )}
      </div>

      {loading ? (
        <CardGridSkeleton count={3} cols="md:grid-cols-1" />
      ) : visibleCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={
            courses.length === 0
              ? 'No courses created yet'
              : `No ${statusFilter} courses`
          }
          description={
            courses.length === 0
              ? 'Start building your first course with lessons, PDF materials, and AI-generated quizzes.'
              : 'Switch the status filter or create a new course.'
          }
          action={
            courses.length === 0 ? (
              <Link to="/instructor/courses/new">
                <Button>Create First Course</Button>
              </Link>
            ) : (
              <Button variant="secondary" onClick={() => setStatusFilter('all')}>
                Show All Courses
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {visibleCourses.map((course, idx) => (
            <Card
              key={course._id}
              padding={false}
              hover
              revealDelay={Math.min(idx, 8) * 75}
              className="group overflow-hidden flex flex-col md:flex-row"
            >
              <CourseCover
                thumbnailUrl={course.thumbnail?.url}
                title={course.title}
                category={course.category}
                className="w-full md:w-56 min-h-[150px] shrink-0"
                iconSize="w-10 h-10"
              />

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        color={
                          course.status === 'published'
                            ? 'emerald'
                            : course.status === 'archived'
                              ? 'slate'
                              : 'amber'
                        }
                        dot
                      >
                        {course.status}
                      </Badge>
                      <Badge color="brand">{course.category}</Badge>
                      <Badge color="slate">{course.level}</Badge>
                    </div>

                    <select
                      value={course.status}
                      onChange={(e) => handleStatusChange(course._id, e.target.value)}
                      className="rounded-lg border border-slate-200/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:border-slate-300 focus:border-brand-500 focus:outline-none"
                    >
                      <option value="draft">Status: Draft</option>
                      <option value="published">Status: Published</option>
                      <option value="archived">Status: Archived</option>
                    </select>
                  </div>

                  <h3 className="mt-2.5 text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 tabular-nums">
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      {course.lessonCount} lessons
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {formatDuration(course.estimatedDurationMinutes)}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Users className="w-3.5 h-3.5 text-brand-500" />
                      {course.enrollmentCount} enrolled
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link to={`/instructor/courses/${course._id}/edit`}>
                      <Button size="sm" variant="secondary">
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                    </Link>
                    <Link to={`/instructor/courses/${course._id}/lessons`}>
                      <Button size="sm" variant="secondary">
                        <FileText className="w-3.5 h-3.5" />
                        Lessons
                      </Button>
                    </Link>
                    <Link to={`/instructor/courses/${course._id}/quizzes`}>
                      <Button size="sm" variant="secondary">
                        <ClipboardList className="w-3.5 h-3.5" />
                        Quizzes
                      </Button>
                    </Link>
                    <Link to={`/instructor/courses/${course._id}/students`}>
                      <Button size="sm" variant="secondary">
                        <Users className="w-3.5 h-3.5" />
                        Students
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setAnnounceCourse(course)}
                      title="Send course announcement"
                      aria-label="Send course announcement"
                    >
                      <Megaphone className="w-4 h-4 text-brand-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTarget(course)}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      title="Delete course"
                      aria-label="Delete course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Course"
        message={`Delete "${deleteTarget?.title}" and all its lessons, quizzes, and enrollment history?`}
        confirmLabel="Delete Course"
      />

      <Modal
        open={Boolean(announceCourse)}
        onClose={() => setAnnounceCourse(null)}
        title={`Announce to ${announceCourse?.title || ''}`}
        description="Send an in-app notification to every student enrolled in this course."
      >
        <form onSubmit={handleAnnounce} className="space-y-4">
          <Input
            label="Announcement Title"
            required
            placeholder="e.g., New Practice Quiz Published"
            value={announceForm.title}
            onChange={(e) =>
              setAnnounceForm({ ...announceForm, title: e.target.value })
            }
          />
          <Textarea
            label="Message"
            required
            rows={4}
            placeholder="Write a message to all enrolled students..."
            value={announceForm.message}
            onChange={(e) =>
              setAnnounceForm({ ...announceForm, message: e.target.value })
            }
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAnnounceCourse(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={announcing}>
              Send Announcement
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
