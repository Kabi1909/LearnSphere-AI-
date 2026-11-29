export function Card({
  children,
  className = '',
  padding = true,
  hover = false,
  ...props
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-white shadow-card ${
        hover ? 'transition-all duration-200 hover:shadow-card-hover hover:border-slate-300/90' : ''
      } ${padding ? 'p-5 sm:p-6' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
