"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, Eye, EyeOff, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describedBy, Field, Input } from "@/components/ui/form";
import { loginAction, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, null);
  const [show, setShow] = useState(false);
  const errors = state?.fieldErrors ?? {};

  return (
    <form
      className="grid gap-2"
      noValidate
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      {state?.message && (
        <p role="alert" className="mb-2 flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-sm font-medium text-red-700 dark:text-red-300">
          <CircleAlert className="mt-0.5 size-4 shrink-0" /> {state.message}
        </p>
      )}
      <Field id="username" label="Username" required error={errors.username}>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={100}
          invalid={!!errors.username}
          aria-describedby={describedBy("username", errors.username)}
          className="h-12"
        />
      </Field>
      <Field id="password" label="Password" required error={errors.password}>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={200}
            invalid={!!errors.password}
            aria-describedby={describedBy("password", errors.password)}
            className="h-12 pr-12"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-subtle hover:text-fg"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>
      <Button type="submit" variant="gold" size="lg" disabled={pending} className="mt-2 w-full">
        <LogIn className="size-4" /> {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
