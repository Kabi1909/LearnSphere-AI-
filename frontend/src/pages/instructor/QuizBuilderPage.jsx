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
import { Spinner } from '../../components/common/Spinner';
import { useToast } from '../../hooks/useToast';
import { formatRelativeTime } from '../../utils/formatters';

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
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/instructor/courses"
            className="text-xs font-medium text-brand-600 hover:underline"
          >
            ← Back to My Courses
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Quizzes: {course?.title}
          </h1>
          <p className="text-sm text-slate-500">
            Author assessments manually or generate questions in seconds with Gemini AI.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setAiModalOpen(true)}>
            <Sparkles className="w-4 h-4 text-brand-600" />
            Generate with AI
          </Button>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" />
            Create Quiz
          </Button>
        </div>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No quizzes yet"
          description="Create a manual quiz or let LearnSphere AI generate draft questions from your lesson content."
          action={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setAiModalOpen(true)}>
                <Sparkles className="w-4 h-4 text-brand-600" />
                Generate with AI
              </Button>
              <Button onClick={openCreate}>Create Quiz</Button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {quizzes.map((q) => (
            <Card key={q._id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge color={q.isPublished ? 'emerald' : 'amber'}>
                    {q.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  <Badge color="slate">{q.difficulty}</Badge>
                  {q.generatedByAI && (
                    <Badge color="purple">
                      <Sparkles className="w-3 h-3" />
                      AI Generated
                    </Badge>
                  )}
                </div>
                <h3 className="text-base font-semibold text-slate-900">{q.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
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
          ))}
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

            {form.questions.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-700">
                    Question #{qIdx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={q.questionType}
                      onChange={(e) => handleTypeChange(qIdx, e.target.value)}
                      className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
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
                      className="w-16 rounded border border-slate-300 px-2 py-1 text-xs bg-white"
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
                        className="text-xs text-rose-600 hover:underline"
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
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={Number(q.correctOptionIndex) === optIdx}
                        onChange={() =>
                          updateQuestion(qIdx, { correctOptionIndex: optIdx })
                        }
                      />
                      <input
                        required
                        disabled={q.questionType === 'true_false'}
                        value={opt}
                        placeholder={`Option ${optIdx + 1}`}
                        onChange={(e) =>
                          handleOptionChange(qIdx, optIdx, e.target.value)
                        }
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs disabled:bg-slate-100"
                      />
                    </div>
                  ))}
                </div>

                <Input
                  placeholder="Answer explanation shown to students after submission (optional)"
                  value={q.explanation}
                  onChange={(e) => updateQuestion(qIdx, { explanation: e.target.value })}
                />
              </div>
            ))}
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
