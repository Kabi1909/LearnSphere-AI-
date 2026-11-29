export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'brand',
  trend,
}) {
  const accents = {
    brand: 'bg-brand-50 text-brand-600 ring-brand-200/70',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70',
    amber: 'bg-amber-50 text-amber-600 ring-amber-200/70',
    sky: 'bg-sky-50 text-sky-600 ring-sky-200/70',
    purple: 'bg-purple-50 text-purple-600 ring-purple-200/70',
    rose: 'bg-rose-50 text-rose-600 ring-rose-200/70',
  };

  return (
    <div className="group rounded-xl border border-slate-200/80 bg-white p-5 shadow-card transition-all duration-200 hover:shadow-card-hover hover:border-slate-300/90 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </p>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {trend && (
            <span className="text-xs font-semibold text-emerald-600">{trend}</span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1.5 text-xs text-slate-500 truncate">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div
          className={`rounded-xl p-2.5 ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 shrink-0 ${
            accents[accent] || accents.brand
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
