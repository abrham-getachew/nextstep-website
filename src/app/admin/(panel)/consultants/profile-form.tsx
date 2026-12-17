"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { ImageUp, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, describedBy, Field, Input, Select, Textarea } from "@/components/ui/form";
import { PHOTO_MAX_BYTES } from "@/lib/admin-validations";
import { managementRoles, type Profile } from "@/lib/content";
import { subjectCategories, subjects } from "@/lib/data";
import { saveProfileAction, type FormState } from "../../actions";
import { FormStatus } from "../form-status";

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-card p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-6 grid gap-x-5 gap-y-1">{children}</div>
    </section>
  );
}

export function ProfileForm({
  profile,
  taken,
  defaultRole,
  reviewCount = 0,
}: {
  profile?: Profile;
  /** Roles held by other people: role slug and the person's name. */
  taken: { slug: string; name: string }[];
  defaultRole?: string;
  /** Reviews this person already has: consultations can't be fewer. */
  reviewCount?: number;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProfileAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const e = { ...(state?.fieldErrors ?? {}) };

  const [showStats, setShowStats] = useState(!!profile?.stats);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string>();
  const [removePhoto, setRemovePhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  if (photoError) e.photo = photoError;

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const pickPhoto = (file: File | undefined) => {
    setPhotoError(undefined);
    if (!file) return setPreview(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError("Use a JPG, PNG or WebP image");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setPhotoError("Photo must be 3 MB or smaller");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setRemovePhoto(false);
    setPreview(URL.createObjectURL(file));
  };

  const shownPhoto = preview ?? (removePhoto ? null : profile?.photo);
  const takenBy = new Map(taken.map((t) => [t.slug, t.name]));

  return (
    <form
      ref={formRef}
      noValidate
      className="grid gap-6"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (photoError) return;
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <input type="hidden" name="originalSlug" value={profile?.slug ?? ""} />
      <FormStatus state={state} formRef={formRef} />

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <Card title="Photo" description="Portrait, JPG/PNG/WebP, up to 3 MB.">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-subtle">
            {shownPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shownPhoto} alt="" className="size-full object-cover object-top" />
            ) : (
              <div className="grid size-full place-items-center text-sm text-muted">No photo</div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-gold-400 focus-within:ring-4 focus-within:ring-gold-400/30">
              <ImageUp className="size-4" /> {shownPhoto ? "Replace" : "Upload"}
              <input
                ref={fileRef}
                type="file"
                name="photo"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                aria-describedby={e.photo ? "photo-error" : undefined}
                onChange={(ev) => pickPhoto(ev.target.files?.[0])}
              />
            </label>
            {shownPhoto && (
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  if (fileRef.current) fileRef.current.value = "";
                  setRemovePhoto(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-subtle hover:text-fg"
              >
                <X className="size-4" /> Remove
              </button>
            )}
          </div>
          <input type="hidden" name="removePhoto" value={removePhoto ? "on" : ""} />
          {e.photo && (
            <p id="photo-error" role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
              {e.photo}
            </p>
          )}
        </Card>

        <Card title="Details">
          <Field id="name" label="Full name" required error={e.name}>
            <Input id="name" name="name" defaultValue={profile?.name} required maxLength={80} invalid={!!e.name} aria-describedby={describedBy("name", e.name)} className="h-11" />
          </Field>
          <Field id="positionSlug" label="Main role" required error={e.positionSlug} hint="A subject consultant or a management role. One person per role.">
            <Select
              id="positionSlug"
              name="positionSlug"
              defaultValue={profile?.positionSlug ?? defaultRole ?? ""}
              required
              invalid={!!e.positionSlug}
              aria-describedby={describedBy("positionSlug", e.positionSlug, "A subject consultant or a management role. One person per role.")}
              className="h-11"
            >
              <option value="" disabled>
                Choose a role…
              </option>
              <optgroup label="Management">
                {managementRoles.map((r) => (
                  <option key={r.slug} value={r.slug} disabled={takenBy.has(r.slug)}>
                    {r.title}
                    {takenBy.has(r.slug) ? ` (${takenBy.get(r.slug)})` : ""}
                  </option>
                ))}
              </optgroup>
              {subjectCategories.map((cat) => (
                <optgroup key={cat} label={`Subject consultant: ${cat}`}>
                  {subjects
                    .filter((s) => s.category === cat)
                    .map((s) => (
                      <option key={s.slug} value={s.slug} disabled={takenBy.has(s.slug)}>
                        {s.name}
                        {takenBy.has(s.slug) ? ` (${takenBy.get(s.slug)})` : ""}
                      </option>
                    ))}
                </optgroup>
              ))}
            </Select>
          </Field>
          <Field id="extraRole" label="Also holds a management role" error={e.extraRole} hint="e.g. a subject consultant who is also the Managing Director">
            <Select
              id="extraRole"
              name="extraRole"
              defaultValue={profile?.alsoHolds?.[0] ?? ""}
              invalid={!!e.extraRole}
              aria-describedby={describedBy("extraRole", e.extraRole, "e.g. a subject consultant who is also the Managing Director")}
              className="h-11"
            >
              <option value="">None</option>
              {managementRoles.map((r) => (
                <option key={r.slug} value={r.slug} disabled={takenBy.has(r.slug)}>
                  {r.title}
                  {takenBy.has(r.slug) ? ` (${takenBy.get(r.slug)})` : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="bio" label="About" required error={e.bio} hint="Leave an empty line between paragraphs">
            <Textarea id="bio" name="bio" defaultValue={profile?.bio.join("\n\n")} required maxLength={3000} invalid={!!e.bio} aria-describedby={describedBy("bio", e.bio, "Leave an empty line between paragraphs")} />
          </Field>
          <Field id="qualifications" label="Qualifications" error={e.qualifications} hint="One per line, highest first">
            <Textarea
              id="qualifications"
              name="qualifications"
              defaultValue={profile?.qualifications?.join("\n")}
              invalid={!!e.qualifications}
              aria-describedby={describedBy("qualifications", e.qualifications, "One per line, highest first")}
              className="min-h-24"
            />
          </Field>
          <Field id="helpsWith" label="How they can help" required error={e.helpsWith} hint="One item per line, up to 12">
            <Textarea id="helpsWith" name="helpsWith" defaultValue={profile?.helpsWith.join("\n")} required invalid={!!e.helpsWith} aria-describedby={describedBy("helpsWith", e.helpsWith, "One item per line, up to 12")} />
          </Field>
          <Field id="worksWith" label="Works with" error={e.worksWith} hint="One per line, e.g. Schools, Parents and students">
            <Textarea
              id="worksWith"
              name="worksWith"
              defaultValue={profile?.worksWith.join("\n")}
              invalid={!!e.worksWith}
              aria-describedby={describedBy("worksWith", e.worksWith, "One per line, e.g. Schools, Parents and students")}
              className="min-h-24"
            />
          </Field>
        </Card>
      </div>

      <Card
        title="Profile stats"
        description="The star rating is worked out from real client reviews (see Clients & reviews). Only the number of consultations is entered here."
      >
        <Checkbox id="showStats" name="showStats" checked={showStats} onChange={(ev) => setShowStats(ev.target.checked)} label="Show the number of consultations given" />
        {showStats && (
          <div className="mt-4 grid gap-x-5 sm:grid-cols-3">
            <Field
              id="consultations"
              label="Consultations given"
              required
              error={e.consultations}
              hint={reviewCount ? `At least ${reviewCount} (the number of reviews)` : "Real figure only"}
            >
              <Input
                id="consultations"
                name="consultations"
                type="number"
                inputMode="numeric"
                min={reviewCount}
                step={1}
                defaultValue={profile?.stats?.consultations}
                invalid={!!e.consultations}
                aria-describedby={describedBy("consultations", e.consultations, "hint")}
                className="h-11"
              />
            </Field>
          </div>
        )}
      </Card>

      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" variant="gold" size="lg" disabled={pending} className="shadow-lg shadow-navy-950/10">
          <Save className="size-4" /> {pending ? "Saving…" : profile ? "Save changes" : "Add person"}
        </Button>
      </div>
    </form>
  );
}
