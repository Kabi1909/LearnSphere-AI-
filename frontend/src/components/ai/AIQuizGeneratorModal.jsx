import { Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import * as aiApi from '../../api/ai.api';
import { extractErrorMessage } from '../../api/axios';
import { useToast } from '../../hooks/useToast';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/Input';
import { Modal } from '../common/Modal';

const DIFFICULTY_PILLS = [
  {
    value: 'easy',
    label: 'Easy',
    active: 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  {
    value: 'medium',
    label: 'Medium',
    active: 'border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-500/20',
    dot: 'bg-amber-500',
  },
  {
    value: 'hard',
    label: 'Hard',
    active: 'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20',
    dot: 'bg-rose-500',
  },
];

export function AIQuizGeneratorModal({
  open,
  onClose,
  courseId,
  lessons = [],
  onGenerated,
}) {
  const toast = useToast();
  const [lessonId, setLessonId] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [questionType, setQuestionType] = useState('mixed');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await aiApi.generateQuiz({
        courseId,
        lessonId: lessonId || null,
        topic,
        difficulty,
        questionCount: Number(questionCount),
        questionType,
        title: title.trim() || undefined,
        saveAsDraft: false,
      });

      toast.success(
        res.data.isDemoMode
          ? 'Generated draft quiz (Demo Mode). Review questions below!'
          : 'Generated quiz with Google Gemini! Review before publishing.'
      );
      onGenerated(res.data.draft);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to generate AI quiz'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="AI Quiz Generator (Google Gemini)"
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="rounded-xl bg-gradient-to-r from-brand-50 via-indigo-50 to-violet-50 border border-indigo-200/70 p-3.5 text-xs text-indigo-900 flex items-start gap-2.5">
          <div className="rounded-lg bg-gradient-to-br from-brand-600 to-violet-600 p-1.5 text-white shrink-0 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="leading-relaxed">
            Generate structured MCQ and True/False questions grounded in a specific lesson or custom topic, then review and edit them before publishing.
          </span>
        </div>

        <Input
          label="Custom Title (optional)"
          placeholder="e.g., Module 1 Knowledge Check"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <Select
          label="Source Lesson (optional)"
          value={lessonId}
          onChange={(e) => setLessonId(e.target.value)}
        >
          <option value="">Entire Course Context</option>
          {lessons.map((l) => (
            <option key={l._id} value={l._id}>
              Lesson {l.order}: {l.title}
            </option>
          ))}
        </Select>

        <Textarea
          label="Additional Focus / Topic Prompt (optional)"
          rows={3}
          placeholder="Specify concepts to emphasize, e.g., JWT refresh token rotation and RBAC authorization..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700">
            Difficulty Level
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_PILLS.map((pill) => {
              const selected = difficulty === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => setDifficulty(pill.value)}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                    selected
                      ? pill.active
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${pill.dot}`} />
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Question Types"
            value={questionType}
            onChange={(e) => setQuestionType(e.target.value)}
          >
            <option value="mixed">Mixed (MCQ + T/F)</option>
            <option value="mcq">Multiple Choice Only</option>
            <option value="true_false">True / False Only</option>
          </Select>

          <Input
            label="Question Count"
            type="number"
            min={3}
            max={15}
            value={questionCount}
            onChange={(e) => setQuestionCount(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <button
            type="submit"
            disabled={loading}
            className="group inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:from-brand-700 hover:via-indigo-700 hover:to-violet-700 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] transition-all"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-200 group-hover:rotate-12 transition-transform" />
            )}
            {loading ? 'Generating with Gemini...' : 'Generate Questions'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
