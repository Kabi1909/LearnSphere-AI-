import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useNotifications } from '../../hooks/useNotifications';
import { formatRelativeTime } from '../../utils/formatters';

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotifications();
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay up to date with enrollments, graded quizzes, and course announcements."
        badge={
          unreadCount > 0 ? (
            <Badge color="brand" dot className="tabular-nums">
              {unreadCount} unread
            </Badge>
          ) : (
            <Badge color="emerald" dot>
              All read
            </Badge>
          )
        }
        actions={
          unreadCount > 0 && (
            <Button variant="secondary" size="sm" onClick={markAllAsRead}>
              <CheckCheck className="w-4 h-4" />
              Mark All Read
            </Button>
          )
        }
      />

      {loading && notifications.length === 0 ? (
        <TableSkeleton rows={4} columns={2} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="You will see course enrollments, graded quiz alerts, and announcements here."
        />
      ) : (
        <Card padding={false} className="divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`flex items-start justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-slate-50/80 ${
                !n.isRead ? 'bg-brand-50/35' : 'bg-white'
              }`}
            >
              <div
                onClick={async () => {
                  if (!n.isRead) await markAsRead(n._id);
                  if (n.link) navigate(n.link);
                }}
                className="flex-1 cursor-pointer min-w-0"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Badge
                    color={
                      n.type === 'quiz_graded'
                        ? 'emerald'
                        : n.type === 'announcement'
                          ? 'amber'
                          : 'brand'
                    }
                    dot={!n.isRead}
                  >
                    {n.type.replace('_', ' ')}
                  </Badge>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {n.message}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!n.isRead && (
                  <button
                    onClick={() => markAsRead(n._id)}
                    className="rounded-lg p-1.5 text-brand-600 hover:bg-brand-50 transition-colors"
                    title="Mark as read"
                    aria-label="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => removeNotification(n._id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  title="Delete notification"
                  aria-label="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
