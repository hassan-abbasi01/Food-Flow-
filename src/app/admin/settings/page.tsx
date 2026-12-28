import type { Metadata } from "next";
import { PlatformSettingsForm } from "@/components/admin/platform-settings-form";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { getSettings } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Platform settings" };

export default async function AdminSettingsPage() {
  const settings = await getSettings(await requirePageRole("/admin/settings", "ADMIN"));
  return <><PageTitle title="Settings" text="Changes apply to new orders only" /><section className={panelCard}><PlatformSettingsForm value={settings} /></section></>;
}
