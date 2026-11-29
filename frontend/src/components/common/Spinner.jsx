import { GraduationCap, Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-9 h-9',
  };
  return (
    <Loader2
      className={`animate-spin text-brand-600 ${sizes[size] || sizes.md} ${className}`}
    />
  );
}

export function FullPageSpinner({ label = 'Loading LearnSphere AI...' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F8FAFC] px-4">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-16 w-16 rounded-2xl bg-brand-500/15 animate-ping" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white shadow-md">
          <GraduationCap className="h-6 w-6" />
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Spinner size="sm" />
        <span>{label}</span>
      </div>
    </div>
  );
}
