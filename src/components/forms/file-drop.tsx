"use client";

import { FileText, CloudUpload, X } from "lucide-react";
import { useRef, useState } from "react";
import { cn, formatBytes } from "@/lib/utils";

export function FileDrop({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  describedBy,
  accept,
}: {
  id: string;
  value?: File;
  onChange: (file: File | undefined) => void;
  onBlur?: () => void;
  invalid?: boolean;
  describedBy?: string;
  accept: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  if (value) {
    return (
      <div className={cn("flex items-center gap-4 rounded-lg border bg-bg p-4", invalid ? "border-red-500/80" : "border-line")}>
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-300">
          <FileText className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{value.name}</p>
          <p className="text-xs text-muted">{formatBytes(value.size)}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            onChange(undefined);
            if (inputRef.current) inputRef.current.value = "";
          }}
          className="grid size-9 place-items-center rounded-full hover:bg-subtle"
          aria-label={`Remove ${value.name}`}
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onChange(file);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-dashed p-8 text-center transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-gold-400/30",
        drag ? "border-gold-500 bg-gold-50 dark:bg-gold-400/10" : invalid ? "border-red-500/70 bg-red-500/5" : "border-line bg-bg hover:border-navy-300",
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-subtle text-navy-700 dark:text-gold-300">
        <CloudUpload className="size-6" />
      </span>
      <span className="text-sm">
        <span className="font-semibold text-gold-600 dark:text-gold-300">Click to upload</span> or drag and drop
      </span>
      <span className="text-xs text-muted">PDF, DOC or DOCX · max 5 MB</span>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.files?.[0])}
      />
    </label>
  );
}
