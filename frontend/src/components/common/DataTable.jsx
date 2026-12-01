import { useReveal } from './Reveal';

export function TableContainer({
  children,
  className = '',
  reveal = true,
  revealDelay,
}) {
  const {
    ref,
    className: revealClassName,
    style: revealStyle,
  } = useReveal({
    delay: revealDelay,
    enabled: reveal,
  });

  return (
    <div
      ref={ref}
      style={revealStyle}
      className={`rounded-xl border border-slate-200/80 bg-white shadow-card overflow-hidden ${revealClassName} ${className}`}
    >
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export function Table({ children, className = '' }) {
  return <table className={`saas-table ${className}`}>{children}</table>;
}

export function TableHead({ children, className = '' }) {
  return <thead className={className}>{children}</thead>;
}

export function TableBody({ children, className = '' }) {
  return <tbody className={className}>{children}</tbody>;
}

export function TableRow({ children, className = '', ...props }) {
  return (
    <tr className={className} {...props}>
      {children}
    </tr>
  );
}

export function TableHeaderCell({ children, align = 'left', className = '' }) {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';
  return <th className={`${alignClass} ${className}`}>{children}</th>;
}

export function TableCell({ children, align = 'left', className = '' }) {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';
  return <td className={`${alignClass} ${className}`}>{children}</td>;
}
