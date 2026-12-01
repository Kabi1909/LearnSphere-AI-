import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className={`group relative inline-flex h-8 w-[58px] shrink-0 items-center rounded-full border p-1 transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/35 ${
        isDark
          ? 'border-brand-500/40 bg-slate-800/90 hover:border-brand-400/60 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45),0_0_12px_rgba(99,102,241,0.2)]'
          : 'border-slate-200/90 bg-slate-100 hover:border-slate-300 shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]'
      } ${className}`}
    >
      <span className="pointer-events-none flex w-full items-center justify-between px-1">
        <Sun
          className={`h-3.5 w-3.5 transition-opacity duration-200 ${
            isDark ? 'text-slate-400 opacity-60' : 'text-amber-500 opacity-0'
          }`}
        />
        <Moon
          className={`h-3.5 w-3.5 transition-opacity duration-200 ${
            isDark ? 'text-brand-300 opacity-0' : 'text-slate-400 opacity-75'
          }`}
        />
      </span>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1 flex h-6 w-6 items-center justify-center rounded-full shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isDark
            ? 'translate-x-[26px] bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-brand-500/30'
            : 'translate-x-0 bg-white text-amber-500 ring-1 ring-slate-200/70'
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5" />
        ) : (
          <Sun className="h-3.5 w-3.5" />
        )}
      </span>
    </button>
  );
}
