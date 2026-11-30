import {
  Award,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  GraduationCap,
  Megaphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { TableSkeleton } from '../../components/common/Skeleton';
import { useNotifications } from '../../hooks/useNotifications';
import { formatRelativeTime } from '../../utils/formatters';

const NOTIFICATION_TYPE_META = {
  quiz_graded: {
    label: 'Quiz Graded',
    badgeColor: 'emerald',
    icon: Award,
    circleClass: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80',
  },
  announcement: {
    label: 'Announcement',
    badgeColor: 'amber',
    icon: Megaphone,
    circleClass: 'bg-amber-50 text-amber-600 ring-amber-200/80',
  },
  enrollment: {
    label: 'Enrollment',
    badgeColor: 'brand',
    icon: GraduationCap,
    circleClass: 'bg-brand-50 text-brand-600 ring-brand-200/80',
  },
  course_published: {
    label: 'Course Live',
    badgeColor: 'sky',
    icon: BookOpen,
    circleClass: 'bg-sky-50 text-sky-600 ring-sky-200/80',
  },
  system: {
    label: 'System',
    badgeColor: 'purple',
    icon: Sparkles,
    circleClass: 'bg-purple-50 text-purple-600 ring-purple-200/80',
  },
};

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

  const { unreadItems, earlierItems } = useMemo(
    () => ({
      unreadItems: notifications.filter((n) => !n.isRead),
      earlierItems: notifications.filter((n) => n.isRead),
    }),
    [notifications]
  );

  const renderNotificationRow = (n) => {
    const meta =
      NOTIFICATION_TYPE_META[n.type] || NOTIFICATION_TYPE_META.system;
    const Icon = meta.icon;

    return (
      <div
        key={n._id}
        className={`flex items-start justify-between gap-4 p-4 sm:p-5 transition-colors hover:bg-slate-50/80 ${
          !n.isRead
            ? 'border-l-4 border-l-brand-600 bg-brand-50/25'
            : 'bg-white'
        }`}
      >
        <div
          onClick={async () => {
            if (!n.isRead) await markAsRead(n._id);
            if (n.link) navigate(n.link);
          }}
          className="flex flex-1 items-start gap-3.5 cursor-pointer min-w-0"
        >
          {/* Type-Colored Lucide Icon Circle */}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ${meta.circleClass}`}
          >
            <Icon className="w-4 h-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <Badge color={meta.badgeColor} dot={!n.isRead}>
                {meta.label}
              </Badge>
              <span className="text-xs text-slate-400 tabular-nums">
                {formatRelativeTime(n.createdAt)}
              </span>
            </div>
            <p
              className={`text-sm ${
                !n.isRead
                  ? 'font-bold text-slate-900'
                  : 'font-semibold text-slate-800'
              }`}
            >
              {n.title}
            </p>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              {n.message}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 pt-0.5">
          {!n.isRead && (
            <button
              type="button"
              onClick={() => markAsRead(n._id)}
              className="rounded-lg p-1.5 text-brand-600 hover:bg-brand-50 transition-colors"
              title="Mark as read"
              aria-label="Mark as read"
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => removeNotification(n._id)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            title="Delete notification"
            aria-label="Delete notification"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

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
        <div className="space-y-6">
          {/* Unread Group */}
          {unreadItems.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand-600 animate-pulse" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Unread
                  </h2>
                  <Badge color="brand" className="tabular-nums">
                    {unreadItems.length}
                  </Badge>
                </div>
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  Mark all as read
                </button>
              </div>
              <Card
                padding={false}
                className="divide-y divide-slate-100 overflow-hidden border-brand-200/70 shadow-card"
              >
                {unreadItems.map(renderNotificationRow)}
              </Card>
            </section>
          )}

          {/* Earlier (Read) Group */}
          {earlierItems.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center gap-2 px-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Earlier
                </h2>
                <Badge color="slate" className="tabular-nums">
                  {earlierItems.length}
                </Badge>
              </div>
              <Card
                padding={false}
                className="divide-y divide-slate-100 overflow-hidden"
              >
                {earlierItems.map(renderNotificationRow)}
              </Card>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
