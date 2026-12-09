import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertIcon, CheckCircleIcon, CloseIcon, XCircleIcon } from '../components/Icons';

const ToastContext = createContext(null);

const styles = {
  success: ['border-success-200 bg-white', 'text-success-600', CheckCircleIcon],
  error: ['border-danger-200 bg-white', 'text-danger-600', XCircleIcon],
  info: ['border-ink-200 bg-white', 'text-brand-600', AlertIcon],
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((current) => [...current, { id, message, type }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      toast: push,
      success: (message) => push(message, 'success'),
      error: (message) => push(message, 'error'),
      info: (message) => push(message, 'info'),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-4 sm:items-end">
        {toasts.map((item) => {
          const [shell, iconColor, Icon] = styles[item.type] || styles.info;
          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex w-full max-w-sm animate-slide-up items-start gap-3 rounded-2xl border px-4 py-3 shadow-pop ${shell}`}
            >
              <span className={`mt-0.5 shrink-0 ${iconColor}`}>
                <Icon size={18} />
              </span>
              <p className="flex-1 text-sm font-medium text-ink-800">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="shrink-0 text-ink-300 transition hover:text-ink-600"
                aria-label="Dismiss"
              >
                <CloseIcon size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}