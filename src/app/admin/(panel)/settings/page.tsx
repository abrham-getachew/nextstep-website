import { getContent } from "@/lib/server/content";
import { AdminHeader } from "../ui";
import { SettingsForm } from "./settings-form";

export const metadata = { title: "Contact & settings" };

export default async function SettingsPage() {
  const content = await getContent();
  return (
    <>
      <AdminHeader title="Contact & settings" description="These details appear in the footer, on the Contact page and on every consultant card." />
      <SettingsForm content={content} />
    </>
  );
}
