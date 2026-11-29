import { Megaphone, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import * as enrollmentApi from '../../api/enrollment.api';
import * as notificationApi from '../../api/notification.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Input, Textarea } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Spinner } from '../../components/common/Spinner';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export default function CourseStudentsPage() {
  const { courseId } = useParams();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [announceOpen, setAnnounceOpen] = useState(false);
  const [announceForm, setAnnounceForm] = useState({ title: '', message: '' });
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        courseApi.getCourseDetail(courseId),
        enrollmentApi.getCourseStudents(courseId),
      ]);
      setCourse(cRes.data.course);
      setStudents(sRes.data.students || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load enrolled students'));
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAnnounce = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await notificationApi.announce({
        courseId,
        ...announceForm,
      });
      toast.success(res.message);
      setAnnounceOpen(false);
      setAnnounceForm({ title: '', message: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to send announcement'));
    } finally {
      setSending(false);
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
            Enrolled Students: {course?.title}
          </h1>
          <p className="text-sm text-slate-500">
            Track individual learner progress and assessment averages ({students.length} enrolled).
          </p>
        </div>

        <Button onClick={() => setAnnounceOpen(true)} disabled={students.length === 0}>
          <Megaphone className="w-4 h-4" />
          Send Announcement
        </Button>
      </div>

      {students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No enrolled students yet"
          description="Once students enroll in this published course, their progress and quiz scores will appear here."
        />
      ) : (
        <Card padding={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 w-48">Progress</th>
                  <th className="px-4 py-3">Avg Quiz</th>
                  <th className="px-4 py-3">Enrolled</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((row) => (
                  <tr key={row._id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{row.student.name}</p>
                      <p className="text-xs text-slate-500">{row.student.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge color={row.status === 'completed' ? 'emerald' : 'brand'}>
                        {row.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <ProgressBar value={row.progressPercent} showLabel size="sm" />
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">
                      {row.avgQuizScore !== null ? `${row.avgQuizScore}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(row.enrolledAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={announceOpen}
        onClose={() => setAnnounceOpen(false)}
        title="Course Announcement"
      >
        <form onSubmit={handleAnnounce} className="space-y-4">
          <Input
            label="Title"
            required
            value={announceForm.title}
            onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })}
          />
          <Textarea
            label="Message"
            required
            rows={4}
            value={announceForm.message}
            onChange={(e) =>
              setAnnounceForm({ ...announceForm, message: e.target.value })
            }
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAnnounceOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={sending}>
              Send to {students.length} Student(s)
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
