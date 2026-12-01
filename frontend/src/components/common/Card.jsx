import { useReveal } from './Reveal';

const VARIANT_CLASSES = {
  default: 'border border-slate-200/85 bg-white',
  gradient:
    'border border-slate-200/80 bg-gradient-to-br from-white via-white to-slate-50/90',
  glass:
    'border border-white/70 bg-white/85 backdrop-blur-md',
};

const ACCENT_CLASSES = {
  brand: 'border-t-[3px] border-t-brand-500',
  emerald: 'border-t-[3px] border-t-emerald-500',
  purple: 'border-t-[3px] border-t-purple-500',
  sky: 'border-t-[3px] border-t-sky-500',
  amber: 'border-t-[3px] border-t-amber-500',
};

export function Card({
  children,
  className = '',
  padding = true,
  hover = false,
  variant = 'default',
  accent,
  reveal = true,
  revealDelay,
  style,
  ...props
}) {
  const motion = useReveal({ delay: revealDelay, enabled: reveal });

  return (
    <div
      ref={motion.ref}
      style={{ ...motion.style, ...style }}
      className={`rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default
      } ${accent ? ACCENT_CLASSES[accent] || '' : ''} ${
        hover
          ? 'transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand-300/80 hover:shadow-[0_12px_28px_-8px_rgba(79,70,229,0.14)]'
          : ''
      } ${padding ? 'p-5 sm:p-6' : ''} ${motion.className} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
