import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  ClipboardList,
  Copy,
  Download,
  FileText,
  Maximize2,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as aiApi from '../../api/ai.api';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import * as enrollmentApi from '../../api/enrollment.api';
import * as lessonApi from '../../api/lesson.api';
import * as quizApi from '../../api/quiz.api';
import { AITutorDrawer } from '../../components/ai/AITutorDrawer';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { MarkdownText } from '../../components/common/MarkdownText';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { PageDetailSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';

function getEmbedUrl(url = '') {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  return null;
}

export default function CoursePlayerPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingComplete, setTogglingComplete] = useState(false);

  const [openModules, setOpenModules] = useState({});
  const [focusMode, setFocusMode] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [summarizing, setSummarizing] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, lRes, pRes, qRes] = await Promise.all([
        courseApi.getCourseDetail(courseId),
        lessonApi.getCourseLessons(courseId),
        enrollmentApi.getCourseProgress(courseId),
        quizApi.getCourseQuizzes(courseId),
      ]);
      const fetchedLessons = lRes.data.lessons || [];
      const enr = pRes.data.enrollment;

      setCourse(cRes.data.course);
      setLessons(fetchedLessons);
      setEnrollment(enr);
      setQuizzes(qRes.data.quizzes || []);

      const resumeId =
        enr?.lastAccessedLessonId?._id ||
        enr?.lastAccessedLessonId ||
        fetchedLessons[0]?._id ||
        null;
      setActiveLessonId(resumeId);

      // Expand all modules initially so curriculum is easy to scan
      const initialExpanded = {};
      fetchedLessons.forEach((l) => {
        initialExpanded[l.moduleTitle || 'General'] = true;
      });
      setOpenModules(initialExpanded);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Please enroll in this course first'));
      navigate(`/courses/${courseId}`);
    } finally {
      setLoading(false);
    }
  }, [courseId, navigate, toast]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const activeIndex = useMemo(
    () => lessons.findIndex((l) => l._id === activeLessonId),
    [lessons, activeLessonId]
  );
  const activeLesson = activeIndex >= 0 ? lessons[activeIndex] : null;

  const completedSet = useMemo(
    () => new Set((enrollment?.completedLessons || []).map((id) => String(id))),
    [enrollment]
  );

  // Group ordered lessons by moduleTitle while preserving module order
  const groupedModules = useMemo(() => {
    const groups = [];
    const map = new Map();
    lessons.forEach((lesson) => {
      const title = lesson.moduleTitle || 'General';
      if (!map.has(title)) {
        const entry = { title, lessons: [] };
        map.set(title, entry);
        groups.push(entry);
      }
      map.get(title).lessons.push(lesson);
    });
    return groups;
  }, [lessons]);

  const selectLesson = async (lesson) => {
    setActiveLessonId(lesson._id);
    setSummaryData(null);
    setCopiedSummary(false);
    setOpenModules((prev) => ({
      ...prev,
      [lesson.moduleTitle || 'General']: true,
    }));
    try {
      await lessonApi.getLessonById(lesson._id);
    } catch {
      // background tracking only
    }
  };

  const toggleModule = (title) => {
    setOpenModules((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const handleToggleComplete = async () => {
    if (!activeLesson) return;
    const isCompleted = completedSet.has(String(activeLesson._id));
    setTogglingComplete(true);
    try {
      const res = await enrollmentApi.toggleLessonComplete(
        courseId,
        activeLesson._id,
        !isCompleted
      );
      setEnrollment(res.data.enrollment);
      toast.success(
        !isCompleted ? 'Lesson marked as completed!' : 'Lesson marked incomplete'
      );
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update progress'));
    } finally {
      setTogglingComplete(false);
    }
  };

  const handleSummarize = async () => {
    if (!activeLesson) return;
    setSummarizing(true);
    try {
      const res = await aiApi.summarizeLesson(activeLesson._id);
      setSummaryData(res.data);
      setCopiedSummary(false);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not generate AI summary'));
    } finally {
      setSummarizing(false);
    }
  };

  const handleCopySummary = async () => {
    if (!summaryData?.summary) return;
    try {
      await navigator.clipboard.writeText(summaryData.summary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return <PageDetailSkeleton />;
  }

  const isCurrentCompleted = activeLesson
    ? completedSet.has(String(activeLesson._id))
    : false;
  const ytEmbed = getEmbedUrl(activeLesson?.video?.url);

  return (
    <div className="space-y-6 pb-8">
      {/* Top Course Header */}
      <PageHeader
        backTo="/student/learning"
        backLabel="Back to My Learning"
        title={course?.title || 'Course Player'}
        badge={
          course?.category && <Badge color="brand">{course.category}</Badge>
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-40 sm:w-44">
              <ProgressBar
                value={enrollment?.progressPercent || 0}
                label="Course Progress"
                size="sm"
              />
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setFocusMode((prev) => !prev)}
              aria-pressed={focusMode}
              title={focusMode ? 'Show curriculum sidebar' : 'Hide sidebar for distraction-free focus'}
            >
              {focusMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-brand-600" />
                  Exit Focus
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
                  Focus Mode
                </>
              )}
            </Button>
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:from-brand-700 hover:via-indigo-700 hover:to-violet-700 active:scale-[0.98] transition-all"
            >
              <span className="relative flex items-center justify-center">
                <Bot className="w-4 h-4" />
                <Sparkles className="w-2.5 h-2.5 text-amber-300 absolute -top-1 -right-1.5 group-hover:scale-125 transition-transform" />
              </span>
              <span>Ask AI Tutor</span>
            </button>
          </div>
        }
      />

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Collapsible Module Curriculum Sidebar */}
        {!focusMode && (
          <Card
            padding={false}
            reveal={false}
            className="lg:col-span-4 overflow-hidden lg:sticky lg:top-20 animate-fade-in"
          >
            <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Curriculum</h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {completedSet.size}/{lessons.length} done
              </span>
            </div>

            <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100">
              {groupedModules.map((mod) => {
                const isOpen = openModules[mod.title] !== false;
                const modDoneCount = mod.lessons.filter((l) =>
                  completedSet.has(String(l._id))
                ).length;
                const modPercent = Math.round(
                  (modDoneCount / Math.max(1, mod.lessons.length)) * 100
                );

                return (
                  <div key={mod.title}>
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.title)}
                      className="w-full px-4 py-3 bg-slate-50/50 hover:bg-slate-100/70 transition-colors text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className="text-xs font-bold text-slate-800 truncate">
                            {mod.title}
                          </span>
                        </div>
                        <span
                          className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                            modPercent === 100
                              ? 'text-emerald-600'
                              : 'text-slate-500'
                          }`}
                        >
                          {modDoneCount}/{mod.lessons.length}
                        </span>
                      </div>
                      {/* Mini module progress bar */}
                      <div className="mt-2 pl-6 flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              modPercent === 100
                                ? 'bg-emerald-500'
                                : 'bg-gradient-to-r from-brand-500 to-indigo-500'
                            }`}
                            style={{ width: `${modPercent}%` }}
                          />
                        </div>
                        <span
                          className={`text-[10px] font-semibold tabular-nums ${
                            modPercent === 100
                              ? 'text-emerald-600'
                              : 'text-slate-400'
                          }`}
                        >
                          {modPercent}%
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-slate-100/80">
                        {mod.lessons.map((lesson) => {
                          const done = completedSet.has(String(lesson._id));
                          const isActive = lesson._id === activeLesson?._id;
                          return (
                            <button
                              key={lesson._id}
                              onClick={() => selectLesson(lesson)}
                              className={`w-full text-left pl-9 pr-4 py-2.5 flex items-start gap-2.5 transition-all ${
                                isActive
                                  ? 'bg-brand-50/80 border-l-4 border-brand-600 pl-8'
                                  : 'hover:bg-slate-50'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                              ) : (
                                <Circle
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    isActive ? 'text-brand-500' : 'text-slate-300'
                                  }`}
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-xs leading-snug ${
                                    isActive
                                      ? 'text-brand-900 font-semibold'
                                      : 'text-slate-700 font-medium'
                                  }`}
                                >
                                  {lesson.order}. {lesson.title}
                                </p>
                                {lesson.video?.durationMinutes > 0 && (
                                  <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                                    {lesson.video.durationMinutes} min
                                  </p>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quizzes Section */}
            <div className="px-4 py-3 border-t border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-brand-600" />
                Course Quizzes
              </h3>
              <Badge color="slate" className="tabular-nums">
                {quizzes.length}
              </Badge>
            </div>
            <div className="divide-y divide-slate-100">
              {quizzes.length === 0 ? (
                <p className="px-4 py-5 text-xs text-slate-400 text-center">
                  No published quizzes yet.
                </p>
              ) : (
                quizzes.map((q) => (
                  <div key={q._id} className="px-4 py-3.5 space-y-2 hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{q.title}</p>
                      {q.bestScore !== null && (
                        <Badge color={q.hasPassed ? 'emerald' : 'amber'}>
                          Best: {q.bestScore}%
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="tabular-nums">
                        {q.questions?.length || 0} Qs ·{' '}
                        {q.maxAttempts === 0
                          ? 'Unlimited'
                          : `${q.attemptsUsed}/${q.maxAttempts} used`}
                      </span>
                      <div className="flex items-center gap-2.5">
                        {q.attemptsUsed > 0 && (
                          <Link
                            to={`/quizzes/${q._id}/result`}
                            className="font-semibold text-slate-600 hover:text-slate-900"
                          >
                            Results
                          </Link>
                        )}
                        {(q.maxAttempts === 0 || q.attemptsUsed < q.maxAttempts) && (
                          <Link
                            to={`/quizzes/${q._id}`}
                            className="font-semibold text-brand-600 hover:text-brand-700"
                          >
                            Take Quiz →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        )}

        {/* Active Lesson Content */}
        <div
          className={
            focusMode
              ? 'lg:col-span-12 max-w-4xl mx-auto w-full space-y-4 transition-all'
              : 'lg:col-span-8 space-y-4 transition-all'
          }
        >
          {focusMode && activeLesson && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-200/70 bg-brand-50/50 px-4 py-2 text-xs text-brand-800 animate-fade-in">
              <span className="font-medium tabular-nums">
                Focus Mode · Lesson {activeIndex + 1} of {lessons.length} ({completedSet.size}/{lessons.length} completed)
              </span>
              <button
                type="button"
                onClick={() => setFocusMode(false)}
                className="font-semibold text-brand-700 hover:text-brand-900 underline underline-offset-2"
              >
                Show Curriculum
              </button>
            </div>
          )}
          {!activeLesson ? (
            <Card>
              <p className="text-sm text-slate-500 py-12 text-center">
                This course does not have any lessons yet.
              </p>
            </Card>
          ) : (
            <>
              <Card key={activeLesson._id} reveal={false} className="space-y-6 animate-reveal-up">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <Badge color="brand">{activeLesson.moduleTitle}</Badge>
                      <Badge color="slate">Lesson {activeLesson.order}</Badge>
                      {isCurrentCompleted && (
                        <Badge color="emerald" dot>
                          Completed
                        </Badge>
                      )}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                      {activeLesson.title}
                    </h2>
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleSummarize}
                    loading={summarizing}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                    AI Study Notes
                  </Button>
                </div>

                {/* Styled AI Study Summary Card */}
                {summaryData && (
                  <div className="rounded-xl border border-brand-200/90 border-l-4 border-l-brand-600 bg-gradient-to-br from-brand-50/70 via-white to-indigo-50/40 p-4 sm:p-5 space-y-3 shadow-xs animate-fade-in">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-brand-100">
                      <span className="text-xs font-bold text-brand-700 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-brand-600" />
                        AI Study Summary
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-brand-700 hover:bg-brand-100/70 transition-colors"
                        >
                          {copiedSummary ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSummaryData(null)}
                          className="text-xs font-medium text-slate-500 hover:text-slate-700"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                    <MarkdownText content={summaryData.summary} />
                  </div>
                )}

                {/* Video Player */}
                {activeLesson.video?.url && (
                  <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-slate-950 shadow-sm">
                    {ytEmbed ? (
                      <iframe
                        src={ytEmbed}
                        title={activeLesson.title}
                        className="w-full aspect-video"
                        allowFullScreen
                      />
                    ) : (
                      <video
                        controls
                        src={activeLesson.video.url}
                        className="w-full max-h-[440px]"
                      />
                    )}
                  </div>
                )}

                {/* Lesson Markdown Body */}
                {activeLesson.content && (
                  <div className="max-w-none">
                    <MarkdownText content={activeLesson.content} />
                  </div>
                )}

                {/* Downloadable Materials */}
                {activeLesson.materials?.length > 0 && (
                  <div className="pt-5 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-brand-600" />
                      Downloadable Materials
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeLesson.materials.map((mat) => (
                        <a
                          key={mat._id}
                          href={mat.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50/50 px-3.5 py-2.5 text-xs font-medium text-slate-700 hover:border-brand-300 hover:bg-brand-50/60 hover:text-brand-800 transition-colors"
                        >
                          <span className="truncate">{mat.title}</span>
                          <Download className="w-4 h-4 text-brand-600 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              {/* Sticky Bottom Lesson Action Bar */}
              <div className="sticky bottom-4 z-10 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 shadow-dropdown flex flex-wrap items-center justify-between gap-3">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={activeIndex <= 0}
                  onClick={() => selectLesson(lessons[activeIndex - 1])}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </Button>

                <Button
                  size="sm"
                  variant={isCurrentCompleted ? 'success' : 'primary'}
                  onClick={handleToggleComplete}
                  loading={togglingComplete}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCurrentCompleted ? 'Completed' : 'Mark Complete'}
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  disabled={activeIndex >= lessons.length - 1}
                  onClick={() => selectLesson(lessons[activeIndex + 1])}
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      <AITutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        courseId={courseId}
        lessonId={activeLesson?._id}
        lessonTitle={activeLesson?.title}
      />
    </div>
  );
}
