"use client";

import { startTransition, useActionState, useRef } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, describedBy, Field, Input, Select, Textarea } from "@/components/ui/form";
import type { Job } from "@/lib/content";
import { saveJobAction, type FormState } from "../../actions";
import { FormStatus } from "../form-status";

type RoleGroup = { label: string; roles: { slug: string; title: string }[] };

export function JobForm({ job, groups }: { job?: Job; groups: RoleGroup[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveJobAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const e = state?.fieldErrors ?? {};

  return (
    <form
      ref={formRef}
      noValidate
      className="grid gap-6"
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <input type="hidden" name="id" value={job?.id ?? ""} />
      <FormStatus state={state} formRef={formRef} />

      <section className="grid gap-x-5 gap-y-1 rounded-3xl border border-line bg-card p-6 sm:grid-cols-2 sm:p-8">
        <Field id="positionSlug" label="Role" required error={e.positionSlug} hint="Applicants see this role's full job description" className="sm:col-span-2">
          <Select
            id="positionSlug"
            name="positionSlug"
            defaultValue={job?.positionSlug ?? ""}
            required
            invalid={!!e.positionSlug}
            aria-describedby={describedBy("positionSlug", e.positionSlug, "Applicants see this role's full job description")}
            className="h-11"
          >
            <option value="" disabled>
              Choose a role…
            </option>
            {groups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.roles.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </Field>
        <Field id="title" label="Custom heading" error={e.title} hint="Leave empty to use the role title" className="sm:col-span-2">
          <Input id="title" name="title" defaultValue={job?.title} maxLength={120} invalid={!!e.title} aria-describedby={describedBy("title", e.title, "hint")} className="h-11" />
        </Field>
        <Field id="openings" label="Number of openings" required error={e.openings}>
          <Input
            id="openings"
            name="openings"
            type="number"
            inputMode="numeric"
            min={1}
            max={500}
            defaultValue={job?.openings ?? 1}
            required
            invalid={!!e.openings}
            aria-describedby={describedBy("openings", e.openings)}
            className="h-11"
          />
        </Field>
        <Field id="employmentType" label="Employment type" required error={e.employmentType}>
          <Select id="employmentType" name="employmentType" defaultValue={job?.employmentType ?? "Full-time"} invalid={!!e.employmentType} className="h-11">
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
          </Select>
        </Field>
        <Field id="location" label="Location" required error={e.location}>
          <Input
            id="location"
            name="location"
            defaultValue={job?.location ?? "Addis Ababa"}
            required
            maxLength={100}
            invalid={!!e.location}
            aria-describedby={describedBy("location", e.location)}
            className="h-11"
          />
        </Field>
        <Field id="deadline" label="Application deadline" error={e.deadline} hint="Leave empty for “open until filled”. Closes automatically after this day.">
          <Input
            id="deadline"
            name="deadline"
            type="date"
            defaultValue={job?.deadline}
            invalid={!!e.deadline}
            aria-describedby={describedBy("deadline", e.deadline, "hint")}
            className="h-11"
          />
        </Field>
        <Field id="summary" label="About this vacancy" required error={e.summary} hint="What you are looking for, start date, salary range if you share it" className="sm:col-span-2">
          <Textarea
            id="summary"
            name="summary"
            defaultValue={job?.summary}
            required
            maxLength={2000}
            invalid={!!e.summary}
            aria-describedby={describedBy("summary", e.summary, "hint")}
          />
        </Field>
        <div className="sm:col-span-2">
          <Checkbox id="open" name="open" defaultChecked={job?.open ?? true} label="Published: show on the Careers page and accept applications" />
        </div>
      </section>

      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" variant="gold" size="lg" disabled={pending} className="shadow-lg shadow-navy-950/10">
          <Save className="size-4" /> {pending ? "Saving…" : job ? "Save changes" : "Post vacancy"}
        </Button>
      </div>
    </form>
  );
}
