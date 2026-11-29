import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as quizApi from '../../api/quiz.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Spinner } from '../../components/common/Spinner';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatTimerSeconds } from '../../utils/formatters';

export default function QuizResultPage() {
  const { quizId } = useParams();
  const location = useLocation();
  const toast = useToast();

  const [quizInfo, setQuizInfo] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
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
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!selectedAttempt) {
    return (
      <Card className="max-w-xl mx-auto text-center py-10 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">No attempts yet</h2>
        <Link to={`/quizzes/${quizId}`}>
          <Button>Take Quiz Now</Button>
        </Link>
      </Card>
    );
  }

  const canRetake =
    quizInfo &&
    (quizInfo.maxAttempts === 0 || attempts.length < quizInfo.maxAttempts);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {quizInfo?.courseId && (
            <Link
              to={`/learn/${quizInfo.courseId}`}
              className="text-xs font-medium text-brand-600 hover:underline"
            >
              ← Back to Course Player
            </Link>
          )}
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {quizInfo?.title || 'Quiz Results'}
          </h1>
        </div>

        {canRetake && (
          <Link to={`/quizzes/${quizId}`}>
            <Button variant="secondary" size="sm">
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </Button>
          </Link>
        )}
      </div>

      {/* Score Banner */}
      <Card
        className={`border-2 ${
          selectedAttempt.passed
            ? 'border-emerald-200 bg-emerald-50/50'
            : 'border-rose-200 bg-rose-50/50'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-2xl p-3 ${
                selectedAttempt.passed
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-700'
              }`}
            >
              <Award className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  {selectedAttempt.percentage}%
                </h2>
                <Badge color={selectedAttempt.passed ? 'emerald' : 'rose'}>
                  {selectedAttempt.passed ? 'Passed' : 'Not Passed'}
                </Badge>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Score: {selectedAttempt.score}/{selectedAttempt.totalPoints} pts · Pass
                threshold: {quizInfo?.passingScorePercent || 60}% · Time:{' '}
                {formatTimerSeconds(selectedAttempt.timeTakenSeconds)}
              </p>
            </div>
          </div>

          {attempts.length > 1 && (
            <select
              value={selectedAttempt._id}
              onChange={(e) =>
                setSelectedAttempt(attempts.find((a) => a._id === e.target.value))
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
            >
              {attempts.map((a) => (
                <option key={a._id} value={a._id}>
                  Attempt #{a.attemptNumber} — {a.percentage}% ({formatDate(a.submittedAt)})
                </option>
              ))}
            </select>
          )}
        </div>
      </Card>

      {/* Answer Breakdown */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900">Question Review</h3>
        {(selectedAttempt.review || []).map((item, idx) => (
          <Card key={item.questionId || idx} className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900">
                {idx + 1}. {item.questionText}
              </p>
              <Badge color={item.isCorrect ? 'emerald' : 'rose'}>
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

                let style = 'border-slate-200 bg-white text-slate-700';
                if (isCorrectOpt) {
                  style = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-medium';
                } else if (isSelectedOpt && !isCorrectOpt) {
                  style = 'border-rose-300 bg-rose-50 text-rose-900';
                }

                return (
                  <div
                    key={optIdx}
                    className={`rounded-lg border px-3 py-2 text-xs flex items-center justify-between ${style}`}
                  >
                    <span>{opt}</span>
                    <span className="font-semibold">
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
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Explanation: </span>
                {item.explanation}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
