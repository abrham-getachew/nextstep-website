"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";
import { logoutAction } from "../actions";

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      autoFocus
      className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 active:scale-[0.97] disabled:opacity-60 dark:bg-gold-400 dark:text-navy-950 dark:hover:bg-gold-300"
    >
      <LogOut className="size-4" /> {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}

/** Sign out, after a confirmation popup (Esc or a click outside cancels). */
export function SignOutButton({ user }: { user: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-subtle hover:text-fg"
      >
        <LogOut className="size-4" /> Sign out <span className="ml-auto truncate text-xs">{user}</span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="signout-title"
        aria-describedby="signout-desc"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-line bg-card p-0 text-fg shadow-2xl backdrop:bg-navy-950/50 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 sm:p-7">
          <span className="grid size-11 place-items-center rounded-full bg-gold-400/15 text-gold-700 dark:text-gold-300">
            <LogOut className="size-5" />
          </span>
          <h2 id="signout-title" className="mt-4 font-display text-xl font-semibold">
            Sign out of the admin?
          </h2>
          <p id="signout-desc" className="mt-1.5 text-sm text-muted">
            You will need your username and password to sign in again. Unsaved changes on this page will be lost.
          </p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={close} className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:border-gold-400 active:scale-[0.97]">
              Cancel
            </button>
            <form action={logoutAction}>
              <ConfirmButton />
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}
