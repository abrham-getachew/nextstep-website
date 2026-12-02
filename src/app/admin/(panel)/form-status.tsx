"use client";

import { useEffect, useRef } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { toast } from "sonner";
import type { FormState } from "../actions";

/** Shows the result of a save inline, plus a toast for success. Moves focus to the first invalid field. */
export function FormStatus({ state, formRef }: { state: FormState; formRef: React.RefObject<HTMLFormElement | null> }) {
  const last = useRef<FormState>(null);
  useEffect(() => {
    if (!state || state === last.current) return;
    last.current = state;
    if (state.ok && state.message) toast.success(state.message);
    const firstBad = state.fieldErrors && Object.keys(state.fieldErrors)[0];
    if (firstBad) formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
  }, [state, formRef]);

  if (!state?.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={
        state.ok
          ? "flex items-start gap-2 rounded-xl bg-emerald-500/10 p-3 text-sm font-medium text-emerald-800 dark:text-emerald-300"
          : "flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-sm font-medium text-red-700 dark:text-red-300"
      }
    >
      {state.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0" /> : <CircleAlert className="mt-0.5 size-4 shrink-0" />}
      {state.message}
    </p>
  );
}
