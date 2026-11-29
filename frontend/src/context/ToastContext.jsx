import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { createContext, useCallback, useState } from 'react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', duration = 3500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error', 4500),
    info: (msg) => addToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((item) => {
          const isError = item.type === 'error';
          const isInfo = item.type === 'info';

          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-dropdown text-sm font-medium text-slate-800 animate-slide-up border-l-4 ${
                isError
                  ? 'border-l-rose-500'
                  : isInfo
                    ? 'border-l-brand-500'
                    : 'border-l-emerald-500'
              }`}
            >
              {isError ? (
                <XCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
              ) : isInfo ? (
                <Info className="w-5 h-5 shrink-0 text-brand-500 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5" />
              )}
              <span className="flex-1 leading-snug">{item.message}</span>
              <button
                onClick={() => removeToast(item.id)}
                className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
