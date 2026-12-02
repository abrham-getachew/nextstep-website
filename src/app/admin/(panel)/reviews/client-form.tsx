"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { describedBy, Field, Input, Select } from "@/components/ui/form";
import { addClientAction, type ClientFormState } from "../../actions";

/** Registers a client with a consultant and gives them a personal review code. */
export function ClientForm({ consultants }: { consultants: { slug: string; name: string; role: string }[] }) {
  const [state, action, pending] = useActionState<ClientFormState, FormData>(addClientAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const [copied, setCopied] = useState(false);
  const e = state?.fieldErrors ?? {};

  useEffect(() => {
    if (state?.ok) {
      toast.success(state.message);
      formRef.current?.reset();
      setCopied(false);
    }
  }, [state]);

  return (
    <div className="rounded-3xl border border-line bg-card p-6 sm:p-8">
      <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
        <KeyRound className="size-5 text-gold-600" /> Give a client a review code
      </h2>
      <p className="mt-1 text-sm text-muted">
        Register the client with the consultant they worked with. They use the code on that consultant&apos;s profile page to leave one rating and comment.
      </p>
      <form
        ref={formRef}
        noValidate
        className="mt-6 grid gap-x-5 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
        onSubmit={(ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.currentTarget);
          startTransition(() => action(fd));
        }}
      >
        <Field id="client-name" label="Client name" required error={e.name}>
          <Input id="client-name" name="name" required maxLength={80} invalid={!!e.name} aria-describedby={describedBy("client-name", e.name)} className="h-11" />
        </Field>
        <Field id="client-consultant" label="Consultant" required error={e.consultantSlug}>
          <Select
            id="client-consultant"
            name="consultantSlug"
            defaultValue=""
            required
            invalid={!!e.consultantSlug}
            aria-describedby={describedBy("client-consultant", e.consultantSlug)}
            className="h-11"
          >
            <option value="" disabled>
              Choose…
            </option>
            {consultants.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} ({c.role})
              </option>
            ))}
          </Select>
        </Field>
        <Button type="submit" variant="gold" disabled={pending} className="h-11 sm:mt-[26px]">
          {pending ? "Creating…" : "Create code"}
        </Button>
      </form>

      {!state?.ok && state?.message && !state.fieldErrors && (
        <p role="alert" className="mt-2 rounded-xl bg-red-500/10 p-3 text-sm font-medium text-red-700 dark:text-red-300">
          {state.message}
        </p>
      )}
      {state?.ok && state.code && (
        <div role="status" className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl bg-emerald-500/10 p-4 text-sm text-emerald-900 dark:text-emerald-200">
          <span>New code:</span>
          <strong className="font-mono text-lg tracking-wider">{state.code}</strong>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(state.code!);
                setCopied(true);
              } catch {
                toast.error("Couldn't copy. Select the code and copy it by hand.");
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 px-3 py-1 text-xs font-semibold hover:bg-emerald-500/10"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}
    </div>
  );
}
