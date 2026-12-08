import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckSealIcon, CloseCrossIcon, RejectNoteIcon, SparkNoteIcon } from '../icons/CustomIcons';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (title: string, description?: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, tone: ToastTone = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((item) => {
          const toneStyle =
            item.tone === 'success'
              ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D] dark:border-[#1E5D38] dark:bg-[#102E1D] dark:text-[#DCFCE7]'
              : item.tone === 'error'
                ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#7F1D1D] dark:border-[#702222] dark:bg-[#381414] dark:text-[#FEE2E2]'
                : 'border-stoneborder-light bg-surface-light text-[#1C1917] dark:border-stoneborder-dark dark:bg-surface-dark dark:text-[#F5F2EC]';

          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-card ${toneStyle}`}
            >
              <div className="mt-0.5 shrink-0">
                {item.tone === 'success' ? (
                  <CheckSealIcon size={18} />
                ) : item.tone === 'error' ? (
                  <RejectNoteIcon size={18} />
                ) : (
                  <SparkNoteIcon size={18} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{item.title}</p>
                {item.description && <p className="mt-0.5 text-xs opacity-85">{item.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-lg p-1 opacity-70 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <CloseCrossIcon size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
