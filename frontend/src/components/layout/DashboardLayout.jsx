import {
  Bell,
  BookOpen,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { getInitials } from '../../utils/formatters';
import { Badge } from '../common/Badge';
import { NotificationBell } from './NotificationBell';

const NAV_GROUPS_BY_ROLE = {
  admin: [
    {
      section: 'Administration',
      items: [
        { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
        { to: '/admin/users', label: 'User Management', icon: Users },
        { to: '/admin/courses', label: 'Course Moderation', icon: ShieldCheck },
      ],
    },
    {
      section: 'Platform',
      items: [{ to: '/courses', label: 'Course Catalog', icon: Compass }],
    },
    {
      section: 'Account',
      items: [
        { to: '/notifications', label: 'Notifications', icon: Bell, showUnread: true },
        { to: '/profile', label: 'Profile', icon: UserIcon },
      ],
    },
  ],
  instructor: [
    {
      section: 'Teaching Studio',
      items: [
        { to: '/instructor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/instructor/courses', label: 'My Courses', icon: BookOpen, end: true },
        { to: '/instructor/courses/new', label: 'Create Course', icon: PlusCircle },
      ],
    },
    {
      section: 'AI & Discovery',
      items: [
        { to: '/ai-assistant', label: 'AI Assistant', icon: Sparkles },
        { to: '/courses', label: 'Browse Catalog', icon: Compass },
      ],
    },
    {
      section: 'Account',
      items: [
        { to: '/notifications', label: 'Notifications', icon: Bell, showUnread: true },
        { to: '/profile', label: 'Profile', icon: UserIcon },
      ],
    },
  ],
  student: [
    {
      section: 'Learning',
      items: [
        { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/student/learning', label: 'My Learning', icon: BookOpen },
        { to: '/courses', label: 'Browse Courses', icon: Compass },
        { to: '/ai-assistant', label: 'AI Assistant', icon: Sparkles },
      ],
    },
    {
      section: 'Account',
      items: [
        { to: '/notifications', label: 'Notifications', icon: Bell, showUnread: true },
        { to: '/profile', label: 'Profile', icon: UserIcon },
      ],
    },
  ],
};

const ROLE_BADGE_COLORS = {
  admin: 'purple',
  instructor: 'sky',
  student: 'brand',
};

function getRouteSectionTitle(pathname) {
  if (pathname.startsWith('/admin/users')) return 'User Management';
  if (pathname.startsWith('/admin/courses')) return 'Course Moderation';
  if (pathname.startsWith('/admin')) return 'Platform Overview';
  if (pathname.startsWith('/instructor/courses/new')) return 'Create Course';
  if (pathname.includes('/lessons')) return 'Lesson Builder';
  if (pathname.includes('/quizzes')) return 'Quiz Builder';
  if (pathname.includes('/students')) return 'Enrolled Students';
  if (pathname.startsWith('/instructor/courses')) return 'Course Studio';
  if (pathname.startsWith('/instructor')) return 'Instructor Studio';
  if (pathname.startsWith('/student/learning')) return 'My Learning';
  if (pathname.startsWith('/student')) return 'Student Dashboard';
  if (pathname.startsWith('/learn/')) return 'Course Player';
  if (pathname.startsWith('/quizzes/')) return 'Assessment';
  if (pathname.startsWith('/ai-assistant')) return 'AI Learning Assistant';
  if (pathname.startsWith('/courses')) return 'Course Catalog';
  if (pathname.startsWith('/notifications')) return 'Notifications';
  if (pathname.startsWith('/profile')) return 'Account Settings';
  return 'Workspace';
}

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('learnsphere_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const location = useLocation();
  const navigate = useNavigate();

  const navGroups = useMemo(
    () => NAV_GROUPS_BY_ROLE[user?.role] || NAV_GROUPS_BY_ROLE.student,
    [user?.role]
  );

  const sectionTitle = useMemo(
    () => getRouteSectionTitle(location.pathname),
    [location.pathname]
  );

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('learnsphere_sidebar_collapsed', String(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderSidebarBody = (isCollapsed = false) => (
    <div
      className={`flex h-full flex-col justify-between bg-white border-r border-slate-200/80 transition-all duration-200 ${
        isCollapsed ? 'w-[74px]' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex-1 flex flex-col min-h-0">
        <div
          className={`flex h-16 items-center border-b border-slate-100 shrink-0 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0 group"
            title="LearnSphere AI"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white shadow-sm group-hover:shadow transition-shadow">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="block text-base font-bold tracking-tight text-slate-900 truncate">
                  LearnSphere <span className="text-brand-600">AI</span>
                </span>
                <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Learning OS
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.section} className="space-y-1">
              {!isCollapsed ? (
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.section}
                </p>
              ) : (
                <div className="mx-auto my-2 h-px w-6 bg-slate-200/80" />
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={isCollapsed ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center rounded-lg text-sm font-medium transition-all duration-150 ${
                        isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5'
                      } ${
                        isActive
                          ? 'bg-brand-50 text-brand-700 font-semibold ring-1 ring-inset ring-brand-200/70'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && !isCollapsed && (
                          <span
                            className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-brand-600"
                            aria-hidden="true"
                          />
                        )}
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                            isActive
                              ? 'text-brand-600'
                              : 'text-slate-400 group-hover:text-slate-700'
                          }`}
                        />
                        {!isCollapsed && (
                          <span className="flex-1 truncate">{item.label}</span>
                        )}
                        {item.showUnread && unreadCount > 0 && (
                          <span
                            className={`flex items-center justify-center rounded-full bg-rose-500 font-bold text-white ${
                              isCollapsed
                                ? 'absolute top-1.5 right-1.5 h-2 w-2'
                                : 'h-5 min-w-[20px] px-1.5 text-[10px]'
                            }`}
                          >
                            {!isCollapsed && (unreadCount > 9 ? '9+' : unreadCount)}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* User Footer */}
      <div className="border-t border-slate-100 p-3 bg-slate-50/60 shrink-0">
        <div
          className={`flex items-center ${
            isCollapsed ? 'justify-center mb-2' : 'gap-2.5 mb-2.5 px-1'
          }`}
        >
          {user?.avatar?.url ? (
            <img
              src={user.avatar.url}
              alt={user.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-white shadow-xs"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 ring-2 ring-white shadow-xs">
              {getInitials(user?.name)}
            </div>
          )}
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user?.name}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={handleLogout}
          title={isCollapsed ? 'Sign Out' : undefined}
          className={`flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-xs hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors ${
            isCollapsed ? 'px-0' : ''
          }`}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0 z-30">
        {renderSidebarBody(collapsed)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-fade-in">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full shadow-2xl">
            {renderSidebarBody(false)}
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Sticky Top Navbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              onClick={toggleCollapsed}
              className="hidden lg:inline-flex rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-[18px] w-[18px]" />
              ) : (
                <PanelLeftClose className="h-[18px] w-[18px]" />
              )}
            </button>

            <div className="hidden sm:block h-5 w-px bg-slate-200" />

            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-sm font-semibold text-slate-900 truncate">
                {sectionTitle}
              </span>
              <Badge
                color={ROLE_BADGE_COLORS[user?.role] || 'brand'}
                dot
                className="hidden sm:inline-flex"
              >
                {user?.role}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell />
            <div className="hidden sm:block h-5 w-px bg-slate-200" />
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2.5 hover:bg-slate-100/90 transition-colors"
            >
              {user?.avatar?.url ? (
                <img
                  src={user.avatar.url}
                  alt={user.name}
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-slate-200"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700">
                  {getInitials(user?.name)}
                </div>
              )}
              <span className="hidden sm:inline text-sm font-medium text-slate-700 max-w-[140px] truncate">
                {user?.name}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
