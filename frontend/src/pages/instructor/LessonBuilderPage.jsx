import {
  ArrowDown,
  ArrowUp,
  Edit,
  Eye,
  FileDown,
  FileText,
  Layers,
  Paperclip,
  PenLine,
  Plus,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import * as lessonApi from '../../api/lesson.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Input, Select, Textarea } from '../../components/common/Input';
import { MarkdownText } from '../../components/common/MarkdownText';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { PageDetailSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';

const CONTENT_TYPE_META = {
  video: {
    label: 'Video',
    color: 'sky',
    icon: Video,
    orderBg: 'bg-sky-50 text-sky-700 ring-sky-200/70',
  },
  article: {
    label: 'Article',
    color: 'brand',
    icon: FileText,
    orderBg: 'bg-brand-50 text-brand-700 ring-brand-200/70',
  },
  pdf: {
    label: 'PDF',
    color: 'rose',
    icon: FileDown,
    orderBg: 'bg-rose-50 text-rose-700 ring-rose-200/70',
  },
  mixed: {
    label: 'Mixed',
    color: 'purple',
    icon: Layers,
    orderBg: 'bg-purple-50 text-purple-700 ring-purple-200/70',
  },
};

const INITIAL_LESSON = {
  moduleTitle: 'Module 1',
  title: '',
  contentType: 'article',
  content: '',
  videoUrl: '',
  durationMinutes: 15,
  isPreview: false,
};

export default function LessonBuilderPage() {
  const { courseId } = useParams();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [form, setForm] = useState(INITIAL_LESSON);
  const [editorTab, setEditorTab] = useState('write');
  const [videoFile, setVideoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [uploadingMatId, setUploadingMatId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [courseRes, lessonsRes] = await Promise.all([
        courseApi.getCourseDetail(courseId),
        lessonApi.getCourseLessons(courseId),
      ]);
      setCourse(courseRes.data.course);
      setLessons(lessonsRes.data.lessons || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load lessons'));
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingLesson(null);
    setForm(INITIAL_LESSON);
    setEditorTab('write');
    setVideoFile(null);
    setModalOpen(true);
  };

  const openEdit = (lesson) => {
    setEditingLesson(lesson);
    setForm({
      moduleTitle: lesson.moduleTitle || 'General',
      title: lesson.title || '',
      contentType: lesson.contentType || 'article',
      content: lesson.content || '',
      videoUrl: lesson.video?.url || '',
      durationMinutes: lesson.video?.durationMinutes || 0,
      isPreview: Boolean(lesson.isPreview),
    });
    setEditorTab('write');
    setVideoFile(null);
    setModalOpen(true);
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('moduleTitle', form.moduleTitle);
      fd.append('title', form.title);
      fd.append('contentType', form.contentType);
      fd.append('content', form.content);
      fd.append('videoUrl', form.videoUrl);
      fd.append('durationMinutes', String(form.durationMinutes || 0));
      fd.append('isPreview', String(form.isPreview));
      if (videoFile) {
        fd.append('video', videoFile);
      }

      if (editingLesson) {
        await lessonApi.updateLesson(editingLesson._id, fd);
        toast.success('Lesson updated');
      } else {
        await lessonApi.createLesson(courseId, fd);
        toast.success('Lesson created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save lesson'));
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index, direction) => {
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= lessons.length) return;
    const reordered = [...lessons];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(swapIndex, 0, moved);
    setLessons(reordered);

    try {
      const res = await lessonApi.reorderLessons(
        courseId,
        reordered.map((l) => l._id)
      );
      setLessons(res.data.lessons || reordered);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not reorder lessons'));
      loadData();
    }
  };

  const handleMaterialUpload = async (lessonId, file) => {
    if (!file) return;
    setUploadingMatId(lessonId);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      await lessonApi.addMaterial(lessonId, fd);
      toast.success('Material uploaded');
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to upload material'));
    } finally {
      setUploadingMatId(null);
    }
  };

  const handleDeleteMaterial = async (lessonId, materialId) => {
    try {
      await lessonApi.removeMaterial(lessonId, materialId);
      toast.success('Material removed');
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not remove material'));
    }
  };

  const handleDeleteLesson = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await lessonApi.deleteLesson(deleteTarget._id);
      toast.success('Lesson deleted');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete lesson'));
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
        title={`Lessons: ${course?.title || ''}`}
        subtitle="Manage ordered lessons, video lectures, markdown notes, and downloadable PDFs."
        badge={
          <Badge color="brand" className="tabular-nums">
            {lessons.length} lesson{lessons.length === 1 ? '' : 's'}
          </Badge>
        }
        actions={
          <>
            <Link to={`/instructor/courses/${courseId}/quizzes`}>
              <Button variant="secondary">Manage Quizzes</Button>
            </Link>
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" />
              Add Lesson
            </Button>
          </>
        }
      />

      {lessons.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No lessons added yet"
          description="Add your first lesson with rich Markdown notes, video content, and downloadable PDF attachments."
          action={<Button onClick={openCreate}>Create First Lesson</Button>}
        />
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson, idx) => {
            const typeMeta =
              CONTENT_TYPE_META[lesson.contentType] || CONTENT_TYPE_META.article;
            const TypeIcon = typeMeta.icon;
            return (
              <Card
                key={lesson._id}
                revealDelay={Math.min(idx, 8) * 65}
                className="space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ring-1 ring-inset tabular-nums ${typeMeta.orderBg}`}
                    >
                      {lesson.order}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-brand-600">
                          {lesson.moduleTitle}
                        </span>
                        <Badge color={typeMeta.color}>
                          <TypeIcon className="w-3 h-3" />
                          {typeMeta.label}
                        </Badge>
                        {lesson.isPreview && <Badge color="emerald">Free Preview</Badge>}
                        {lesson.video?.durationMinutes > 0 && (
                          <span className="text-xs text-slate-400 tabular-nums">
                            {lesson.video.durationMinutes} min
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                        {lesson.title}
                      </h3>
                    </div>
                  </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={idx === lessons.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => openEdit(lesson)}>
                    <Edit className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(lesson)}
                    className="text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Materials Bar */}
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                    <Paperclip className="w-3.5 h-3.5" />
                    Materials:
                  </span>
                  {lesson.materials?.length === 0 ? (
                    <span className="text-xs text-slate-400">None attached</span>
                  ) : (
                    lesson.materials.map((mat) => (
                      <span
                        key={mat._id}
                        className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                      >
                        <a
                          href={mat.url}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline font-medium"
                        >
                          {mat.title}
                        </a>
                        <button
                          onClick={() => handleDeleteMaterial(lesson._id, mat._id)}
                          className="text-slate-400 hover:text-rose-600"
                          title="Remove attachment"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingMatId === lesson._id ? 'Uploading...' : 'Attach PDF/Doc'}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,image/*"
                    className="hidden"
                    disabled={uploadingMatId === lesson._id}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      handleMaterialUpload(lesson._id, file);
                    }}
                  />
                </label>
              </div>
            </Card>
            );
          })}
        </div>
      )}

      {/* Create/Edit Lesson Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLesson ? 'Edit Lesson' : 'Add Lesson'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveLesson} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Module / Section"
              required
              placeholder="Module 1: Fundamentals"
              value={form.moduleTitle}
              onChange={(e) => setForm({ ...form, moduleTitle: e.target.value })}
            />
            <Select
              label="Content Type"
              value={form.contentType}
              onChange={(e) => setForm({ ...form, contentType: e.target.value })}
            >
              <option value="article">Article / Markdown</option>
              <option value="video">Video Lecture</option>
              <option value="pdf">PDF / Document</option>
              <option value="mixed">Mixed Media</option>
            </Select>
          </div>

          <Input
            label="Lesson Title"
            required
            placeholder="e.g., JWT Authentication & Refresh Flows"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-sm font-medium text-slate-700">
                Lesson Body (Markdown Supported — powers AI Tutor &amp; Quiz Generator)
              </label>
              <div className="inline-flex rounded-lg border border-slate-200/90 bg-slate-100/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setEditorTab('write')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                    editorTab === 'write'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" />
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab('preview')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                    editorTab === 'preview'
                      ? 'bg-white text-brand-700 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </button>
              </div>
            </div>

            {editorTab === 'write' ? (
              <Textarea
                rows={7}
                placeholder="### Key Concepts&#10;Write clear explanations, examples, and code snippets..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            ) : (
              <div className="min-h-[172px] max-h-[280px] overflow-y-auto rounded-xl border border-slate-200/90 bg-slate-50/60 p-4">
                {form.content.trim() ? (
                  <MarkdownText content={form.content} />
                ) : (
                  <p className="text-xs text-slate-400 italic py-10 text-center">
                    Nothing to preview yet. Switch to Write to add Markdown headings, lists, or code blocks.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Video URL (YouTube or direct MP4)"
              placeholder="https://www.youtube.com/watch?v=..."
              value={form.videoUrl}
              onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            />
            <Input
              label="Duration (minutes)"
              type="number"
              min={0}
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Or Upload Video File (MP4/WebM, max 50MB)
            </label>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              className="text-xs text-slate-600"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPreview}
              onChange={(e) => setForm({ ...form, isPreview: e.target.checked })}
              className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Allow non-enrolled visitors to preview this lesson
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingLesson ? 'Save Lesson' : 'Create Lesson'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteLesson}
        loading={deleting}
        title="Delete Lesson"
        message={`Delete "${deleteTarget?.title}"? Student progress percentages will automatically adjust.`}
        confirmLabel="Delete Lesson"
      />
    </div>
  );
}
