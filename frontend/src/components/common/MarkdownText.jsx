// Safe lightweight Markdown renderer (no raw HTML injection)
function formatInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-brand-700"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function MarkdownText({ content = '', className = '' }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let inCodeBlock = false;
  let codeLines = [];

  lines.forEach((line, index) => {
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        elements.push(
          <pre
            key={`code-${index}`}
            className="my-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100 font-mono"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      return;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      elements.push(<div key={`sp-${index}`} className="h-2" />);
    } else if (trimmed.startsWith('### ')) {
      elements.push(
        <h4 key={index} className="mt-3 mb-1 text-base font-bold text-slate-900">
          {formatInline(trimmed.slice(4))}
        </h4>
      );
    } else if (trimmed.startsWith('## ')) {
      elements.push(
        <h3 key={index} className="mt-4 mb-1.5 text-lg font-bold text-slate-900">
          {formatInline(trimmed.slice(3))}
        </h3>
      );
    } else if (trimmed.startsWith('> ')) {
      elements.push(
        <blockquote
          key={index}
          className="my-1.5 border-l-4 border-brand-300 bg-brand-50/50 px-3 py-1.5 text-xs text-slate-600 italic rounded-r"
        >
          {formatInline(trimmed.slice(2))}
        </blockquote>
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <li key={index} className="ml-5 list-disc text-sm leading-relaxed text-slate-700">
          {formatInline(trimmed.slice(2))}
        </li>
      );
    } else if (/^\d+\.\s/.test(trimmed)) {
      elements.push(
        <li key={index} className="ml-5 list-decimal text-sm leading-relaxed text-slate-700">
          {formatInline(trimmed.replace(/^\d+\.\s/, ''))}
        </li>
      );
    } else {
      elements.push(
        <p key={index} className="text-sm leading-relaxed text-slate-700">
          {formatInline(line)}
        </p>
      );
    }
  });

  return <div className={`space-y-0.5 ${className}`}>{elements}</div>;
}
