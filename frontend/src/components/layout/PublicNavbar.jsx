import { ArrowRight, GraduationCap, Menu, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { Button } from '../common/Button';

export function PublicNavbar() {
  const { user, isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/85 bg-white/90 backdrop-blur-md shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-md shadow-brand-500/25 ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            LearnSphere <span className="text-brand-600">AI</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-slate-700">
          <NavLink
            to="/courses"
            className={({ isActive }) =>
              `rounded-xl px-3.5 py-2 transition-colors ${
                isActive
                  ? 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/70'
                  : 'hover:bg-slate-100/90 hover:text-slate-900'
              }`
            }
          >
            Explore Courses
          </NavLink>
          <a
            href="/#features"
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 hover:bg-slate-100/90 hover:text-slate-900 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            AI Features
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated ? (
            <Link to={ROLE_HOME_ROUTES[user.role] || '/courses'}>
              <Button size="sm">
                Go to Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-700 hover:bg-brand-50/50 hover:text-brand-700"
                >
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">
                  Get Started
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden rounded-xl p-2 text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 shadow-lg animate-fade-in">
          <div className="flex flex-col gap-1">
            <NavLink
              to="/courses"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-sm font-semibold ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200/70'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              Explore Courses
            </NavLink>
            <a
              href="/#features"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Sparkles className="w-4 h-4 text-brand-600" />
              AI Features
            </a>
          </div>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated ? (
              <Link to={ROLE_HOME_ROUTES[user.role] || '/courses'} onClick={() => setMenuOpen(false)}>
                <Button className="w-full" size="sm">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)}>
                  <Button variant="secondary" className="w-full" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
