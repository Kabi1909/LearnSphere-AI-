import { Spinner } from './Spinner';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-semibold hover:from-brand-500 hover:to-indigo-500 shadow-[0_4px_14px_rgba(79,70,229,0.3),inset_0_1px_0_rgba(255,255,255,0.22)] hover:shadow-[0_6px_18px_rgba(79,70,229,0.4)] hover:-translate-y-[0.5px] active:translate-y-0 active:scale-[0.98] focus-visible:ring-brand-500/40',
    secondary:
      'border border-slate-300/90 bg-white text-slate-800 font-semibold shadow-xs hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700 active:scale-[0.98] focus-visible:ring-brand-500/30',
    ghost:
      'text-slate-700 font-medium hover:bg-slate-100/90 hover:text-slate-900 active:bg-slate-200/70 active:scale-[0.98] focus-visible:ring-slate-400/30',
    danger:
      'bg-gradient-to-r from-rose-600 to-red-600 text-white font-semibold hover:from-rose-500 hover:to-red-500 shadow-[0_2px_10px_rgba(225,29,72,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] active:scale-[0.98] focus-visible:ring-rose-500/40',
    success:
      'bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold hover:from-emerald-500 hover:to-teal-500 shadow-[0_2px_10px_rgba(5,150,105,0.25),inset_0_1px_0_rgba(255,255,255,0.2)] active:scale-[0.98] focus-visible:ring-emerald-500/40',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-xl',
    lg: 'px-5 py-2.5 text-sm sm:text-base rounded-xl',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus:outline-none focus-visible:ring-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none select-none ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading && <Spinner size="sm" className="text-current" />}
      {children}
    </button>
  );
}
