import { Megaphone, Search, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import * as courseApi from '../../api/course.api';
import * as enrollmentApi from '../../api/enrollment.api';
import * as notificationApi from '../../api/notification.api';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '../../components/common/DataTable';
import { EmptyState } from '../../components/common/EmptyState';
import { Input, Textarea } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { ProgressBar } from '../../components/common/ProgressBar';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { formatDate, getInitials } from '../../utils/formatters';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export default function CourseStudentsPage() {
  const { courseId } = useParams();
  const toast = useToast();

  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((row) => {
      const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
      const matchesQuery =
        !q ||
        row.student.name?.toLowerCase().includes(q) ||
        row.student.email?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [students, search, statusFilter]);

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

  return (
    <div className="space-y-6">
      <PageHeader
        backTo="/instructor/courses"
        backLabel="Back to My Courses"
        title={course ? `Enrolled Students: ${course.title}` : 'Enrolled Students'}
        subtitle="Track individual learner progress, completions, and quiz performance."
        badge={
          !loading && (
            <Badge color="brand" className="tabular-nums">
              {students.length} enrolled
            </Badge>
          )
        }
        actions={
          <Button
            onClick={() => setAnnounceOpen(true)}
            disabled={loading || students.length === 0}
          >
            <Megaphone className="w-4 h-4" />
            Send Announcement
          </Button>
        }
      />

      {!loading && students.length > 0 && (
        <Card padding={false} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter students by name or email..."
              className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50/70 p-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  statusFilter === tab.value
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </Card>
      )}

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : filteredStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title={
            students.length === 0
              ? 'No enrolled students yet'
              : 'No students match your filter'
          }
          description={
            students.length === 0
              ? 'Once students enroll in this published course, their progress and quiz scores will appear here.'
              : 'Clear your search query or status filter to see all enrolled students.'
          }
          action={
            students.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
              >
                Reset Filter
              </Button>
            )
          }
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Student</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="w-56">Progress</TableHeaderCell>
                <TableHeaderCell align="right">Avg Quiz</TableHeaderCell>
                <TableHeaderCell align="right">Enrolled</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.map((row) => (
                <TableRow key={row._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                        {getInitials(row.student.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {row.student.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {row.student.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      color={row.status === 'completed' ? 'emerald' : 'brand'}
                      dot
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <ProgressBar value={row.progressPercent} showLabel size="sm" />
                  </TableCell>
                  <TableCell
                    align="right"
                    className="font-semibold text-slate-800 tabular-nums"
                  >
                    {row.avgQuizScore !== null ? `${row.avgQuizScore}%` : '—'}
                  </TableCell>
                  <TableCell
                    align="right"
                    className="text-xs text-slate-500 tabular-nums"
                  >
                    {formatDate(row.enrolledAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Modal
        open={announceOpen}
        onClose={() => setAnnounceOpen(false)}
        title="Course Announcement"
        description={`Notify all ${students.length} enrolled student(s) in ${course?.title || 'this course'}.`}
      >
        <form onSubmit={handleAnnounce} className="space-y-4">
          <Input
            label="Title"
            required
            placeholder="e.g., Upcoming Live Review Session"
            value={announceForm.title}
            onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })}
          />
          <Textarea
            label="Message"
            required
            rows={4}
            placeholder="Share an update with your enrolled students..."
            value={announceForm.message}
            onChange={(e) =>
              setAnnounceForm({ ...announceForm, message: e.target.value })
            }
          />
          <div className="flex justify-end gap-2 pt-2">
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
