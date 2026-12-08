import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  hint,
  className = '',
  id,
  required,
  ...rest
}) => {
  const areaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={areaId}
          className="block text-xs font-semibold uppercase tracking-wide text-[#57534E] dark:text-[#B5AEA5]"
        >
          {label}
          {required && <span className="ml-1 text-terracotta dark:text-terracotta-coral">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        required={required}
        className={`w-full rounded-xl border bg-surface-light px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors disabled:cursor-not-allowed disabled:bg-sand-light disabled:opacity-75 dark:bg-[#141210] dark:text-[#F5F2EC] dark:placeholder:text-[#78716C] dark:disabled:bg-sand-dark ${
          error
            ? 'border-[#DC2626] dark:border-[#F87171]'
            : 'border-stoneborder-light hover:border-[#C7BEB0] dark:border-stoneborder-dark dark:hover:border-[#49433B]'
        } ${className}`}
        {...rest}
      />
      {error && <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{error}</p>}
      {!error && hint && <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">{hint}</p>}
    </div>
  );
};
