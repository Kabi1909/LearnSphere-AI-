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
import { useEffect, useMemo, useState } from 'react';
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

const ROLE_WORKSPACE_META = {
  admin: {
    label: 'Admin Console',
    badgeClass: 'bg-purple-500/15 text-purple-200 ring-purple-400/30',
    dotClass: 'bg-purple-400',
  },
  instructor: {
    label: 'Instructor Studio',
    badgeClass: 'bg-sky-500/15 text-sky-200 ring-sky-400/30',
    dotClass: 'bg-sky-400',
  },
  student: {
    label: 'Student Space',
    badgeClass: 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30',
    dotClass: 'bg-emerald-400',
  },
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

  const workspaceMeta =
    ROLE_WORKSPACE_META[user?.role] || ROLE_WORKSPACE_META.student;

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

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
      className={`relative overflow-hidden flex h-full flex-col justify-between bg-gradient-to-b from-slate-900 via-[#0f172a] to-brand-950 border-r border-slate-800/80 text-slate-200 transition-all duration-200 ${
        isCollapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      {/* Subtle radial dot-grid texture & top ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.65) 1px, transparent 0)',
          backgroundSize: '20px 20px',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-24 -left-16 h-56 w-56 rounded-full bg-brand-500/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Brand Header & Navigation */}
      <div className="relative z-10 flex-1 flex flex-col min-h-0">
        <div
          className={`flex min-h-[4rem] py-3 items-center border-b border-white/10 shrink-0 ${
            isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/"
            className="flex items-center gap-3 min-w-0 group"
            title="LearnSphere AI"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-lg shadow-brand-500/25 ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="block text-base font-bold tracking-tight text-white truncate">
                  LearnSphere <span className="text-brand-300">AI</span>
                </span>
                <span
                  className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${workspaceMeta.badgeClass}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${workspaceMeta.dotClass}`}
                    aria-hidden="true"
                  />
                  {workspaceMeta.label}
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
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
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400/75">
                  {group.section}
                </p>
              ) : (
                <div className="mx-auto my-2 h-px w-6 bg-white/10" />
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
                      `group relative flex items-center rounded-xl text-sm font-medium transition-all duration-200 ${
                        isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5'
                      } ${
                        isActive
                          ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-semibold shadow-md shadow-brand-950/50 ring-1 ring-white/15'
                          : 'text-slate-300/90 hover:text-white hover:bg-white/[0.06]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition-colors duration-200 ${
                            isActive
                              ? 'text-white'
                              : 'text-slate-400 group-hover:text-white'
                          }`}
                        />
                        {!isCollapsed && (
                          <span className="flex-1 truncate">{item.label}</span>
                        )}
                        {item.showUnread && unreadCount > 0 && (
                          <span
                            className={`flex items-center justify-center rounded-full bg-rose-500 font-bold text-white ${
                              isCollapsed
                                ? 'absolute top-1.5 right-1.5 h-2 w-2 ring-2 ring-slate-900'
                                : 'h-5 min-w-[20px] px-1.5 text-[10px] shadow-xs'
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

      {/* Docked Bottom User Profile Card */}
      <div className="relative z-10 border-t border-white/10 p-3 shrink-0">
        <div
          className={`rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-sm ${
            isCollapsed ? 'p-2' : 'p-3'
          }`}
        >
          <div
            className={`flex items-center ${
              isCollapsed ? 'justify-center' : 'gap-2.5'
            }`}
          >
            <div className="relative shrink-0">
              {user?.avatar?.url ? (
                <img
                  src={user.avatar.url}
                  alt={user.name}
                  className="h-9 w-9 rounded-full object-cover ring-1 ring-white/20"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500/30 to-indigo-500/30 text-xs font-bold text-white ring-1 ring-white/20">
                  {getInitials(user?.name)}
                </div>
              )}
              <span
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900"
                aria-hidden="true"
              />
            </div>

            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.name}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {user?.email}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? 'Sign Out' : undefined}
            className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] py-2 text-xs font-semibold text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 hover:border-rose-400/30 transition-all duration-200 ${
              isCollapsed ? 'px-0' : 'px-3'
            }`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen shrink-0 z-30">
        {renderSidebarBody(collapsed)}
      </aside>

      {/* Smooth Slide-Over Mobile Sidebar */}
      <div
        className={`fixed inset-0 z-50 flex lg:hidden ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className={`fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={`relative z-10 flex h-full shadow-2xl transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarBody(false)}
        </div>
      </div>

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
          <div key={location.pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
