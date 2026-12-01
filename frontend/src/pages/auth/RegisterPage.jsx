import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { extractErrorMessage } from '../../api/axios';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { ROLE_HOME_ROUTES } from '../../utils/constants';

const ROLE_OPTIONS = [
  {
    value: 'student',
    title: 'Student',
    desc: 'Enroll in courses, track progress & use AI Tutor',
    icon: GraduationCap,
  },
  {
    value: 'instructor',
    title: 'Instructor',
    desc: 'Publish courses, upload lessons & generate AI quizzes',
    icon: BookOpen,
  },
];

function evaluatePassword(password = '') {
  const checks = {
    length: password.length >= 8,
    letter: /[A-Za-z]/.test(password),
    number: /[0-9]/.test(password),
    extra: /[A-Z]/.test(password) && /[^A-Za-z0-9]/.test(password),
  };

  let score = 0;
  if (checks.length) score += 1;
  if (checks.letter) score += 1;
  if (checks.number) score += 1;
  if (checks.extra) score += 1;

  if (!password) {
    return { score: 0, label: '', barColor: 'bg-slate-200', textColor: 'text-slate-400', checks };
  }
  if (score <= 1) {
    return { score: 1, label: 'Weak', barColor: 'bg-rose-500', textColor: 'text-rose-600', checks };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-600', checks };
  }
  if (score === 3) {
    return { score: 3, label: 'Good', barColor: 'bg-sky-500', textColor: 'text-sky-600', checks };
  }
  return { score: 4, label: 'Strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-600', checks };
}

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    bio: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const strength = useMemo(() => evaluatePassword(form.password), [form.password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created! Welcome to LearnSphere AI.');
      navigate(ROLE_HOME_ROUTES[user.role] || '/courses', { replace: true });
    } catch (err) {
      const fieldErr = err?.response?.data?.errors?.[0]?.message;
      setError(fieldErr || extractErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  const isInstructorSelected = form.role === 'instructor';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-indigo-950 text-white p-12 flex-col justify-between">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl" />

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
            Free to start · Instant workspace access
          </div>
          <h2
            style={{ animationDelay: '80ms' }}
            className="animate-reveal-up text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight"
          >
            Build skills faster or launch your own AI-enhanced courses.
          </h2>

          {/* Dynamic Glassmorphic Role Capability Snapshot */}
          <div
            style={{ animationDelay: '160ms' }}
            className="animate-reveal-up rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md shadow-xl space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-brand-500/30 p-2 text-brand-200 ring-1 ring-white/20">
                  {isInstructorSelected ? (
                    <Sparkles className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    {isInstructorSelected
                      ? 'Instructor Studio Preview'
                      : 'Student Learning Workspace'}
                  </p>
                  <p className="text-[11px] text-slate-300">
                    {isInstructorSelected
                      ? 'Author courses & generate Gemini quizzes'
                      : 'Self-paced courses & AI study co-pilot'}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-brand-100 ring-1 ring-white/20 capitalize">
                {form.role}
              </span>
            </div>

            <ul className="space-y-2 text-xs text-slate-200 pt-1">
              {(isInstructorSelected
                ? [
                    'Create multi-module courses with thumbnails, videos & PDF attachments',
                    'Generate structured MCQ & True/False draft quizzes via Google Gemini',
                    'Monitor student progress, average scores & send course announcements',
                  ]
                : [
                    'Interactive Course Player with collapsible modules & progress tracking',
                    'Context-grounded AI Tutor drawer & one-click AI Lesson Summaries',
                    'Server-graded quizzes with score rings & detailed explanations',
                  ]
              ).map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-300 font-semibold hover:underline">
            Sign in here →
          </Link>
        </p>
      </div>

      {/* Right Registration Form */}
      <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-center items-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-lg space-y-5">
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
            <div className="mb-5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Create your account
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Choose your role to unlock your tailored workspace
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Visual Role Cards */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  I want to join as
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ROLE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = form.role === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setForm({ ...form, role: opt.value })}
                        className={`text-left rounded-xl border p-3.5 transition-all flex items-start gap-3 ${
                          selected
                            ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/15'
                            : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                        }`}
                      >
                        <div
                          className={`rounded-lg p-2 shrink-0 ${
                            selected
                              ? 'bg-brand-600 text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {opt.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {opt.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Input
                label="Full Name"
                icon={UserIcon}
                required
                placeholder="Alex Rivera"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <Input
                label="Email Address"
                type="email"
                icon={Mail}
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />

              {/* Password with Live Strength Meter */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Min 8 chars, include letters & numbers"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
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

                {/* Live Password Strength Bar & Criteria */}
                {form.password.length > 0 && (
                  <div className="space-y-1.5 pt-0.5 animate-fade-in">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-slate-500">Password strength</span>
                      <span className={`font-bold ${strength.textColor}`}>
                        {strength.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            seg <= strength.score ? strength.barColor : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5 text-[11px]">
                      {[
                        { ok: strength.checks.length, label: '8+ chars' },
                        { ok: strength.checks.letter, label: 'Letter' },
                        { ok: strength.checks.number, label: 'Number' },
                        { ok: strength.checks.extra, label: 'Upper & symbol' },
                      ].map((rule) => (
                        <span
                          key={rule.label}
                          className={`inline-flex items-center gap-1 ${
                            rule.ok ? 'text-emerald-600 font-medium' : 'text-slate-400'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          {rule.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Textarea
                label="Short Bio (optional)"
                rows={2}
                placeholder="Tell us what you are learning or teaching..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />

              <Button type="submit" size="lg" className="w-full mt-1" loading={loading}>
                Create Account
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
