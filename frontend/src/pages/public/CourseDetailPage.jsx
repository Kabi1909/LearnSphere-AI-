import {
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  PlayCircle,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import * as enrollmentApi from '../../api/enrollment.api';
import * as lessonApi from '../../api/lesson.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { MarkdownText } from '../../components/common/MarkdownText';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { useToast } from '../../hooks/useToast';
import { formatDuration } from '../../utils/formatters';

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { refreshNotifications } = useNotifications();
  const toast = useToast();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [previewLesson, setPreviewLesson] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    courseApi
      .getCourseDetail(courseId)
      .then((res) => {
        if (active) setDetail(res.data);
      })
      .catch((err) => {
        toast.error(extractErrorMessage(err, 'Failed to load course'));
        navigate('/courses');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId, navigate, toast]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!detail) return null;

  const { course, syllabus, isEnrolled, enrollment } = detail;
  const isOwner =
    user && (user.role === 'admin' || course.instructorId?._id === user._id);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setEnrolling(true);
    try {
      await enrollmentApi.enrollInCourse(course._id);
      toast.success(`Enrolled in ${course.title}!`);
      refreshNotifications();
      navigate(`/learn/${course._id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Enrollment failed'));
    } finally {
      setEnrolling(false);
    }
  };

  const handlePreview = async (lessonId) => {
    try {
      const res = await lessonApi.getLessonById(lessonId);
      setPreviewLesson(res.data.lesson);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to open preview'));
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/courses" className="inline-block text-xs font-medium text-brand-600 hover:underline">
        ← Back to Course Catalog
      </Link>

      {/* Banner */}
      <Card padding={false} className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3">
          <div className="lg:col-span-2 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge color="brand">{course.category}</Badge>
                <Badge color="slate">{course.level}</Badge>
                {course.status !== 'published' && (
                  <Badge color="amber">{course.status}</Badge>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {course.title}
              </h1>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>

              {course.tags?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {course.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
                <span className="flex items-center gap-1.5 font-medium text-slate-800">
                  Instructor: {course.instructorId?.name}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4 text-slate-400" />
                  {course.enrollmentCount} students
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {course.lessonCount} lessons · {formatDuration(course.estimatedDurationMinutes)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isOwner ? (
                  <Link to={`/instructor/courses/${course._id}/lessons`}>
                    <Button>Manage Course</Button>
                  </Link>
                ) : isEnrolled ? (
                  <Link to={`/learn/${course._id}`}>
                    <Button variant="success">
                      <PlayCircle className="w-4 h-4" />
                      Continue Learning ({enrollment?.progressPercent || 0}%)
                    </Button>
                  </Link>
                ) : !isAuthenticated || user?.role === 'student' ? (
                  <Button onClick={handleEnroll} loading={enrolling}>
                    {isAuthenticated ? 'Enroll Now — Free' : 'Sign In to Enroll'}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="h-56 lg:h-auto bg-gradient-to-br from-brand-600 to-indigo-800 flex items-center justify-center">
            {course.thumbnail?.url ? (
              <img
                src={course.thumbnail.url}
                alt={course.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <BookOpen className="w-16 h-16 text-white/80" />
            )}
          </div>
        </div>
      </Card>

      {/* Curriculum Syllabus */}
      <Card>
        <h2 className="text-lg font-bold text-slate-900 mb-4">
          Course Curriculum ({syllabus.length} lessons)
        </h2>

        {syllabus.length === 0 ? (
          <p className="text-sm text-slate-500">No lessons have been added yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {syllabus.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 px-4 py-3.5 bg-white hover:bg-slate-50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                    {item.order}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-brand-600">{item.moduleTitle}</p>
                    <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline text-xs text-slate-500">
                    {item.durationMinutes > 0 ? `${item.durationMinutes} min` : item.contentType}
                  </span>
                  {item.isPreview && item.isLocked ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePreview(item._id)}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </Button>
                  ) : item.isLocked ? (
                    <Lock className="w-4 h-4 text-slate-400" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Preview Lesson Modal */}
      <Modal
        open={Boolean(previewLesson)}
        onClose={() => setPreviewLesson(null)}
        title={previewLesson ? `Preview: ${previewLesson.title}` : ''}
        maxWidth="max-w-2xl"
      >
        {previewLesson && (
          <div className="space-y-4">
            <Badge color="brand">{previewLesson.moduleTitle}</Badge>
            <MarkdownText content={previewLesson.content} />
          </div>
        )}
      </Modal>
    </div>
  );
}
