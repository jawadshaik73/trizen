import React, { useRef, useState } from 'react';
import { UploadTrayIcon } from '../icons/CustomIcons';

interface FileDropzoneProps {
  accept: string;
  maxSizeLabel: string;
  title: string;
  subtitle: string;
  disabled?: boolean;
  onFileSelected: (file: File) => void;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  accept,
  maxSizeLabel,
  title,
  subtitle,
  disabled = false,
  onFileSelected,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || disabled) return;
    onFileSelected(files[0]);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors ${disabled
        ? 'cursor-not-allowed border-stoneborder-light bg-sand-light/60 opacity-60 dark:border-stoneborder-dark dark:bg-sand-dark/60'
        : isDragging
          ? 'border-spruce bg-spruce-soft/70 dark:border-spruce-mint dark:bg-[#15332B]'
          : 'border-stoneborder-light bg-sand-light/40 hover:border-spruce dark:border-stoneborder-dark dark:bg-sand-dark/40 dark:hover:border-spruce-mint'
        }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-spruce-soft text-spruce dark:bg-[#15332B] dark:text-[#7CE0C3]">
        <UploadTrayIcon size={22} />
      </div>
      <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F2EC]">{title}</p>
      <p className="mt-1 text-xs text-[#57534E] dark:text-[#A8A29E]">{subtitle}</p>
      <span className="mt-2.5 inline-flex rounded-full bg-surface-light px-3 py-1 text-[11px] font-semibold text-[#57534E] border border-stoneborder-light dark:bg-surface-dark dark:text-[#B5AEA5] dark:border-stoneborder-dark">
        {maxSizeLabel}
      </span>
    </div>
  );
};
