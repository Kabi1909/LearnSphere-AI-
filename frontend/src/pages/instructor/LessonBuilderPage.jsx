import {
  ArrowDown,
  ArrowUp,
  Edit,
  FileText,
  Paperclip,
  Plus,
  Trash2,
  Upload,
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
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';
import { useToast } from '../../hooks/useToast';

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
            Lessons: {course?.title}
          </h1>
          <p className="text-sm text-slate-500">
            Manage ordered lessons, video lectures, markdown notes, and downloadable PDFs.
          </p>
        </div>

        <div className="flex gap-2">
          <Link to={`/instructor/courses/${courseId}/quizzes`}>
            <Button variant="secondary">Manage Quizzes</Button>
          </Link>
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" />
            Add Lesson
          </Button>
        </div>
      </div>

      {lessons.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No lessons added yet"
          description="Add your first lesson with rich Markdown notes, video content, and downloadable PDF attachments."
          action={<Button onClick={openCreate}>Create First Lesson</Button>}
        />
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson, idx) => (
            <Card key={lesson._id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                    {lesson.order}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-brand-600">
                        {lesson.moduleTitle}
                      </span>
                      <Badge color="slate">{lesson.contentType}</Badge>
                      {lesson.isPreview && <Badge color="emerald">Free Preview</Badge>}
                      {lesson.video?.durationMinutes > 0 && (
                        <span className="text-xs text-slate-400">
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
          ))}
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

          <Textarea
            label="Lesson Body (Markdown Supported — also powers AI Tutor & Quiz Generator)"
            rows={7}
            placeholder="### Key Concepts&#10;Write clear explanations, examples, and code snippets..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />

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
