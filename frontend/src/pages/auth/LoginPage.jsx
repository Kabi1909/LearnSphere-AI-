import {
  AlertCircle,
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTES } from '../../utils/constants';

const DEMO_ACCOUNTS = [
  {
    label: 'Student',
    email: 'student@learnsphere.edu',
    pass: 'Student@123',
    icon: GraduationCap,
    accent: 'text-brand-600 bg-brand-50',
  },
  {
    label: 'Instructor',
    email: 'instructor@learnsphere.edu',
    pass: 'Instructor@123',
    icon: BookOpen,
    accent: 'text-sky-600 bg-sky-50',
  },
  {
    label: 'Admin',
    email: 'admin@learnsphere.edu',
    pass: 'Admin@123',
    icon: ShieldCheck,
    accent: 'text-purple-600 bg-purple-50',
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login({ email, password });
      toast.success(`Welcome back, ${user.name}!`);
      const redirectTo =
        location.state?.from?.pathname || ROLE_HOME_ROUTES[user.role] || '/courses';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid credentials'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demo) => {
    setEmail(demo.email);
    setPassword(demo.pass);
    setError('');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC]">
      {/* Left Brand & Highlights Panel */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-indigo-950 text-white p-12 flex-col justify-between">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />

        <Link to="/" className="relative z-10 inline-flex items-center gap-3 w-fit">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-lg ring-1 ring-white/20">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight block leading-none">
              LearnSphere <span className="text-brand-300">AI</span>
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              AI-Powered Learning OS
            </span>
          </div>
        </Link>

        <div className="relative z-10 max-w-lg space-y-6">
          <div
            style={{ animationDelay: '0ms' }}
            className="animate-reveal-up inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-brand-200 backdrop-blur"
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-300" />
            Google Gemini Integrated LMS
          </div>
          <h2
            style={{ animationDelay: '80ms' }}
            className="animate-reveal-up text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight"
          >
            Elevate how you teach, assess, and master new skills.
          </h2>

          {/* Glassmorphic Platform Capability Snapshot Card */}
          <div
            style={{ animationDelay: '160ms' }}
            className="animate-reveal-up rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-brand-500/30 p-1.5 text-brand-200 ring-1 ring-white/20">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">AI Co-Pilot Snapshot</p>
                  <p className="text-[11px] text-slate-300">
                    Grounded in course & lesson content
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
                <CheckCircle2 className="w-3 h-3" />
                Live
              </span>
            </div>

            <div className="rounded-xl bg-slate-950/45 border border-white/10 p-3 text-xs text-slate-200 leading-relaxed">
              &ldquo;Break down Express middleware order and show how JWT verification protects role-based routes.&rdquo;
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-300 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-300">Auto-Grading</p>
                  <p className="text-xs font-bold text-white">Instant Review</p>
                </div>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-sky-300 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-300">Telemetry</p>
                  <p className="text-xs font-bold text-white">Recharts Live</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Secured with JWT Access + HttpOnly Refresh Rotation & RBAC
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-center items-center px-4 sm:px-8 py-12">
        <div className="w-full max-w-md space-y-5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <Link to="/" className="lg:hidden flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-indigo-700 text-white shadow-sm">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-slate-900">
                LearnSphere <span className="text-brand-600">AI</span>
              </span>
            </Link>
          </div>

          <div
            style={{ animationDelay: '80ms' }}
            className="animate-reveal-scale rounded-2xl border border-slate-200/80 bg-white p-7 sm:p-8 shadow-card"
          >
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Welcome back
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Sign in to continue to your LearnSphere AI workspace
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                icon={Mail}
                required
                autoComplete="email"
                placeholder="you@learnsphere.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-200/90 bg-white pl-9 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full mt-2" loading={loading}>
                Sign In
              </Button>
            </form>

            {/* Quick Demo Credentials (.edu preserved) */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Quick Demo Fill
                </p>
                <span className="text-[11px] text-slate-400">Click a role to autofill</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((demo) => {
                  const Icon = demo.icon;
                  const active = email === demo.email;
                  return (
                    <button
                      key={demo.label}
                      type="button"
                      onClick={() => fillDemo(demo)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-all ${
                        active
                          ? 'border-brand-400 bg-brand-50/60 ring-2 ring-brand-500/15'
                          : 'border-slate-200/90 bg-slate-50/50 hover:border-brand-300 hover:bg-white'
                      }`}
                    >
                      <div className={`rounded-lg p-1.5 ${demo.accent}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-semibold text-slate-800">
                        {demo.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
