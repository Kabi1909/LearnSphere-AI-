import { Search, Trash2, UserCheck, Users, UserX } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import * as adminApi from '../../api/admin.api';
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
import { ConfirmDialog } from '../../components/common/Modal';
import { PageHeader } from '../../components/common/PageHeader';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useAuth } from '../../hooks/useAuth';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { formatDate, getInitials } from '../../utils/formatters';

export default function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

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
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await adminApi.updateUserRole(userId, newRole);
      setUsers((prev) => prev.map((u) => (u._id === userId ? res.data.user : u)));
      toast.success('Role updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update role'));
    }
  };

  const handleToggleStatus = async (targetUser) => {
    try {
      const res = await adminApi.updateUserStatus(targetUser._id, !targetUser.isActive);
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? res.data.user : u))
      );
      toast.success(res.message);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update status'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(deleteTarget._id);
      toast.success('User deleted');
      setDeleteTarget(null);
      loadUsers();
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
              className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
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
                return (
                  <TableRow key={u._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-200/70">
                          {getInitials(u.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-slate-900 truncate">
                              {u.name}
                            </p>
                            {isSelf && <Badge color="slate">You</Badge>}
                          </div>
                          <p className="text-xs text-slate-500 truncate">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="rounded-lg border border-slate-200/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:border-slate-300 focus:border-brand-500 focus:outline-none disabled:opacity-55 disabled:bg-slate-50"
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
