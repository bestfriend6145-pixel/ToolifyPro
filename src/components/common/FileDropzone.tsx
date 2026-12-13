import { Upload } from 'lucide-react';
import React, { useId, useRef, useState } from 'react';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void;
  title: string;
  subtitle: string;
  buttonLabel?: string;
}

export function FileDropzone({
  accept,
  multiple = false,
  onFilesSelected,
  title,
  subtitle,
  buttonLabel = 'Choose File',
}: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onFilesSelected(Array.from(fileList));
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-150 ${
        isDragging
          ? 'border-purple-600 bg-purple-50/70 dark:border-purple-400 dark:bg-purple-950/30'
          : 'border-sky-200 bg-sky-50/50 hover:border-purple-400 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-purple-500'
      }`}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-purple-700 shadow-xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-purple-300 dark:ring-slate-700">
        <Upload className="h-5 w-5" aria-hidden="true" />
      </div>

      <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleFiles(e.target.files)}
        className="sr-only"
      />

      <label
        htmlFor={inputId}
        className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-lg bg-purple-700 px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-purple-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:bg-purple-600 dark:hover:bg-purple-500"
      >
        {buttonLabel}
      </label>
    </div>
  );
}
