import { GraduationCap, Sparkles } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME_ROUTES } from '../../utils/constants';
import { Button } from '../common/Button';

export function PublicNavbar() {
  const { user, isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            LearnSphere <span className="text-brand-600">AI</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <NavLink
            to="/courses"
            className={({ isActive }) =>
              isActive ? 'text-brand-600 font-semibold' : 'hover:text-slate-900'
            }
          >
            Explore Courses
          </NavLink>
          <a href="/#features" className="hover:text-slate-900 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            AI Features
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <Link to={ROLE_HOME_ROUTES[user.role] || '/courses'}>
              <Button size="sm">Go to Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
