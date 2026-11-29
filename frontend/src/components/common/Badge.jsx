export function Badge({ children, color = 'slate', dot = false, className = '' }) {
  const colors = {
    slate: 'bg-slate-100/90 text-slate-700 ring-slate-200/80',
    brand: 'bg-brand-50 text-brand-700 ring-brand-200/80',
    emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
    amber: 'bg-amber-50 text-amber-700 ring-amber-200/80',
    rose: 'bg-rose-50 text-rose-700 ring-rose-200/80',
    purple: 'bg-purple-50 text-purple-700 ring-purple-200/80',
    sky: 'bg-sky-50 text-sky-700 ring-sky-200/80',
  };

  const dotColors = {
    slate: 'bg-slate-500',
    brand: 'bg-brand-600',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
    purple: 'bg-purple-500',
    sky: 'bg-sky-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${
        colors[color] || colors.slate
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotColors[color] || dotColors.slate}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
