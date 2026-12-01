import {
  ArrowLeft,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  FileDown,
  Layers,
  Lock,
  PlayCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
import { Reveal } from '../../components/common/Reveal';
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
  const [openModules, setOpenModules] = useState({});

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

  const syllabusList = detail?.syllabus || [];
  const currentCourse = detail?.course;

  const groupedModules = useMemo(() => {
    const groups = [];
    const indexByTitle = new Map();
    for (const item of syllabusList) {
      const modTitle = item.moduleTitle || 'General Curriculum';
      if (!indexByTitle.has(modTitle)) {
        indexByTitle.set(modTitle, groups.length);
        groups.push({ title: modTitle, lessons: [], totalDuration: 0 });
      }
      const group = groups[indexByTitle.get(modTitle)];
      group.lessons.push(item);
      group.totalDuration += Number(item.durationMinutes) || 0;
    }
    return groups;
  }, [syllabusList]);

  const learningOutcomes = useMemo(() => {
    const outcomes = [];
    const tags = currentCourse?.tags || [];
    for (const tag of tags.slice(0, 4)) {
      outcomes.push(`Build hands-on proficiency in ${tag}`);
    }
    for (const mod of groupedModules.slice(0, 4)) {
      const cleanName = mod.title.replace(/^Module\s*\d+\s*:\s*/i, '').trim();
      if (cleanName && outcomes.length < 6) {
        outcomes.push(`Master core concepts in ${cleanName}`);
      }
    }
    if (outcomes.length < 4 && currentCourse) {
      outcomes.push(
        `Apply ${currentCourse.level || 'practical'} ${currentCourse.category || 'engineering'} workflows end to end`
      );
      outcomes.push(
        'Reinforce retention with lesson-grounded Gemini AI Tutor guidance and auto-graded quizzes'
      );
    }
    return outcomes.slice(0, 6);
  }, [currentCourse, groupedModules]);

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

  const toggleModule = (title) => {
    setOpenModules((prev) => ({
      ...prev,
      [title]: prev[title] === false,
    }));
  };

  const allModulesExpanded = groupedModules.every(
    (m) => openModules[m.title] !== false
  );

  const handleToggleAllModules = () => {
    const nextState = {};
    const targetOpen = !allModulesExpanded;
    for (const mod of groupedModules) {
      nextState[mod.title] = targetOpen;
    }
    setOpenModules(nextState);
  };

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

      {/* High-Contrast Dark Slate / Indigo Course Hero Banner */}
      <Reveal className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-brand-950 to-indigo-950 text-white shadow-modal">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-60 w-60 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3.5">
                <span className="inline-flex items-center rounded-full bg-brand-500/25 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-inset ring-brand-300/30">
                  {course.category}
                </span>
                <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold capitalize text-slate-100 ring-1 ring-inset ring-white/20">
                  {course.level}
                </span>
                {course.status !== 'published' && (
                  <Badge color="amber" dot>
                    {course.status}
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[2rem] font-extrabold tracking-tight text-white leading-tight">
                {course.title}
              </h1>
              <p className="mt-3 text-sm text-slate-200/90 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>

              {course.tags?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {course.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200 ring-1 ring-inset ring-white/15 backdrop-blur-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-5 text-xs text-slate-300">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-white ring-1 ring-white/25">
                    {getInitials(course.instructorId?.name)}
                  </span>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                      Instructor
                    </span>
                    <span className="font-semibold text-white">
                      {course.instructorId?.name}
                    </span>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Users className="w-4 h-4 text-brand-300" />
                  {course.enrollmentCount} enrolled
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4 text-sky-300" />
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
            className="lg:col-span-4 min-h-[220px] lg:h-auto lg:border-l lg:border-white/10"
            iconSize="w-14 h-14"
          />
        </div>
      </Reveal>

      {/* Main Content + Sticky White "What's Included" Enrollment Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: What You'll Learn + Collapsible Curriculum */}
        <div className="lg:col-span-8 space-y-6">
          {/* What You'll Learn 2-Column Checkmark Card */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 ring-1 ring-inset ring-emerald-200/70">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  What You&apos;ll Learn
                </h2>
                <p className="text-xs text-slate-500">
                  Key skills and modules covered across this track
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {learningOutcomes.map((outcome) => (
                <div
                  key={outcome}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-3 text-xs sm:text-[13px] text-slate-700 leading-snug"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{outcome}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Collapsible Module Curriculum */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Course Curriculum
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {groupedModules.length} module
                  {groupedModules.length === 1 ? '' : 's'} · {syllabus.length} lesson
                  {syllabus.length === 1 ? '' : 's'} ·{' '}
                  {formatDuration(course.estimatedDurationMinutes)} total
                </p>
              </div>

              {groupedModules.length > 1 && (
                <button
                  type="button"
                  onClick={handleToggleAllModules}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                >
                  {allModulesExpanded ? 'Collapse All' : 'Expand All'}
                </button>
              )}
            </div>

            {syllabus.length === 0 ? (
              <EmptyState
                compact
                icon={BookOpen}
                title="Curriculum coming soon"
                description="No lessons have been published for this course yet."
              />
            ) : (
              <div className="space-y-3">
                {groupedModules.map((mod, idx) => {
                  const isOpen = openModules[mod.title] !== false;
                  return (
                    <Reveal
                      key={mod.title}
                      delay={Math.min(idx, 8) * 65}
                      className="rounded-xl border border-slate-200/80 overflow-hidden bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.title)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-slate-50/85 hover:bg-slate-100/75 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                          )}
                          <Layers className="w-4 h-4 text-brand-600 shrink-0" />
                          <span className="text-sm font-bold text-slate-900 truncate">
                            {mod.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 text-xs text-slate-500 tabular-nums">
                          <Badge color="slate">
                            {mod.lessons.length} lesson
                            {mod.lessons.length === 1 ? '' : 's'}
                          </Badge>
                          {mod.totalDuration > 0 && (
                            <span className="hidden sm:inline font-medium">
                              {formatDuration(mod.totalDuration)}
                            </span>
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-slate-100 border-t border-slate-100">
                          {mod.lessons.map((item) => (
                            <div
                              key={item._id}
                              className="flex items-center justify-between gap-3 px-4 py-3 bg-white hover:bg-slate-50/80 transition-colors"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-700 tabular-nums">
                                  {item.order}
                                </span>
                                <p className="text-sm font-medium text-slate-900 truncate">
                                  {item.title}
                                </p>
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
                    </Reveal>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Sticky White "What's Included" Enrollment Summary Card */}
        <Card
          reveal={false}
          className="lg:col-span-4 lg:sticky lg:top-24 space-y-5 border-t-4 border-t-brand-600 shadow-card"
        >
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
