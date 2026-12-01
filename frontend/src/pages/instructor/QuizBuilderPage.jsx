import {
  CheckCircle2,
  ClipboardList,
  Edit,
  Eye,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import * as lessonApi from '../../api/lesson.api';
import * as quizApi from '../../api/quiz.api';
import { AIQuizGeneratorModal } from '../../components/ai/AIQuizGeneratorModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Input, Select, Textarea } from '../../components/common/Input';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { PageDetailSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime } from '../../utils/formatters';

const DIFFICULTY_META = {
  easy: { label: 'Easy', color: 'emerald' },
  medium: { label: 'Medium', color: 'amber' },
  hard: { label: 'Hard', color: 'rose' },
};

const blankQuestion = () => ({
  questionText: '',
  questionType: 'mcq',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  explanation: '',
  points: 1,
});

const blankQuizForm = () => ({
  title: '',
  description: '',
  lessonId: '',
  difficulty: 'medium',
  timeLimitMinutes: 15,
  passingScorePercent: 60,
  maxAttempts: 3,
  isPublished: false,
  generatedByAI: false,
  questions: [blankQuestion()],
});

export default function QuizBuilderPage() {
  const { courseId } = useParams();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [form, setForm] = useState(blankQuizForm());
  const [saving, setSaving] = useState(false);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [attemptsModal, setAttemptsModal] = useState({ open: false, quiz: null, attempts: [] });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, lRes, qRes] = await Promise.all([
        courseApi.getCourseDetail(courseId),
        lessonApi.getCourseLessons(courseId),
        quizApi.getCourseQuizzes(courseId),
      ]);
      setCourse(cRes.data.course);
      setLessons(lRes.data.lessons || []);
      setQuizzes(qRes.data.quizzes || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load quizzes'));
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingQuizId(null);
    setForm(blankQuizForm());
    setEditorOpen(true);
  };

  const openEdit = (quiz) => {
    setEditingQuizId(quiz._id);
    setForm({
      title: quiz.title,
      description: quiz.description || '',
      lessonId: quiz.lessonId?._id || quiz.lessonId || '',
      difficulty: quiz.difficulty || 'medium',
      timeLimitMinutes: quiz.timeLimitMinutes ?? 15,
      passingScorePercent: quiz.passingScorePercent ?? 60,
      maxAttempts: quiz.maxAttempts ?? 3,
      isPublished: Boolean(quiz.isPublished),
      generatedByAI: Boolean(quiz.generatedByAI),
      questions: (quiz.questions || []).map((q) => ({
        questionText: q.questionText,
        questionType: q.questionType,
        options: [...q.options],
        correctOptionIndex: q.correctOptionIndex,
        explanation: q.explanation || '',
        points: q.points || 1,
      })),
    });
    setEditorOpen(true);
  };

  const handleAIGenerated = (draft) => {
    setEditingQuizId(null);
    setForm({
      title: draft.title || 'AI Generated Quiz',
      description: draft.description || '',
      lessonId: draft.lessonId || '',
      difficulty: draft.difficulty || 'medium',
      timeLimitMinutes: 15,
      passingScorePercent: 60,
      maxAttempts: 3,
      isPublished: false,
      generatedByAI: true,
      questions: draft.questions || [blankQuestion()],
    });
    setEditorOpen(true);
  };

  const updateQuestion = (idx, patch) => {
    setForm((prev) => {
      const next = [...prev.questions];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, questions: next };
    });
  };

  const handleTypeChange = (idx, newType) => {
    if (newType === 'true_false') {
      updateQuestion(idx, {
        questionType: 'true_false',
        options: ['True', 'False'],
        correctOptionIndex: 0,
      });
    } else {
      updateQuestion(idx, {
        questionType: 'mcq',
        options: ['', '', '', ''],
        correctOptionIndex: 0,
      });
    }
  };

  const handleOptionChange = (qIdx, optIdx, value) => {
    setForm((prev) => {
      const next = [...prev.questions];
      const opts = [...next[qIdx].options];
      opts[optIdx] = value;
      next[qIdx] = { ...next[qIdx], options: opts };
      return { ...prev, questions: next };
    });
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        lessonId: form.lessonId || null,
        timeLimitMinutes: Number(form.timeLimitMinutes) || 0,
        passingScorePercent: Number(form.passingScorePercent) || 60,
        maxAttempts: Number(form.maxAttempts) || 0,
        questions: form.questions.map((q) => ({
          ...q,
          points: Number(q.points) || 1,
          correctOptionIndex: Number(q.correctOptionIndex) || 0,
          options: q.options.map((o) => o.trim()).filter(Boolean),
        })),
      };

      if (editingQuizId) {
        await quizApi.updateQuiz(editingQuizId, payload);
        toast.success('Quiz updated!');
      } else {
        await quizApi.createQuiz(courseId, payload);
        toast.success('Quiz saved!');
      }
      setEditorOpen(false);
      loadData();
    } catch (err) {
      const firstErr = err?.response?.data?.errors?.[0]?.message;
      toast.error(firstErr || extractErrorMessage(err, 'Failed to save quiz'));
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (quiz) => {
    try {
      await quizApi.updateQuiz(quiz._id, { isPublished: !quiz.isPublished });
      toast.success(quiz.isPublished ? 'Quiz unpublished' : 'Quiz published to students!');
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not change status'));
    }
  };

  const openAttempts = async (quiz) => {
    try {
      const res = await quizApi.getAllQuizAttempts(quiz._id);
      setAttemptsModal({
        open: true,
        quiz: res.data.quiz,
        attempts: res.data.attempts || [],
      });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load attempts'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await quizApi.deleteQuiz(deleteTarget._id);
      toast.success('Quiz deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete quiz'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <PageDetailSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        backTo="/instructor/courses"
        backLabel="Back to My Courses"
        title={`Quizzes: ${course?.title || ''}`}
        subtitle="Author assessments manually or generate structured drafts with Google Gemini AI."
        badge={
          <Badge color="brand" className="tabular-nums">
            {quizzes.length} quiz{quizzes.length === 1 ? '' : 'zes'}
          </Badge>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="group inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:from-brand-700 hover:via-indigo-700 hover:to-violet-700 active:scale-[0.98] transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-200 group-hover:rotate-12 transition-transform" />
              Generate with AI
            </button>
            <Button variant="secondary" onClick={openCreate}>
              <Plus className="w-4 h-4" />
              Create Quiz
            </Button>
          </>
        }
      />

      {quizzes.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No quizzes yet"
          description="Create a manual quiz or let LearnSphere AI generate draft questions from your lesson content."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setAiModalOpen(true)}
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:from-brand-700 hover:via-indigo-700 hover:to-violet-700 active:scale-[0.98] transition-all"
              >
                <Sparkles className="w-4 h-4 text-amber-200 group-hover:rotate-12 transition-transform" />
                Generate with AI
              </button>
              <Button variant="secondary" onClick={openCreate}>
                <Plus className="w-4 h-4" />
                Create Quiz
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {quizzes.map((q, idx) => {
            const diffMeta =
              DIFFICULTY_META[q.difficulty] || DIFFICULTY_META.medium;
            return (
              <Card
                key={q._id}
                revealDelay={Math.min(idx, 8) * 75}
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <Badge color={q.isPublished ? 'emerald' : 'amber'}>
                      {q.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                    <Badge color={diffMeta.color} dot>
                      {diffMeta.label}
                    </Badge>
                    {q.generatedByAI && (
                      <Badge color="purple">
                        <Sparkles className="w-3 h-3" />
                        AI Generated
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{q.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {q.questions?.length || 0} questions · {q.totalPoints} pts · Pass ≥{' '}
                    {q.passingScorePercent}% ·{' '}
                    {q.timeLimitMinutes > 0 ? `${q.timeLimitMinutes} min` : 'Untimed'}
                  </p>
                </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => togglePublish(q)}>
                  {q.isPublished ? 'Unpublish' : 'Publish'}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openAttempts(q)}>
                  <Eye className="w-3.5 h-3.5" />
                  Results
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openEdit(q)}>
                  <Edit className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDeleteTarget(q)}
                  className="text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
            );
          })}
        </div>
      )}

      {/* Quiz Editor Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingQuizId ? 'Edit Quiz' : 'Create / Review Quiz'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSaveQuiz} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Quiz Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Select
              label="Link to Lesson (optional)"
              value={form.lessonId}
              onChange={(e) => setForm({ ...form, lessonId: e.target.value })}
            >
              <option value="">General Course Quiz</option>
              {lessons.map((l) => (
                <option key={l._id} value={l._id}>
                  Lesson {l.order}: {l.title}
                </option>
              ))}
            </Select>
          </div>

          <Textarea
            label="Instructions / Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Select
              label="Difficulty"
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
            <Input
              label="Time Limit (min)"
              type="number"
              min={0}
              value={form.timeLimitMinutes}
              onChange={(e) => setForm({ ...form, timeLimitMinutes: e.target.value })}
            />
            <Input
              label="Pass Score (%)"
              type="number"
              min={0}
              max={100}
              value={form.passingScorePercent}
              onChange={(e) => setForm({ ...form, passingScorePercent: e.target.value })}
            />
            <Input
              label="Max Attempts (0=∞)"
              type="number"
              min={0}
              value={form.maxAttempts}
              onChange={(e) => setForm({ ...form, maxAttempts: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                Questions ({form.questions.length})
              </h4>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    questions: [...prev.questions, blankQuestion()],
                  }))
                }
              >
                <Plus className="w-3.5 h-3.5" />
                Add Question
              </Button>
            </div>

            {form.questions.map((q, qIdx) => {
              const editorDiff =
                DIFFICULTY_META[form.difficulty] || DIFFICULTY_META.medium;
              return (
                <div
                  key={qIdx}
                  className="rounded-xl border border-slate-200/90 bg-white p-4 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 items-center rounded-md bg-brand-50 px-2 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70 tabular-nums">
                        Q{qIdx + 1}
                      </span>
                      <Badge color={editorDiff.color} dot>
                        {editorDiff.label}
                      </Badge>
                      <Badge color="slate">
                        {q.questionType === 'true_false' ? 'True / False' : 'MCQ'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={q.questionType}
                        onChange={(e) => handleTypeChange(qIdx, e.target.value)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white hover:border-slate-300 focus:border-brand-500 focus:outline-none"
                      >
                        <option value="mcq">Multiple Choice</option>
                        <option value="true_false">True / False</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={q.points}
                        onChange={(e) => updateQuestion(qIdx, { points: e.target.value })}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 bg-white tabular-nums focus:border-brand-500 focus:outline-none"
                        title="Points"
                      />
                      {form.questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              questions: prev.questions.filter((_, i) => i !== qIdx),
                            }))
                          }
                          className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <Input
                    required
                    placeholder="Enter the question..."
                    value={q.questionText}
                    onChange={(e) => updateQuestion(qIdx, { questionText: e.target.value })}
                  />

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-slate-600">
                      Options (select the correct answer):
                    </p>
                    {q.options.map((opt, optIdx) => {
                      const isCorrectOpt = Number(q.correctOptionIndex) === optIdx;
                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 transition-colors ${
                            isCorrectOpt
                              ? 'border-emerald-300 bg-emerald-50/60'
                              : 'border-slate-200/80 bg-slate-50/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={isCorrectOpt}
                            onChange={() =>
                              updateQuestion(qIdx, { correctOptionIndex: optIdx })
                            }
                            className="text-emerald-600 focus:ring-emerald-500"
                          />
                          <input
                            required
                            disabled={q.questionType === 'true_false'}
                            value={opt}
                            placeholder={`Option ${optIdx + 1}`}
                            onChange={(e) =>
                              handleOptionChange(qIdx, optIdx, e.target.value)
                            }
                            className="flex-1 rounded-md border border-slate-200/80 bg-white px-2.5 py-1 text-xs text-slate-800 disabled:bg-slate-100 focus:border-brand-500 focus:outline-none"
                          />
                          {isCorrectOpt && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 pr-1">
                              Correct
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <Input
                    placeholder="Answer explanation shown to students after submission (optional)"
                    value={q.explanation}
                    onChange={(e) => updateQuestion(qIdx, { explanation: e.target.value })}
                  />
                </div>
              );
            })}
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="rounded border-slate-300 text-brand-600"
            />
            Publish immediately so enrolled students can take this quiz
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Quiz
            </Button>
          </div>
        </form>
      </Modal>

      <AIQuizGeneratorModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        courseId={courseId}
        lessons={lessons}
        onGenerated={handleAIGenerated}
      />

      <Modal
        open={attemptsModal.open}
        onClose={() => setAttemptsModal({ open: false, quiz: null, attempts: [] })}
        title={`Submissions: ${attemptsModal.quiz?.title || ''}`}
        maxWidth="max-w-2xl"
      >
        {attemptsModal.attempts.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No student attempts submitted yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {attemptsModal.attempts.map((a) => (
              <div key={a._id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-slate-900">
                    {a.studentId?.name} ({a.studentId?.email})
                  </p>
                  <p className="text-xs text-slate-500">
                    Attempt #{a.attemptNumber} · {formatRelativeTime(a.submittedAt)}
                  </p>
                </div>
                <Badge color={a.passed ? 'emerald' : 'rose'}>
                  <CheckCircle2 className="w-3 h-3" />
                  {a.percentage}% ({a.score}/{a.totalPoints})
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Quiz"
        message={`Delete "${deleteTarget?.title}" and all student attempt records?`}
        confirmLabel="Delete Quiz"
      />
    </div>
  );
}
