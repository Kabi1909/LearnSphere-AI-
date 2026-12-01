import {
  BookOpen,
  Calendar,
  Clock,
  GraduationCap,
  Mail,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import * as adminApi from '../../api/admin.api';
import * as analyticsApi from '../../api/analytics.api';
import { extractErrorMessage } from '../../api/axios';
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
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { Reveal } from '../../components/common/Reveal';
import { Skeleton, TableSkeleton } from '../../components/common/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { formatDate, getInitials } from '../../utils/formatters';

const ROLE_SELECT_STYLES = {
  admin:
    'border-purple-200/90 bg-purple-50/70 text-purple-800 hover:border-purple-300 focus:border-purple-500 focus:ring-purple-500/15',
  instructor:
    'border-sky-200/90 bg-sky-50/70 text-sky-800 hover:border-sky-300 focus:border-sky-500 focus:ring-sky-500/15',
  student:
    'border-brand-200/90 bg-brand-50/70 text-brand-800 hover:border-brand-300 focus:border-brand-500 focus:ring-brand-500/15',
};

const ROLE_AVATAR_STYLES = {
  admin: 'bg-purple-50 text-purple-700 ring-purple-200/80',
  instructor: 'bg-sky-50 text-sky-700 ring-sky-200/80',
  student: 'bg-brand-50 text-brand-700 ring-brand-200/80',
};

const ROLE_BADGE_COLOR = {
  admin: 'purple',
  instructor: 'sky',
  student: 'brand',
};

const ROLE_OVERVIEW_CARDS = [
  {
    key: 'student',
    label: 'Students',
    description: 'Learners enrolled in courses',
    icon: GraduationCap,
    iconBox: 'bg-gradient-to-br from-brand-50 to-indigo-50 text-brand-600 ring-brand-200/80',
    innerRing: 'ring-brand-100/80',
    activeRing: 'border-brand-300 ring-2 ring-brand-500/20',
  },
  {
    key: 'instructor',
    label: 'Instructors',
    description: 'Course & quiz authors',
    icon: BookOpen,
    iconBox: 'bg-gradient-to-br from-sky-50 to-cyan-50 text-sky-600 ring-sky-200/80',
    innerRing: 'ring-sky-100/80',
    activeRing: 'border-sky-300 ring-2 ring-sky-500/20',
  },
  {
    key: 'admin',
    label: 'Admins',
    description: 'Platform moderators',
    icon: ShieldCheck,
    iconBox: 'bg-gradient-to-br from-purple-50 to-fuchsia-50 text-purple-600 ring-purple-200/80',
    innerRing: 'ring-purple-100/80',
    activeRing: 'border-purple-300 ring-2 ring-purple-500/20',
  },
];

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [roleCounts, setRoleCounts] = useState({
    student: null,
    instructor: null,
    admin: null,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const [inspectUser, setInspectUser] = useState(null);
  const [inspectSummary, setInspectSummary] = useState(null);
  const [loadingInspect, setLoadingInspect] = useState(false);
  const [togglingStatusId, setTogglingStatusId] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const loadRoleCounts = useCallback(async () => {
    try {
      const res = await analyticsApi.getAdminAnalytics();
      const byRole = res.data?.usersByRole || [];
      const findCount = (label) =>
        byRole.find((entry) => entry.name === label)?.value ?? 0;
      setRoleCounts({
        student: findCount('Students'),
        instructor: findCount('Instructors'),
        admin: findCount('Admins'),
      });
    } catch {
      // Leave null so UI falls back gracefully to current-page counts
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listUsers({
        search: debouncedSearch,
        role,
        status,
        page,
        limit: 12,
      });
      setUsers(res.data.users || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch users'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, role, status, page, toast]);

  useEffect(() => {
    loadRoleCounts();
  }, [loadRoleCounts]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await adminApi.updateUserRole(userId, newRole);
      const updatedUser = res.data.user;
      setUsers((prev) => prev.map((u) => (u._id === userId ? updatedUser : u)));
      setInspectUser((prev) => (prev?._id === userId ? updatedUser : prev));
      loadRoleCounts();
      toast.success('Role updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update role'));
    }
  };

  const handleToggleStatus = async (targetUser) => {
    setTogglingStatusId(targetUser._id);
    try {
      const res = await adminApi.updateUserStatus(
        targetUser._id,
        !targetUser.isActive
      );
      const updatedUser = res.data.user;
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? updatedUser : u))
      );
      setInspectUser((prev) =>
        prev?._id === targetUser._id ? updatedUser : prev
      );
      toast.success(res.message);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update status'));
    } finally {
      setTogglingStatusId(null);
    }
  };

  const handleInspectUser = async (targetUser) => {
    setInspectUser(targetUser);
    setInspectSummary(null);
    setLoadingInspect(true);
    try {
      const res = await adminApi.getUserById(targetUser._id);
      if (res.data?.user) {
        setInspectUser(res.data.user);
      }
      setInspectSummary(res.data?.summary || null);
    } catch {
      // Base user metadata from the list remains visible in the modal
    } finally {
      setLoadingInspect(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(deleteTarget._id);
      toast.success('User deleted');
      if (inspectUser?._id === deleteTarget._id) {
        setInspectUser(null);
        setInspectSummary(null);
      }
      setDeleteTarget(null);
      loadUsers();
      loadRoleCounts();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete user'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Manage platform accounts, role assignments, and active access."
        badge={
          !loading && (
            <Badge color="brand" className="tabular-nums">
              {meta.total} users
            </Badge>
          )
        }
      />

      {/* Compact Role Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {ROLE_OVERVIEW_CARDS.map((card, idx) => {
          const Icon = card.icon;
          const isActiveFilter = role === card.key;
          const displayCount =
            roleCounts[card.key] !== null
              ? roleCounts[card.key]
              : users.filter((u) => u.role === card.key).length;

          return (
            <Reveal key={card.key} delay={idx * 75} className="h-full">
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setRole((prev) => (prev === card.key ? 'all' : card.key));
                }}
                aria-pressed={isActiveFilter}
                className={`group w-full h-full text-left rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover flex items-center justify-between gap-4 ${
                  isActiveFilter
                    ? card.activeRing
                    : 'border-slate-200/85 hover:border-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {card.label}
                    </p>
                    {isActiveFilter && (
                      <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        Filtered
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {displayCount}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 truncate">
                    {card.description}
                  </p>
                </div>
                <div
                  className={`rounded-xl p-1 ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 shrink-0 ${card.iconBox}`}
                >
                  <div className={`rounded-lg p-2 bg-white/75 ring-1 ring-inset ${card.innerRing}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </button>
            </Reveal>
          );
        })}
      </div>

      <Card padding={false} className="p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search name or email..."
              className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-8 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setSearch('');
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50/70 p-1">
              {[
                { value: 'all', label: 'All Roles' },
                { value: 'student', label: 'Students' },
                { value: 'instructor', label: 'Instructors' },
                { value: 'admin', label: 'Admins' },
              ].map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setRole(tab.value);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    role === tab.value
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-50/70 p-1">
              {[
                { value: 'all', label: 'All' },
                { value: 'active', label: 'Active' },
                { value: 'suspended', label: 'Suspended' },
              ].map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setStatus(tab.value);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    status === tab.value
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching users found"
          description="Try broadening your search query or switching role and status filters."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setPage(1);
                setSearch('');
                setRole('all');
                setStatus('all');
              }}
            >
              Clear Filters
            </Button>
          }
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>User</TableHeaderCell>
                <TableHeaderCell>Role</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Joined</TableHeaderCell>
                <TableHeaderCell align="right">Actions</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => {
                const isSelf = u._id === currentUser?._id;
                const roleSelectCls =
                  ROLE_SELECT_STYLES[u.role] || ROLE_SELECT_STYLES.student;
                const avatarCls =
                  ROLE_AVATAR_STYLES[u.role] || ROLE_AVATAR_STYLES.student;

                return (
                  <TableRow
                    key={u._id}
                    className={!u.isActive ? 'bg-rose-50/35 hover:bg-rose-50/60' : ''}
                  >
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => handleInspectUser(u)}
                        className="group/user flex items-center gap-3 text-left focus:outline-none"
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ring-inset transition-transform duration-200 group-hover/user:scale-105 ${avatarCls}`}
                        >
                          {getInitials(u.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-slate-900 truncate group-hover/user:text-brand-600 transition-colors">
                              {u.name}
                            </p>
                            {isSelf && <Badge color="slate">You</Badge>}
                          </div>
                          <p className="text-xs text-slate-500 truncate">{u.email}</p>
                        </div>
                      </button>
                    </TableCell>
                    <TableCell>
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-4 disabled:opacity-55 ${roleSelectCls}`}
                      >
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </TableCell>
                    <TableCell>
                      <Badge color={u.isActive ? 'emerald' : 'rose'} dot>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 tabular-nums">
                      {formatDate(u.createdAt)}
                    </TableCell>
                    <TableCell align="right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isSelf}
                          loading={togglingStatusId === u._id}
                          onClick={() => handleToggleStatus(u)}
                          title={u.isActive ? 'Suspend account' : 'Activate account'}
                        >
                          {u.isActive ? (
                            <>
                              <UserX className="w-3.5 h-3.5 text-amber-600" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                              Activate
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={isSelf}
                          onClick={() => setDeleteTarget(u)}
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          aria-label={`Delete ${u.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            size="sm"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="px-2 text-xs font-semibold text-slate-600 tabular-nums">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* User Profile Inspector Modal */}
      <Modal
        open={Boolean(inspectUser)}
        onClose={() => {
          setInspectUser(null);
          setInspectSummary(null);
        }}
        title="User Profile"
        description="Inspect account details, activity summary, and access status."
        maxWidth="max-w-lg"
      >
        {inspectUser && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-1 ring-inset ${
                    ROLE_AVATAR_STYLES[inspectUser.role] || ROLE_AVATAR_STYLES.student
                  }`}
                >
                  {getInitials(inspectUser.name)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900 truncate">
                      {inspectUser.name}
                    </h4>
                    {inspectUser._id === currentUser?._id && (
                      <Badge color="slate">You</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {inspectUser.email}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <Badge color={ROLE_BADGE_COLOR[inspectUser.role] || 'brand'}>
                  {inspectUser.role}
                </Badge>
                <Badge color={inspectUser.isActive ? 'emerald' : 'rose'} dot>
                  {inspectUser.isActive ? 'Active' : 'Suspended'}
                </Badge>
              </div>
            </div>

            {inspectUser.bio && (
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Bio
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {inspectUser.bio}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Joined
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                  {formatDate(inspectUser.createdAt)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Last Login
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                  {inspectUser.lastLoginAt
                    ? formatDate(inspectUser.lastLoginAt)
                    : 'Not recorded'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Platform Activity
              </p>
              {loadingInspect ? (
                <div className="grid grid-cols-3 gap-3">
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-center">
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {inspectSummary?.coursesCreated ?? '—'}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                      Courses Created
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-center">
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {inspectSummary?.enrollmentsCount ?? '—'}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                      Enrollments
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-center">
                    <p className="text-lg font-bold text-slate-900 tabular-nums">
                      {inspectSummary?.quizAttemptsCount ?? '—'}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                      Quiz Attempts
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <Button
                variant="secondary"
                onClick={() => {
                  setInspectUser(null);
                  setInspectSummary(null);
                }}
              >
                Close
              </Button>
              <Button
                variant={inspectUser.isActive ? 'secondary' : 'primary'}
                disabled={inspectUser._id === currentUser?._id}
                loading={togglingStatusId === inspectUser._id}
                onClick={() => handleToggleStatus(inspectUser)}
              >
                {inspectUser.isActive ? (
                  <>
                    <UserX className="w-4 h-4 text-amber-600" />
                    Suspend Account
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    Activate Account
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}"?`}
        confirmLabel="Delete User"
      />
    </div>
  );
}
