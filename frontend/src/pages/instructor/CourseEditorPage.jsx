import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { getCategoryCoverImage } from '../../components/common/CourseCover';
import { Input, Select, Textarea } from '../../components/common/Input';
import { PageHeader } from '../../components/common/PageHeader';
import { PageDetailSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { COURSE_CATEGORIES } from '../../utils/constants';

export default function CourseEditorPage() {
  const { courseId } = useParams();
  const isEditing = Boolean(courseId);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: COURSE_CATEGORIES[0],
    level: 'beginner',
    tags: '',
    status: 'draft',
  });
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    courseApi
      .getCourseDetail(courseId)
      .then((res) => {
        const c = res.data.course;
        setForm({
          title: c.title || '',
          description: c.description || '',
          category: c.category || COURSE_CATEGORIES[0],
          level: c.level || 'beginner',
          tags: (c.tags || []).join(', '),
          status: c.status || 'draft',
        });
        setPreviewUrl(c.thumbnail?.url || '');
      })
      .catch((err) => {
        toast.error(extractErrorMessage(err, 'Failed to load course'));
        navigate('/instructor/courses');
      })
      .finally(() => setLoading(false));
  }, [courseId, isEditing, navigate, toast]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnailFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('level', form.level);
      fd.append('tags', form.tags);
      fd.append('status', form.status);
      if (thumbnailFile) {
        fd.append('thumbnail', thumbnailFile);
      }

      if (isEditing) {
        await courseApi.updateCourse(courseId, fd);
        toast.success('Course updated!');
        navigate('/instructor/courses');
      } else {
        const res = await courseApi.createCourse(fd);
        toast.success('Course created! Now add lessons.');
        navigate(`/instructor/courses/${res.data.course._id}/lessons`);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save course'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl">
        <PageDetailSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        backTo="/instructor/courses"
        backLabel="Back to My Courses"
        title={isEditing ? 'Edit Course' : 'Create New Course'}
        subtitle={
          isEditing
            ? 'Update course metadata, category, difficulty, or thumbnail.'
            : 'Configure your course details, then build ordered lessons and AI quizzes.'
        }
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Course Title"
            required
            placeholder="e.g., Full-Stack MERN & Gemini AI Bootcamp"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <Textarea
            label="Course Description"
            required
            rows={5}
            placeholder="Describe what learners will build and master..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {COURSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>

            <Select
              label="Difficulty Level"
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </Select>

            <Select
              label="Publication Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Live)</option>
              <option value="archived">Archived</option>
            </Select>
          </div>

          <Input
            label="Tags (comma-separated)"
            placeholder="React, Node.js, Gemini AI, MongoDB"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Course Thumbnail (Cloudinary / Local Upload)
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative h-28 w-48 rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center shadow-xs">
                <img
                  src={previewUrl || getCategoryCoverImage(form.category)}
                  alt="Course cover preview"
                  className="h-full w-full object-cover"
                />
                {!previewUrl && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-slate-950/60 backdrop-blur-sm px-2 py-0.5 text-[10px] font-medium text-white">
                    Default cover
                  </span>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="inline-block cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                  Choose Custom Image (PNG, JPG, WEBP)
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
                <p className="text-[11px] text-slate-400">
                  Leave empty to use the category&apos;s curated cover artwork automatically.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Link to="/instructor/courses">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" loading={saving}>
              {isEditing ? 'Save Changes' : 'Create & Add Lessons'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
