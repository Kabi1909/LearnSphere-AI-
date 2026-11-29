import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Circle,
  ClipboardList,
  Download,
  FileText,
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
import { ProgressBar } from '../../components/common/ProgressBar';
import { Spinner } from '../../components/common/Spinner';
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

  const [tutorOpen, setTutorOpen] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [summarizing, setSummarizing] = useState(false);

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

  const selectLesson = async (lesson) => {
    setActiveLessonId(lesson._id);
    setSummaryData(null);
    try {
      await lessonApi.getLessonById(lesson._id);
    } catch {
      // background tracking only
    }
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
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not generate AI summary'));
    } finally {
      setSummarizing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  const isCurrentCompleted = activeLesson
    ? completedSet.has(String(activeLesson._id))
    : false;
  const ytEmbed = getEmbedUrl(activeLesson?.video?.url);

  return (
    <div className="space-y-5">
      {/* Top Course Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/student/learning"
            className="text-xs font-medium text-brand-600 hover:underline"
          >
            ← Back to My Learning
          </Link>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
            {course?.title}
          </h1>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-44">
            <ProgressBar value={enrollment?.progressPercent || 0} size="sm" />
          </div>
          <Button onClick={() => setTutorOpen(true)}>
            <Bot className="w-4 h-4" />
            Ask AI Tutor
          </Button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Curriculum Sidebar */}
        <Card padding={false} className="lg:col-span-4 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
            <h2 className="text-sm font-bold text-slate-900">
              Curriculum ({lessons.length} Lessons)
            </h2>
          </div>

          <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
            {lessons.map((lesson) => {
              const done = completedSet.has(String(lesson._id));
              const isActive = lesson._id === activeLesson?._id;
              return (
                <button
                  key={lesson._id}
                  onClick={() => selectLesson(lesson)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                    isActive
                      ? 'bg-brand-50 border-l-4 border-brand-600'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-brand-600 truncate">
                      {lesson.moduleTitle}
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        isActive ? 'text-brand-900 font-semibold' : 'text-slate-800'
                      }`}
                    >
                      {lesson.order}. {lesson.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quizzes Section */}
          <div className="px-4 py-3 border-t border-b border-slate-100 bg-slate-50">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-brand-600" />
              Course Quizzes ({quizzes.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {quizzes.length === 0 ? (
              <p className="px-4 py-4 text-xs text-slate-400">No published quizzes yet.</p>
            ) : (
              quizzes.map((q) => (
                <div key={q._id} className="px-4 py-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">{q.title}</p>
                    {q.bestScore !== null && (
                      <Badge color={q.hasPassed ? 'emerald' : 'amber'}>
                        Best: {q.bestScore}%
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      {q.questions?.length || 0} Qs ·{' '}
                      {q.maxAttempts === 0
                        ? 'Unlimited attempts'
                        : `${q.attemptsUsed}/${q.maxAttempts} used`}
                    </span>
                    <div className="flex gap-2">
                      {q.attemptsUsed > 0 && (
                        <Link
                          to={`/quizzes/${q._id}/result`}
                          className="font-semibold text-slate-600 hover:underline"
                        >
                          Results
                        </Link>
                      )}
                      {(q.maxAttempts === 0 || q.attemptsUsed < q.maxAttempts) && (
                        <Link
                          to={`/quizzes/${q._id}`}
                          className="font-semibold text-brand-600 hover:underline"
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

        {/* Active Lesson Content */}
        <div className="lg:col-span-8 space-y-4">
          {!activeLesson ? (
            <Card>
              <p className="text-sm text-slate-500 py-10 text-center">
                This course does not have any lessons yet.
              </p>
            </Card>
          ) : (
            <Card className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color="brand">{activeLesson.moduleTitle}</Badge>
                    <Badge color="slate">Lesson {activeLesson.order}</Badge>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {activeLesson.title}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleSummarize}
                    loading={summarizing}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                    AI Summary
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
                </div>
              </div>

              {/* AI Summary Box */}
              {summaryData && (
                <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-700 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      AI Study Notes
                    </span>
                    <button
                      onClick={() => setSummaryData(null)}
                      className="text-xs text-slate-500 hover:text-slate-700"
                    >
                      Hide
                    </button>
                  </div>
                  <MarkdownText content={summaryData.summary} />
                </div>
              )}

              {/* Video Player */}
              {activeLesson.video?.url && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-black">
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
                      className="w-full max-h-[420px]"
                    />
                  )}
                </div>
              )}

              {/* Lesson Markdown Text */}
              {activeLesson.content && (
                <div className="prose max-w-none">
                  <MarkdownText content={activeLesson.content} />
                </div>
              )}

              {/* Downloadable Materials */}
              {activeLesson.materials?.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-brand-600" />
                    Learning Materials
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeLesson.materials.map((mat) => (
                      <a
                        key={mat._id}
                        href={mat.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                      >
                        <span className="truncate">{mat.title}</span>
                        <Download className="w-4 h-4 text-brand-600 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Lesson Navigation */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={activeIndex <= 0}
                  onClick={() => selectLesson(lessons[activeIndex - 1])}
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous Lesson
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={activeIndex >= lessons.length - 1}
                  onClick={() => selectLesson(lessons[activeIndex + 1])}
                >
                  Next Lesson
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </Card>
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
