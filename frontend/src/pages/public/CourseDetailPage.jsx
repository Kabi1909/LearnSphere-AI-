import {
  ArrowLeft,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FileDown,
  Lock,
  PlayCircle,
  Sparkles,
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
import { CourseCover } from '../../components/common/CourseCover';
import { EmptyState } from '../../components/common/EmptyState';
import { MarkdownText } from '../../components/common/MarkdownText';
import { Modal } from '../../components/common/Modal';
import { ProgressBar } from '../../components/common/ProgressBar';
import { PageDetailSkeleton } from '../../components/common/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { useToast } from '../../hooks/useToast';
import { formatDuration, getInitials } from '../../utils/formatters';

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
    return <PageDetailSkeleton />;
  }

  if (!detail) return null;

  const { course, syllabus, isEnrolled, enrollment } = detail;
  const isOwner =
    user && (user.role === 'admin' || course.instructorId?._id === user._id);

  const totalMaterials = syllabus.reduce(
    (sum, item) => sum + (Number(item.materialCount) || 0),
    0
  );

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

  const renderPrimaryCTA = (fullWidth = false) => {
    const widthClass = fullWidth ? 'w-full' : '';
    if (isOwner) {
      return (
        <Link to={`/instructor/courses/${course._id}/lessons`} className={fullWidth ? 'block' : ''}>
          <Button size="lg" className={widthClass}>
            Manage Course
          </Button>
        </Link>
      );
    }
    if (isEnrolled) {
      return (
        <Link to={`/learn/${course._id}`} className={fullWidth ? 'block' : ''}>
          <Button size="lg" variant="success" className={widthClass}>
            <PlayCircle className="w-4 h-4" />
            Continue Learning
          </Button>
        </Link>
      );
    }
    if (!isAuthenticated || user?.role === 'student') {
      return (
        <Button
          size="lg"
          className={widthClass}
          onClick={handleEnroll}
          loading={enrolling}
        >
          {isAuthenticated ? 'Enroll Now — Free' : 'Sign In to Enroll'}
        </Button>
      );
    }
    return null;
  };

  const includedItems = [
    {
      icon: BookOpen,
      label: `${course.lessonCount} structured lesson${course.lessonCount === 1 ? '' : 's'}`,
    },
    {
      icon: Clock,
      label: `${formatDuration(course.estimatedDurationMinutes)} of guided learning`,
    },
    {
      icon: Bot,
      label: 'Lesson-grounded Gemini AI Tutor & Study Notes',
    },
    {
      icon: ClipboardCheck,
      label: 'Auto-graded quizzes with instant explanations',
    },
    {
      icon: FileDown,
      label:
        totalMaterials > 0
          ? `${totalMaterials} downloadable course resource${totalMaterials === 1 ? '' : 's'}`
          : 'Downloadable lesson materials & references',
    },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-brand-600 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Course Catalog
      </Link>

      {/* Course Hero Card */}
      <Card padding={false} className="overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge color="brand">{course.category}</Badge>
                <Badge
                  color={
                    course.level === 'advanced'
                      ? 'purple'
                      : course.level === 'intermediate'
                        ? 'sky'
                        : 'emerald'
                  }
                >
                  {course.level}
                </Badge>
                {course.status !== 'published' && (
                  <Badge color="amber" dot>
                    {course.status}
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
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
                      className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                    {getInitials(course.instructorId?.name)}
                  </span>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                      Instructor
                    </span>
                    <span className="font-semibold text-slate-800">
                      {course.instructorId?.name}
                    </span>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Users className="w-4 h-4 text-slate-400" />
                  {course.enrollmentCount} enrolled
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {course.lessonCount} lessons ·{' '}
                  {formatDuration(course.estimatedDurationMinutes)}
                </span>
              </div>

              <div className="lg:hidden">{renderPrimaryCTA(false)}</div>
            </div>
          </div>

          <CourseCover
            thumbnailUrl={course.thumbnail?.url}
            title={course.title}
            category={course.category}
            level={course.level}
            durationText={formatDuration(course.estimatedDurationMinutes)}
            className="lg:col-span-4 min-h-[220px] lg:h-auto"
            iconSize="w-14 h-14"
          />
        </div>
      </Card>

      {/* Curriculum + Sticky "What's Included" Enrollment Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Course Curriculum */}
        <Card className="lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Course Curriculum</h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {syllabus.length} lesson{syllabus.length === 1 ? '' : 's'} ·{' '}
                {formatDuration(course.estimatedDurationMinutes)} total
              </p>
            </div>
          </div>

          {syllabus.length === 0 ? (
            <EmptyState
              compact
              icon={BookOpen}
              title="Curriculum coming soon"
              description="No lessons have been published for this course yet."
            />
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
              {syllabus.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 bg-white hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700 tabular-nums">
                      {item.order}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-brand-600">
                        {item.moduleTitle}
                      </p>
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {item.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline text-xs text-slate-500 tabular-nums">
                      {item.durationMinutes > 0
                        ? `${item.durationMinutes} min`
                        : item.contentType}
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
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Right: Sticky "What's Included" Enrollment Summary Card */}
        <Card className="lg:col-span-4 lg:sticky lg:top-24 space-y-5 border-t-4 border-t-brand-600">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Course Access
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {isEnrolled ? 'Enrolled' : 'Free'}
              </p>
            </div>
            <Badge color={isEnrolled ? 'emerald' : 'brand'} dot>
              {isEnrolled ? 'Unlocked' : 'Full Access'}
            </Badge>
          </div>

          {isEnrolled && enrollment && (
            <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3.5">
              <ProgressBar
                value={enrollment.progressPercent || 0}
                label="Your Progress"
                size="sm"
              />
            </div>
          )}

          {renderPrimaryCTA(true)}

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              What&apos;s Included
            </h3>
            <ul className="space-y-2.5">
              {includedItems.map((row) => {
                const Icon = row.icon;
                return (
                  <li
                    key={row.label}
                    className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed"
                  >
                    <Icon className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                    <span>{row.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {course.instructorId?.bio && (
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-800 mb-1">
                About {course.instructorId.name}
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                {course.instructorId.bio}
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Preview Lesson Modal */}
      <Modal
        open={Boolean(previewLesson)}
        onClose={() => setPreviewLesson(null)}
        title={previewLesson ? previewLesson.title : ''}
        description={previewLesson ? `Free Preview · ${previewLesson.moduleTitle}` : ''}
        maxWidth="max-w-2xl"
      >
        {previewLesson && (
          <div className="space-y-4">
            <MarkdownText content={previewLesson.content} />
          </div>
        )}
      </Modal>
    </div>
  );
}
