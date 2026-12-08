import React, { useEffect } from 'react';
import { CloseCrossIcon } from '../icons/CustomIcons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-3xl border border-stoneborder-light bg-surface-light shadow-modal dark:border-stoneborder-dark dark:bg-surface-dark ${maxWidthClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-stoneborder-light px-6 py-4 dark:border-stoneborder-dark">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1C1917] dark:text-[#F5F2EC]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A8A29E]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stoneborder-light bg-sand-light p-2 text-[#57534E] transition-colors hover:text-[#1C1917] dark:border-stoneborder-dark dark:bg-sand-dark dark:text-[#B5AEA5] dark:hover:text-[#F5F2EC]"
            aria-label="Close modal"
          >
            <CloseCrossIcon size={16} />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
};
