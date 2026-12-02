"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Send, Star } from "lucide-react";
import { toast } from "sonner";
import { submitReview } from "@/app/actions";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { describedBy, Field, Input, Textarea } from "./ui/form";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** Clients rate a consultant with the personal review code the office gave them. */
export function ReviewForm({ consultantSlug, consultantName }: { consultantSlug: string; consultantName: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string>();

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    fd.set("rating", rating ? String(rating) : "");
    start(async () => {
      const res = await submitReview(fd);
      setErrors(res.fieldErrors ?? {});
      if (!res.ok) {
        setMessage(res.fieldErrors ? undefined : res.message);
        const first = res.fieldErrors && Object.keys(res.fieldErrors)[0];
        if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
      }
      setMessage(undefined);
      toast.success(res.message);
      formRef.current?.reset();
      setRating(0);
      setComment("");
      router.refresh();
    });
  };

  const shown = hover || rating;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-1 rounded-3xl border border-line bg-card p-6 sm:p-8">
      <h3 className="font-display text-xl font-semibold">Rate {consultantName.split(" ")[0]}</h3>
      <p className="mb-4 text-sm text-muted">
        For clients only. After your consultation, our office gives you a personal review code. Each code can leave one review (sending again updates it).
      </p>
      <input type="hidden" name="consultantSlug" value={consultantSlug} />

      <Field id="code" label="Your review code" required error={errors.code} hint="e.g. NS-7K4Q2M">
        <div className="relative">
          <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <Input
            id="code"
            name="code"
            required
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            placeholder="NS-XXXXXX"
            invalid={!!errors.code}
            aria-describedby={describedBy("code", errors.code, "e.g. NS-7K4Q2M")}
            className="h-11 pl-10 font-mono uppercase"
          />
        </div>
      </Field>

      <fieldset className="flex flex-col gap-1.5 pb-5">
        <legend className="mb-1.5 text-sm font-semibold">
          Rating<span className="ml-0.5 text-gold-600" aria-hidden>*</span>
        </legend>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-md p-0.5 focus-within:ring-4 focus-within:ring-gold-400/30" onMouseEnter={() => setHover(n)}>
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
                aria-label={`${n} star${n === 1 ? "" : "s"}: ${LABELS[n]}`}
              />
              <Star className={cn("size-8 transition-colors", n <= shown ? "fill-gold-400 text-gold-400" : "text-line")} aria-hidden />
            </label>
          ))}
          <span className="ml-2 text-sm text-muted" aria-hidden>
            {shown ? LABELS[shown] : "Choose 1 to 5 stars"}
          </span>
        </div>
        {errors.rating && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <Field id="comment" label="Your comment" required error={errors.comment} counter={{ value: comment.length, max: 1000, min: 10 }}>
        <Textarea
          id="comment"
          name="comment"
          required
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={`How did ${consultantName.split(" ")[0]} help you?`}
          invalid={!!errors.comment}
          aria-describedby={describedBy("comment", errors.comment)}
          className="min-h-28"
        />
      </Field>

      {message && (
        <p role="alert" className="mb-3 rounded-xl bg-red-500/10 p-3 text-sm font-medium text-red-700 dark:text-red-300">
          {message}
        </p>
      )}
      <div>
        <Button type="submit" variant="gold" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {pending ? "Sending…" : "Publish review"}
        </Button>
      </div>
    </form>
  );
}
