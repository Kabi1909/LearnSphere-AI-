import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  Info,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useNotifications } from '../../hooks/useNotifications';
import { formatRelativeTime } from '../../utils/formatters';

const TYPE_META = {
  enrollment: { icon: BookOpen, bg: 'bg-brand-50 text-brand-600' },
  quiz_graded: { icon: Award, bg: 'bg-emerald-50 text-emerald-600' },
  announcement: { icon: Megaphone, bg: 'bg-amber-50 text-amber-600' },
  course_published: { icon: Sparkles, bg: 'bg-purple-50 text-purple-600' },
  system: { icon: Info, bg: 'bg-sky-50 text-sky-600' },
};

export function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleOpenItem = async (item) => {
    if (!item.isRead) {
      await markAsRead(item._id).catch(() => {});
    }
    setOpen(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`relative rounded-lg p-2 transition-colors ${
          open
            ? 'bg-brand-50 text-brand-600'
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
        }`}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="h-[19px] w-[19px]" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl border border-slate-200/90 bg-white shadow-dropdown z-40 overflow-hidden animate-scale-in">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-slate-900">Notifications</h4>
              {unreadCount > 0 && (
                <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700 tabular-nums">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="px-4 py-10 text-center flex flex-col items-center gap-2">
                <div className="rounded-full bg-slate-100 p-2.5 text-slate-400">
                  <Bell className="w-4 h-4" />
                </div>
                <p className="text-xs font-medium text-slate-600">All caught up!</p>
                <p className="text-[11px] text-slate-400">
                  New enrollments, quiz scores, and updates appear here.
                </p>
              </div>
            ) : (
              notifications.slice(0, 6).map((item) => {
                const meta = TYPE_META[item.type] || TYPE_META.system;
                const TypeIcon = meta.icon;
                return (
                  <button
                    key={item._id}
                    onClick={() => handleOpenItem(item)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-slate-50/90 transition-colors ${
                      !item.isRead ? 'bg-brand-50/35' : ''
                    }`}
                  >
                    <div className={`mt-0.5 rounded-lg p-1.5 shrink-0 ${meta.bg}`}>
                      <TypeIcon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 leading-snug">
                          {item.title}
                        </p>
                        {!item.isRead && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-brand-600 mt-1" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatRelativeTime(item.createdAt)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 bg-slate-50/50 px-4 py-2.5 text-center text-xs font-semibold text-brand-600 hover:bg-slate-100/70 transition-colors"
          >
            View all notifications →
          </Link>
        </div>
      )}
    </div>
  );
}
