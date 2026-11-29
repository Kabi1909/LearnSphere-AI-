export function ProgressBar({ value = 0, showLabel = true, size = 'md' }) {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));
  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
          <span>Progress</span>
          <span>{clamped}%</span>
        </div>
      )}
      <div className={`w-full rounded-full bg-slate-100 overflow-hidden ${heights[size] || heights.md}`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            clamped === 100 ? 'bg-emerald-500' : 'bg-brand-600'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
