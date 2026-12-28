import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requirePageRole } from "@/server/session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requirePageRole("/admin", "ADMIN");
  return <DashboardShell panel="admin" user={user}>{children}</DashboardShell>;
}
