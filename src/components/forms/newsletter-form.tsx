"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/app/actions";
import { newsletterSchema, type NewsletterInput } from "@/lib/validations";
import { Honeypot } from "../ui/form";

export function NewsletterForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({ resolver: zodResolver(newsletterSchema), defaultValues: { email: "", website: "" } });

  const onSubmit = handleSubmit(async (values) => {
    const fd = new FormData();
    fd.set("email", values.email);
    fd.set("website", values.website ?? "");
    const res = await subscribeNewsletter(fd);
    if (res.ok) {
      toast.success(res.message);
      reset();
    } else {
      if (res.fieldErrors?.email) setError("email", { message: res.fieldErrors.email });
      else toast.error(res.message);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="relative w-full max-w-md">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex rounded-full border border-white/15 bg-white/5 p-1.5 focus-within:border-gold-400">
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="you@school.edu.et"
          aria-invalid={!!errors.email || undefined}
          aria-describedby={errors.email ? "newsletter-error" : undefined}
          className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/40"
          {...register("email")}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gold-400 px-4 text-sm font-semibold text-navy-950 transition hover:bg-gold-300 disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
          Subscribe
        </button>
      </div>
      <Honeypot {...register("website")} />
      {errors.email && (
        <p id="newsletter-error" role="alert" className="mt-2 pl-4 text-xs text-red-300">
          {errors.email.message}
        </p>
      )}
    </form>
  );
}
