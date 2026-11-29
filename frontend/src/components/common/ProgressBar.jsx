export function ProgressBar({
  value = 0,
  showLabel = true,
  label = 'Progress',
  size = 'md',
}) {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));
  const heights = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
          <span>{label}</span>
          <span className="font-semibold text-slate-800 tabular-nums">{clamped}%</span>
        </div>
      )}
      <div
        className={`w-full rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/60 overflow-hidden ${
          heights[size] || heights.md
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            clamped === 100
              ? 'bg-gradient-to-r from-emerald-500 to-emerald-600'
              : 'bg-gradient-to-r from-brand-500 to-indigo-600'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
