import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/logo";
import { authConfigured, getSession } from "@/lib/server/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <div className="grid min-h-dvh place-items-center bg-subtle px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <LogoMark className="size-14" />
          <div>
            <h1 className="font-display text-2xl font-semibold">NextStep admin</h1>
            <p className="mt-1 text-sm text-muted">Sign in to manage the website.</p>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-card p-6 shadow-lg shadow-navy-950/5 sm:p-8">
          {authConfigured() ? (
            <LoginForm />
          ) : (
            <p className="text-sm text-muted">
              Admin login is not set up yet. Add <code className="font-mono text-fg">ADMIN_USERNAME</code>, <code className="font-mono text-fg">ADMIN_PASSWORD</code> and{" "}
              <code className="font-mono text-fg">AUTH_SECRET</code> to the environment variables, then redeploy.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
