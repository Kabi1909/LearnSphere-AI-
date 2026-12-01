import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as quizApi from '../../api/quiz.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { PageDetailSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatTimerSeconds } from '../../utils/formatters';

function CircularScoreRing({ percentage = 0, passed = false }) {
  const clamped = Math.min(100, Math.max(0, Number(percentage) || 0));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="animate-reveal-scale relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104">
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="8"
        />
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke={passed ? '#10b981' : '#f43f5e'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
          {clamped}%
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider ${
            passed ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {passed ? 'Passed' : 'Retry'}
        </span>
      </div>
    </div>
  );
}

export default function QuizResultPage() {
  const { quizId } = useParams();
  const location = useLocation();
  const toast = useToast();

  const [quizInfo, setQuizInfo] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const passedState = location.state?.latestResult;

    quizApi
      .getMyQuizAttempts(quizId)
      .then((res) => {
        const list = res.data.attempts || [];
        setQuizInfo(res.data.quiz);
        setAttempts(list);
        if (passedState?.attempt) {
          const matched = list.find((a) => a._id === passedState.attempt._id);
          setSelectedAttempt(
            matched || { ...passedState.attempt, review: passedState.review }
          );
        } else {
          setSelectedAttempt(list[0] || null);
        }
      })
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load results')))
      .finally(() => setLoading(false));
  }, [quizId, location.state, toast]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto">
        <PageDetailSkeleton />
      </div>
    );
  }

  if (!selectedAttempt) {
    return (
      <Card className="max-w-xl mx-auto text-center py-12 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">No attempts recorded yet</h2>
        <Link to={`/quizzes/${quizId}`}>
          <Button>Take Quiz Now</Button>
        </Link>
      </Card>
    );
  }

  const canRetake =
    quizInfo &&
    (quizInfo.maxAttempts === 0 || attempts.length < quizInfo.maxAttempts);

  const reviewItems = (selectedAttempt.review || []).map((item, idx) => ({
    ...item,
    originalIndex: idx + 1,
  }));
  const correctCount = reviewItems.filter((r) => r.isCorrect).length;
  const incorrectCount = reviewItems.length - correctCount;

  const filteredReview = reviewItems.filter((item) => {
    if (reviewFilter === 'incorrect') return !item.isCorrect;
    if (reviewFilter === 'correct') return item.isCorrect;
    return true;
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        backTo={quizInfo?.courseId ? `/learn/${quizInfo.courseId}` : undefined}
        backLabel="Back to Course Player"
        title={quizInfo?.title || 'Quiz Results'}
        subtitle="Detailed server-graded score summary and answer explanations."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {attempts.length > 1 && (
              <select
                value={selectedAttempt._id}
                onChange={(e) => {
                  setSelectedAttempt(attempts.find((a) => a._id === e.target.value));
                  setReviewFilter('all');
                }}
                className="rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-xs focus:border-brand-500 focus:outline-none"
              >
                {attempts.map((a) => (
                  <option key={a._id} value={a._id}>
                    Attempt #{a.attemptNumber} — {a.percentage}% ({formatDate(a.submittedAt)})
                  </option>
                ))}
              </select>
            )}
            {canRetake && (
              <Link to={`/quizzes/${quizId}`}>
                <Button size="sm">
                  <RotateCcw className="w-4 h-4" />
                  Retake Quiz
                </Button>
              </Link>
            )}
          </div>
        }
      />

      {/* Circular Score Ring & Pass/Fail Breakdown Card */}
      <Card
        className={`border-t-4 ${
          selectedAttempt.passed
            ? 'border-t-emerald-500 bg-gradient-to-br from-emerald-50/40 via-white to-white'
            : 'border-t-rose-500 bg-gradient-to-br from-rose-50/40 via-white to-white'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <CircularScoreRing
            percentage={selectedAttempt.percentage}
            passed={selectedAttempt.passed}
          />

          <div className="flex-1 w-full space-y-4 text-center sm:text-left">
            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  {selectedAttempt.passed
                    ? 'Great job! You passed this assessment.'
                    : 'Not quite there yet — review the feedback below.'}
                </h2>
                <Badge color={selectedAttempt.passed ? 'emerald' : 'rose'} dot>
                  {selectedAttempt.passed ? 'Passed' : 'Not Passed'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Attempt #{selectedAttempt.attemptNumber} · Submitted{' '}
                {formatDate(selectedAttempt.submittedAt)}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                  <Trophy className="w-3.5 h-3.5 text-brand-500" />
                  Points
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                  {selectedAttempt.score}/{selectedAttempt.totalPoints}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Correct
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                  {correctCount}/{reviewItems.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                  <Target className="w-3.5 h-3.5 text-sky-500" />
                  Pass Mark
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                  {quizInfo?.passingScorePercent || 60}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  Duration
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                  {formatTimerSeconds(selectedAttempt.timeTakenSeconds)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Answer Breakdown with Filter Review Pill Bar */}
      <div className="space-y-4 pt-4 border-t border-slate-200/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Question-by-Question Review
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter by correctness to focus directly on missed questions
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs self-start">
            {[
              { id: 'all', label: `All (${reviewItems.length})` },
              { id: 'incorrect', label: `Incorrect (${incorrectCount})` },
              { id: 'correct', label: `Correct (${correctCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all tabular-nums ${
                  reviewFilter === tab.id
                    ? tab.id === 'incorrect'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : tab.id === 'correct'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredReview.length === 0 ? (
          <EmptyState
            compact
            icon={reviewFilter === 'incorrect' ? Sparkles : CheckCircle2}
            title={
              reviewFilter === 'incorrect'
                ? 'Perfect! Zero incorrect answers'
                : 'No questions match this filter'
            }
            description={
              reviewFilter === 'incorrect'
                ? 'You answered every single question on this quiz correctly.'
                : 'Switch back to All Questions to review the full breakdown.'
            }
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setReviewFilter('all')}
              >
                Show All Questions
              </Button>
            }
          />
        ) : (
          filteredReview.map((item, idx) => (
            <Card
              key={item.questionId || item.originalIndex}
              revealDelay={Math.min(idx, 8) * 65}
              className={`space-y-3.5 border-l-4 ${
                item.isCorrect ? 'border-l-emerald-500' : 'border-l-rose-500'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-bold text-slate-900 leading-snug">
                  {item.originalIndex}. {item.questionText}
                </p>
                <Badge
                  color={item.isCorrect ? 'emerald' : 'rose'}
                  className="shrink-0 tabular-nums"
                >
                  {item.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />+{item.pointsAwarded} pts
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />0/{item.points} pts
                    </>
                  )}
                </Badge>
              </div>

              <div className="space-y-1.5">
                {item.options.map((opt, optIdx) => {
                  const isCorrectOpt = optIdx === item.correctOptionIndex;
                  const isSelectedOpt = optIdx === item.selectedOptionIndex;

                  let style = 'border-slate-200/90 bg-white text-slate-700';
                  if (isCorrectOpt) {
                    style =
                      'border-emerald-300 bg-emerald-50/80 text-emerald-950 font-medium';
                  } else if (isSelectedOpt && !isCorrectOpt) {
                    style = 'border-rose-300 bg-rose-50/80 text-rose-950';
                  }

                  return (
                    <div
                      key={optIdx}
                      className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 ${style}`}
                    >
                      <span>{opt}</span>
                      <span className="font-semibold shrink-0">
                        {isCorrectOpt
                          ? 'Correct Answer'
                          : isSelectedOpt
                            ? 'Your Answer'
                            : ''}
                      </span>
                    </div>
                  );
                })}
              </div>

              {item.explanation && (
                <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
                  <span className="font-bold text-slate-900">Explanation: </span>
                  {item.explanation}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
