import { useReveal } from './Reveal';

const ACCENT_STYLES = {
  brand: {
    topBorder: 'border-t-[3px] border-t-brand-500',
    glow: 'bg-brand-500/10',
    iconBg: 'bg-gradient-to-br from-brand-50 to-indigo-50 text-brand-600 ring-brand-200/80',
    innerRing: 'ring-brand-100/80',
  },
  emerald: {
    topBorder: 'border-t-[3px] border-t-emerald-500',
    glow: 'bg-emerald-500/10',
    iconBg: 'bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600 ring-emerald-200/80',
    innerRing: 'ring-emerald-100/80',
  },
  amber: {
    topBorder: 'border-t-[3px] border-t-amber-500',
    glow: 'bg-amber-500/10',
    iconBg: 'bg-gradient-to-br from-amber-50 to-orange-50 text-amber-600 ring-amber-200/80',
    innerRing: 'ring-amber-100/80',
  },
  sky: {
    topBorder: 'border-t-[3px] border-t-sky-500',
    glow: 'bg-sky-500/10',
    iconBg: 'bg-gradient-to-br from-sky-50 to-cyan-50 text-sky-600 ring-sky-200/80',
    innerRing: 'ring-sky-100/80',
  },
  purple: {
    topBorder: 'border-t-[3px] border-t-purple-500',
    glow: 'bg-purple-500/10',
    iconBg: 'bg-gradient-to-br from-purple-50 to-fuchsia-50 text-purple-600 ring-purple-200/80',
    innerRing: 'ring-purple-100/80',
  },
  rose: {
    topBorder: 'border-t-[3px] border-t-rose-500',
    glow: 'bg-rose-500/10',
    iconBg: 'bg-gradient-to-br from-rose-50 to-pink-50 text-rose-600 ring-rose-200/80',
    innerRing: 'ring-rose-100/80',
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'brand',
  trend,
}) {
  const palette = ACCENT_STYLES[accent] || ACCENT_STYLES.brand;
  const motion = useReveal();
  const isNegativeTrend =
    typeof trend === 'string' && trend.trim().startsWith('-');

  return (
    <div
      ref={motion.ref}
      style={motion.style}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/95 bg-white p-5 shadow-xs transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-brand-300/80 hover:shadow-[0_10px_24px_-8px_rgba(79,70,229,0.12)] flex items-start justify-between gap-4 ${palette.topBorder} ${motion.className}`}
    >
      <div
        className={`pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full blur-2xl opacity-75 transition-opacity duration-300 group-hover:opacity-100 ${palette.glow}`}
      />
      <div className="relative min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {title}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          {trend && (
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ring-1 ring-inset ${
                isNegativeTrend
                  ? 'bg-rose-50 text-rose-700 ring-rose-200/80'
                  : 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1.5 text-xs font-medium text-slate-600 truncate">
            {subtitle}
          </p>
        )}
      </div>
      {Icon && (
        <div
          className={`relative rounded-xl p-1 ring-1 ring-inset transition-transform duration-300 ease-out group-hover:scale-105 shrink-0 ${palette.iconBg}`}
        >
          <div className={`rounded-lg p-2 bg-white/75 ring-1 ring-inset ${palette.innerRing}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      )}
    </div>
  );
}
