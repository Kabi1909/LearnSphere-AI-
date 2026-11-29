import { Clock } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as quizApi from '../../api/quiz.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Spinner } from '../../components/common/Spinner';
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

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!quiz) return null;

  if (quiz.remainingAttempts === 0) {
    return (
      <Card className="max-w-xl mx-auto text-center space-y-4 py-10">
        <h2 className="text-xl font-bold text-slate-900">{quiz.title}</h2>
        <p className="text-sm text-slate-600">
          You have used all {quiz.maxAttempts} allowed attempts for this quiz.
        </p>
        <div className="flex justify-center gap-2">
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={`/learn/${quiz.courseId}`}
            className="text-xs font-medium text-brand-600 hover:underline"
          >
            ← Back to Course
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">{quiz.title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {quiz.questions.length} questions · Pass ≥ {quiz.passingScorePercent}% ·{' '}
            {quiz.remainingAttempts === null
              ? 'Unlimited attempts'
              : `${quiz.remainingAttempts} attempt(s) left`}
          </p>
        </div>

        {secondsLeft !== null && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm font-bold ${
              secondsLeft < 60
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTimerSeconds(secondsLeft)}
          </div>
        )}
      </div>

      {/* Question Navigator */}
      <div className="flex flex-wrap gap-2">
        {quiz.questions.map((q, idx) => {
          const answered = answers[q._id] !== undefined;
          const active = idx === currentIdx;
          return (
            <button
              key={q._id}
              onClick={() => setCurrentIdx(idx)}
              className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-brand-600 text-white'
                  : answered
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <Card className="space-y-5">
        <div className="flex items-center justify-between">
          <Badge color="brand">
            Question {currentIdx + 1} of {quiz.questions.length}
          </Badge>
          <span className="text-xs font-medium text-slate-500">
            {question.points} point{question.points > 1 ? 's' : ''}
          </span>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">{question.questionText}</h2>

        <div className="space-y-2.5">
          {question.options.map((option, optIdx) => {
            const selected = answers[question._id] === optIdx;
            return (
              <button
                key={optIdx}
                type="button"
                onClick={() =>
                  setAnswers((prev) => ({ ...prev, [question._id]: optIdx }))
                }
                className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-all flex items-center gap-3 ${
                  selected
                    ? 'border-brand-600 bg-brand-50 text-brand-900 font-medium ring-1 ring-brand-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                    selected
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-slate-300'
                  }`}
                >
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Button
            variant="secondary"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
          >
            Previous
          </Button>

          <span className="text-xs text-slate-500">
            {answeredCount}/{quiz.questions.length} answered
          </span>

          {currentIdx < quiz.questions.length - 1 ? (
            <Button onClick={() => setCurrentIdx((i) => i + 1)}>Next Question</Button>
          ) : (
            <Button variant="success" onClick={handleSubmit} loading={submitting}>
              Submit Quiz
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
