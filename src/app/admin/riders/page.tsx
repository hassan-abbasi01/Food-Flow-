import type { Metadata } from "next";
import { ApprovalBadge, DecisionButtons } from "@/components/admin/decision-buttons";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { listRiders } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Riders" };

export default async function AdminRidersPage() {
  const riders = await listRiders(await requirePageRole("/admin/riders", "ADMIN"));
  return (
    <>
      <PageTitle title="Riders" text="Approve applications and see who is online" />
      <section className={panelCard}>
        <DataTable
          label="Riders" empty="No riders yet."
          columns={[{ name: "Rider" }, { name: "Vehicle" }, { name: "Deliveries", right: true }, { name: "Rating" }, { name: "Now" }, { name: "Status" }, { name: "Action" }]}
          rows={riders.map((r) => ({ key: r.id, cells: [
            <div key="n"><strong>{r.user.name}</strong><p className="text-xs text-ink-soft">{r.user.email}</p><p className="text-xs text-ink-soft">{r.phone}</p></div>,
            <div key="v">{r.vehicle}<p className="text-xs text-ink-soft">{r.plate}, {r.city}</p></div>,
            r._count.assignments, r.ratingCount ? (r.ratingSum / r.ratingCount).toFixed(1) : "None", <Badge key="o" tone={r.online ? "good" : "neutral"}>{r.online ? "Online" : "Offline"}</Badge>, <ApprovalBadge key="s" status={r.status} />, <DecisionButtons key="d" kind="rider" id={r.id} name={r.user.name} status={r.status} />,
          ] }))}
        />
      </section>
    </>
  );
}
