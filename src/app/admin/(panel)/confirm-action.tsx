"use client";

import type { ReactNode } from "react";

/** A small form button that asks first when `confirm` is given (for permanent deletes). */
export function ConfirmAction({
  action,
  fields,
  confirm,
  className,
  children,
}: {
  action: (fd: FormData) => Promise<void>;
  fields: Record<string, string>;
  confirm?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}

