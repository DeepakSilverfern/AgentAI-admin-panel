'use client';

import { useId, useState, type DragEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface FileUploadProps {
  label: ReactNode;
  /** input accept attribute, e.g. ".txt,.md,.docx,.pdf". */
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Called with the chosen or dropped files. */
  onFiles: (files: File[]) => void;
  /** Status line under the input, e.g. "Opening Pet_Policy.pdf…". */
  status?: ReactNode;
  children?: ReactNode;
}

/** Dashed drop zone with a native file input (keyboard and screen-reader friendly). */
export function FileUpload({ label, accept, multiple, disabled, onFiles, status, children }: FileUploadProps) {
  const id = useId();
  const [dragging, setDragging] = useState(false);

  const accepts = (file: File) => {
    if (!accept) return true;
    const name = file.name.toLowerCase();
    return accept.split(',').some((rule) => {
      const r = rule.trim().toLowerCase();
      if (r.startsWith('.')) return name.endsWith(r);
      if (r.endsWith('/*')) return file.type.startsWith(r.slice(0, -1));
      return file.type === r;
    });
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files).filter(accepts);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };

  return (
    <div
      data-dragging={dragging || undefined}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        'rounded-inner border-[1.5px] border-dashed bg-[color-mix(in_srgb,var(--primary-soft)_45%,transparent)] p-4',
        dragging ? 'border-primary' : 'border-primary-line',
        disabled && 'opacity-45',
      )}
    >
      <label htmlFor={id} className="mb-1.5 block font-mono text-[11px] font-medium uppercase leading-[1.3] tracking-[0.06em] text-muted">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(files);
          e.target.value = '';
        }}
        className="w-full rounded-control border border-input-border bg-input px-2.5 py-2 text-ui text-ink file:me-2.5 file:rounded-btn-sm file:border file:border-solid file:border-btn-border file:bg-btn file:px-2.5 file:py-1 file:text-small file:font-semibold file:text-ink"
      />
      {status && (
        <p className="mt-1.5 text-small text-muted" aria-live="polite">
          {status}
        </p>
      )}
      {children}
    </div>
  );
}
