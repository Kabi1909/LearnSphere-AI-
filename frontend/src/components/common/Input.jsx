export function Input({ label, error, hint, icon: Icon, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-slate-700">{label}</label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-4 ${
            Icon ? 'pl-9' : ''
          } ${
            error
              ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/15'
              : 'border-slate-200/90 bg-white hover:border-slate-300 focus:border-brand-500 focus:ring-brand-500/15'
          } ${className}`}
          {...props}
        />
      </div>
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function Select({ label, error, hint, children, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-slate-700">{label}</label>
      )}
      <select
        className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-white transition-all duration-150 focus:outline-none focus:ring-4 ${
          error
            ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
            : 'border-slate-200/90 hover:border-slate-300 focus:border-brand-500 focus:ring-brand-500/15'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, className = '', rows = 4, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-slate-700">{label}</label>
      )}
      <textarea
        rows={rows}
        className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-4 ${
          error
            ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/15'
            : 'border-slate-200/90 bg-white hover:border-slate-300 focus:border-brand-500 focus:ring-brand-500/15'
        } ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
