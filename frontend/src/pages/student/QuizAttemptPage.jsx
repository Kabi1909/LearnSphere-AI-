import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Keyboard } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as quizApi from '../../api/quiz.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { PageDetailSkeleton } from '../../components/common/Skeleton';
import { useNotifications } from '../../hooks/useNotifications';
import { useToast } from '../../hooks/useToast';
import { formatTimerSeconds } from '../../utils/formatters';

export default function QuizAttemptPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { refreshNotifications } = useNotifications();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const startedAtRef = useRef(new Date().toISOString());
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    quizApi
      .getQuizById(quizId)
      .then((res) => {
        const q = res.data.quiz;
        setQuiz(q);
        startedAtRef.current = new Date().toISOString();
        if (q.timeLimitMinutes > 0) {
          setSecondsLeft(q.timeLimitMinutes * 60);
        }
      })
      .catch((err) => {
        toast.error(extractErrorMessage(err, 'Unable to load quiz'));
        navigate(-1);
      })
      .finally(() => setLoading(false));
  }, [quizId, navigate, toast]);

  const handleSubmit = useCallback(async () => {
    if (!quiz || submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        startedAt: startedAtRef.current,
        answers: quiz.questions.map((q) => ({
          questionId: q._id,
          selectedOptionIndex:
            answers[q._id] !== undefined ? Number(answers[q._id]) : -1,
        })),
      };
      const res = await quizApi.submitQuiz(quiz._id, payload);
      toast.success('Quiz graded!');
      refreshNotifications();
      navigate(`/quizzes/${quiz._id}/result`, {
        replace: true,
        state: { latestResult: res.data },
      });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to submit quiz'));
      setSubmitting(false);
    }
  }, [quiz, submitting, answers, toast, refreshNotifications, navigate]);

  useEffect(() => {
    if (secondsLeft === null) return undefined;
    if (secondsLeft <= 0) {
      if (!autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        handleSubmit();
      }
      return undefined;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, handleSubmit]);

  // Keyboard shortcuts: 1-6 or A-F to select option, Left/Right arrows to navigate
  useEffect(() => {
    if (!quiz || quiz.remainingAttempts === 0 || submitting) return undefined;
    const activeQuestion = quiz.questions[currentIdx];
    if (!activeQuestion) return undefined;

    const handleKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        if (currentIdx < quiz.questions.length - 1) {
          e.preventDefault();
          setCurrentIdx((i) => i + 1);
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (currentIdx > 0) {
          e.preventDefault();
          setCurrentIdx((i) => i - 1);
        }
        return;
      }

      let optIdx = -1;
      if (/^[1-6]$/.test(e.key)) {
        optIdx = Number(e.key) - 1;
      } else if (/^[a-fA-F]$/.test(e.key)) {
        optIdx = e.key.toLowerCase().charCodeAt(0) - 97;
      }

      if (optIdx >= 0 && optIdx < activeQuestion.options.length) {
        e.preventDefault();
        setAnswers((prev) => ({ ...prev, [activeQuestion._id]: optIdx }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quiz, currentIdx, submitting]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <PageDetailSkeleton />
      </div>
    );
  }

  if (!quiz) return null;

  if (quiz.remainingAttempts === 0) {
    return (
      <Card className="max-w-xl mx-auto text-center space-y-4 py-12">
        <h2 className="text-xl font-bold text-slate-900">{quiz.title}</h2>
        <p className="text-sm text-slate-600">
          You have used all {quiz.maxAttempts} allowed attempts for this quiz.
        </p>
        <div className="flex justify-center gap-2.5 pt-2">
          <Link to={`/learn/${quiz.courseId}`}>
            <Button variant="secondary">Back to Course</Button>
          </Link>
          <Link to={`/quizzes/${quiz._id}/result`}>
            <Button>View My Results</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const question = quiz.questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round(
    (answeredCount / Math.max(1, quiz.questions.length)) * 100
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        backTo={`/learn/${quiz.courseId}`}
        backLabel="Back to Course"
        title={quiz.title}
        subtitle={`${quiz.questions.length} questions · Pass ≥ ${quiz.passingScorePercent}% · ${
          quiz.remainingAttempts === null
            ? 'Unlimited attempts'
            : `${quiz.remainingAttempts} attempt(s) remaining`
        }`}
        actions={
          secondsLeft !== null && (
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm font-bold shadow-xs tabular-nums ${
                secondsLeft < 60
                  ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                  : 'border-slate-200/90 bg-white text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTimerSeconds(secondsLeft)}
            </div>
          )
        }
      />

      {/* Top Linear Progress Bar & Navigator */}
      <Card padding={false} className="p-4 space-y-3.5">
        <ProgressBar
          value={progressPercent}
          label={`Answered ${answeredCount} of ${quiz.questions.length} questions`}
          size="md"
        />

        <div className="flex flex-wrap gap-2 pt-1">
          {quiz.questions.map((q, idx) => {
            const answered = answers[q._id] !== undefined;
            const active = idx === currentIdx;
            return (
              <button
                key={q._id}
                onClick={() => setCurrentIdx(idx)}
                className={`h-8 w-8 rounded-lg text-xs font-semibold tabular-nums transition-all ${
                  active
                    ? 'bg-brand-600 text-white shadow-xs ring-2 ring-brand-500/25'
                    : answered
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white border border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Active Question Card */}
      <Card className="space-y-6">
        <div key={question._id} className="space-y-6 animate-reveal-up">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <Badge color="brand">
              Question {currentIdx + 1} of {quiz.questions.length}
            </Badge>
            <span className="text-xs font-semibold text-slate-500 tabular-nums">
              {question.points} point{question.points > 1 ? 's' : ''}
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {question.questionText}
          </h2>

          <div className="space-y-2.5">
            {question.options.map((option, optIdx) => {
              const selected = answers[question._id] === optIdx;
              const letter = String.fromCharCode(65 + optIdx);
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [question._id]: optIdx }))
                  }
                  className={`group w-full text-left rounded-xl border px-4 py-3.5 text-sm transition-all flex items-center gap-3.5 ${
                    selected
                      ? 'border-brand-500 bg-brand-50/70 text-brand-950 font-medium ring-2 ring-brand-500/20 shadow-xs'
                      : 'border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/80'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                      selected
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1 leading-relaxed">{option}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <kbd
                      className={`hidden sm:inline-flex h-5 min-w-[20px] items-center justify-center rounded border px-1 font-mono text-[10px] font-semibold transition-colors ${
                        selected
                          ? 'border-brand-300 bg-white text-brand-700'
                          : 'border-slate-200 bg-slate-50 text-slate-400 group-hover:text-slate-600'
                      }`}
                    >
                      {optIdx + 1}
                    </kbd>
                    {selected && <CheckCircle2 className="w-4 h-4 text-brand-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          <span className="hidden sm:inline text-xs font-medium text-slate-500 tabular-nums">
            {answeredCount}/{quiz.questions.length} answered
          </span>

          {currentIdx < quiz.questions.length - 1 ? (
            <Button onClick={() => setCurrentIdx((i) => i + 1)}>
              Next Question
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button variant="success" onClick={handleSubmit} loading={submitting}>
              <CheckCircle2 className="w-4 h-4" />
              Submit Quiz
            </Button>
          )}
        </div>
      </Card>

      {/* Subtle Keyboard Shortcuts Hint */}
      <div className="hidden sm:flex items-center justify-center gap-2 text-[11px] text-slate-400">
        <Keyboard className="w-3.5 h-3.5" />
        <span>
          Shortcuts: Press <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-600">1</kbd>–<kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-600">{question.options.length}</kbd> or <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-600">A</kbd>–<kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-600">{String.fromCharCode(64 + question.options.length)}</kbd> to select · <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-600">←</kbd> <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-slate-600">→</kbd> to navigate
        </span>
      </div>
    </div>
  );
}
