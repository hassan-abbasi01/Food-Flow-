import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requirePageRole } from "@/server/session";

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  const user = await requirePageRole("/owner", "RESTAURANT_OWNER");
  return <DashboardShell panel="owner" user={user}>{children}</DashboardShell>;
}
