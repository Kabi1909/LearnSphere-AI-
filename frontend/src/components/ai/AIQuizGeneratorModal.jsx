import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import * as aiApi from '../../api/ai.api';
import { extractErrorMessage } from '../../api/axios';
import { useToast } from '../../hooks/useToast';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/Input';
import { Modal } from '../common/Modal';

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
        <div className="rounded-lg bg-brand-50 border border-brand-100 p-3 text-xs text-brand-800 flex items-start gap-2">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-brand-600" />
          <span>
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </Select>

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

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            <Sparkles className="w-4 h-4" />
            Generate Questions
          </Button>
        </div>
      </form>
    </Modal>
  );
}
