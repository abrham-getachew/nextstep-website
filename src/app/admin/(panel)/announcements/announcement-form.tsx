"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { ImageUp, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, describedBy, Field, Input, Textarea } from "@/components/ui/form";
import { PHOTO_MAX_BYTES } from "@/lib/admin-validations";
import type { Announcement } from "@/lib/content";
import { saveAnnouncementAction, type FormState } from "../../actions";
import { FormStatus } from "../form-status";

export function AnnouncementForm({ item }: { item?: Announcement }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveAnnouncementAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string>();
  const [removePhoto, setRemovePhoto] = useState(false);
  const e: Record<string, string> = { ...state?.fieldErrors };
  if (photoError) e.photo = photoError;

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const pickPhoto = (file: File | undefined) => {
    setPhotoError(undefined);
    if (!file) return setPreview(null);
    const problem = !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      ? "Use a JPG, PNG or WebP image"
      : file.size > PHOTO_MAX_BYTES
        ? "Photo must be 3 MB or smaller"
        : undefined;
    if (problem) {
      setPhotoError(problem);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setRemovePhoto(false);
    setPreview(URL.createObjectURL(file));
  };
  const shownPhoto = preview ?? (removePhoto ? null : item?.photo);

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
      <input type="hidden" name="id" value={item?.id ?? ""} />
      {removePhoto && <input type="hidden" name="removePhoto" value="on" />}
      <FormStatus state={state} formRef={formRef} />

      <section className="grid gap-x-5 gap-y-1 rounded-3xl border border-line bg-card p-6 sm:grid-cols-2 sm:p-8">
        <Field id="title" label="Title" required error={e.title} className="sm:col-span-2">
          <Input id="title" name="title" defaultValue={item?.title} required maxLength={140} invalid={!!e.title} aria-describedby={describedBy("title", e.title)} className="h-11" />
        </Field>
        <Field id="body" label="Announcement" required error={e.body} hint="Leave an empty line between paragraphs" className="sm:col-span-2">
          <Textarea
            id="body"
            name="body"
            defaultValue={item?.body}
            required
            rows={9}
            maxLength={5000}
            invalid={!!e.body}
            aria-describedby={describedBy("body", e.body, "hint")}
          />
        </Field>

        <div className="mt-3 mb-6 sm:col-span-2">
          <p className="text-sm font-medium">Photo or flyer</p>
          <p className="mt-1 text-xs text-muted">Optional. JPG, PNG or WebP, up to 3 MB.</p>
          {shownPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownPhoto} alt="" className="mt-3 max-h-64 max-w-full rounded-2xl border border-line" />
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold focus-within:ring-4 focus-within:ring-gold-400/30 hover:border-gold-400">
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
          {e.photo && (
            <p id="photo-error" role="alert" className="mt-2 text-xs font-medium text-red-700 dark:text-red-300">
              {e.photo}
            </p>
          )}
        </div>

        <Field id="linkUrl" label="Button link" error={e.linkUrl} hint="Optional. A full https:// link, or a page such as /contact">
          <Input id="linkUrl" name="linkUrl" defaultValue={item?.linkUrl} maxLength={500} invalid={!!e.linkUrl} aria-describedby={describedBy("linkUrl", e.linkUrl, "hint")} className="h-11" />
        </Field>
        <Field id="linkLabel" label="Button text" error={e.linkLabel} hint="For example “Register now”. Empty shows “Learn more”.">
          <Input id="linkLabel" name="linkLabel" defaultValue={item?.linkLabel} maxLength={40} invalid={!!e.linkLabel} aria-describedby={describedBy("linkLabel", e.linkLabel, "hint")} className="h-11" />
        </Field>
        <Field id="until" label="Show until" error={e.until} hint="Optional. It leaves the website after this day." className="sm:col-span-2">
          <Input id="until" name="until" type="date" defaultValue={item?.until} invalid={!!e.until} aria-describedby={describedBy("until", e.until, "hint")} className="h-11 sm:max-w-xs" />
        </Field>
        <div className="grid gap-3 sm:col-span-2">
          <Checkbox id="pinned" name="pinned" defaultChecked={item?.pinned ?? false} label="Pinned: keep it above newer announcements" />
          <Checkbox id="published" name="published" defaultChecked={item?.published ?? true} label="Published: show it on the website" />
        </div>
      </section>

      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" variant="gold" size="lg" disabled={pending} className="shadow-lg shadow-navy-950/10">
          <Save className="size-4" /> {pending ? "Saving…" : item ? "Save changes" : "Post announcement"}
        </Button>
      </div>
    </form>
  );
}
