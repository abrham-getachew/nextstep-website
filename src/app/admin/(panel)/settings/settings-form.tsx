"use client";

import { startTransition, useActionState, useRef, type ReactNode } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describedBy, Field, Input } from "@/components/ui/form";
import type { SiteContent } from "@/lib/content";
import { saveSettingsAction, type FormState } from "../../actions";
import { FormStatus } from "../form-status";

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-card p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-6 grid gap-x-5 gap-y-1 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function SettingsForm({ content }: { content: SiteContent }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettingsAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const e = state?.fieldErrors ?? {};
  const c = content.contact;
  const social = (key: string) => content.socials.find((s) => s.key === key)?.url ?? "";

  const text = (name: string, label: string, value: string, opts: { required?: boolean; hint?: string; type?: string; max?: number; wide?: boolean; placeholder?: string } = {}) => (
    <Field id={name} label={label} required={opts.required} error={e[name]} hint={opts.hint} className={opts.wide ? "sm:col-span-2" : undefined}>
      <Input
        id={name}
        name={name}
        type={opts.type ?? "text"}
        defaultValue={value}
        required={opts.required}
        maxLength={opts.max ?? 200}
        placeholder={opts.placeholder}
        invalid={!!e[name]}
        aria-describedby={describedBy(name, e[name], opts.hint)}
        className="h-11"
      />
    </Field>
  );

  return (
    <form
      ref={formRef}
      noValidate
      className="grid gap-6"
      // Submit manually: a form action would reset every field, losing input when validation fails.
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <FormStatus state={state} formRef={formRef} />

      <Card title="Contact details" description="Shown in the footer and on the Contact page.">
        {text("email", "Email", c.email, { required: true, type: "email", max: 120, wide: true })}
        {text("phone1", "Phone 1", c.phones[0]?.display ?? "", { required: true, type: "tel", max: 20, placeholder: "0911 72 24 43" })}
        {text("phone2", "Phone 2", c.phones[1]?.display ?? "", { type: "tel", max: 20 })}
        {text("phone3", "Phone 3", c.phones[2]?.display ?? "", { type: "tel", max: 20 })}
        {text("hours", "Office hours", c.hours, { required: true, max: 100, placeholder: "Mon – Fri, 8:30 AM – 5:30 PM" })}
        {text("address", "Address", c.address, { required: true, wide: true })}
        {text("addressLocal", "Address in Amharic", c.addressLocal, { max: 100 })}
        {text("mapUrl", "Google Maps link", c.mapUrl, { type: "url", max: 300, hint: "In Google Maps: Share → Copy link" })}
      </Card>

      <Card title="Manager" description="Every request is routed through this person. Their contact details are the ones above.">
        {text("managerName", "Name", content.manager.name, { max: 80 })}
        {text("managerTitle", "Title", content.manager.title, { required: true, max: 80 })}
      </Card>

      <Card title="Social media" description="Leave a field empty to hide that network. Links must start with https://">
        {text("facebook", "Facebook", social("facebook"), { type: "url", max: 300, placeholder: "https://facebook.com/…" })}
        {text("telegram", "Telegram", social("telegram"), { type: "url", max: 300, placeholder: "https://t.me/…" })}
        {text("whatsapp", "WhatsApp", social("whatsapp"), { type: "url", max: 300, placeholder: "https://wa.me/2519…" })}
        {text("tiktok", "TikTok", social("tiktok"), { type: "url", max: 300, placeholder: "https://tiktok.com/@…" })}
        {text("linkedin", "LinkedIn", social("linkedin"), { type: "url", max: 300, placeholder: "https://linkedin.com/company/…" })}
        {text("youtube", "YouTube", social("youtube"), { type: "url", max: 300, placeholder: "https://youtube.com/@…" })}
      </Card>

      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" variant="gold" size="lg" disabled={pending} className="shadow-lg shadow-navy-950/10">
          <Save className="size-4" /> {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
