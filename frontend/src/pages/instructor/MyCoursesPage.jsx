import {
  BookOpen,
  ClipboardList,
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
import { EmptyState } from '../../components/common/EmptyState';
import { Input, Textarea } from '../../components/common/Input';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { useToast } from '../../hooks/useToast';
import { formatDuration } from '../../utils/formatters';

export default function MyCoursesPage() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Courses</h1>
          <p className="text-sm text-slate-500">
            Create courses, organize lessons, generate AI quizzes, and engage students.
          </p>
        </div>
        <Link to="/instructor/courses/new">
          <Button>
            <PlusCircle className="w-4 h-4" />
            New Course
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses created yet"
          description="Start building your first course with lessons, PDF materials, and AI-generated quizzes."
          action={
            <Link to="/instructor/courses/new">
              <Button>Create First Course</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {courses.map((course) => (
            <Card key={course._id} className="flex flex-col md:flex-row gap-5">
              <div className="w-full md:w-48 h-32 rounded-lg bg-gradient-to-br from-brand-600 to-indigo-800 shrink-0 overflow-hidden flex items-center justify-center">
                {course.thumbnail?.url ? (
                  <img
                    src={course.thumbnail.url}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <BookOpen className="w-10 h-10 text-white/80" />
                )}
              </div>

              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        color={
                          course.status === 'published'
                            ? 'emerald'
                            : course.status === 'archived'
                              ? 'slate'
                              : 'amber'
                        }
                      >
                        {course.status}
                      </Badge>
                      <Badge color="brand">{course.category}</Badge>
                      <Badge color="slate">{course.level}</Badge>
                    </div>

                    <select
                      value={course.status}
                      onChange={(e) => handleStatusChange(course._id, e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium bg-white"
                    >
                      <option value="draft">Status: Draft</option>
                      <option value="published">Status: Published</option>
                      <option value="archived">Status: Archived</option>
                    </select>
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-slate-900">{course.title}</h3>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                    {course.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    {course.lessonCount} lessons · {formatDuration(course.estimatedDurationMinutes)} ·{' '}
                    <span className="font-medium text-slate-700">
                      {course.enrollmentCount} enrolled
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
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
                    >
                      <Megaphone className="w-4 h-4 text-brand-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTarget(course)}
                      className="text-rose-600 hover:bg-rose-50"
                      title="Delete course"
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
          <div className="flex justify-end gap-2">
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
