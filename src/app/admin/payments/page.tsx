import { Banknote, CircleX, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { StatTile } from "@/components/dashboard/stat-tile";
import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "@/generated/prisma/enums";
import { formatDateTime, orderCode } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { getPayments } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Payments" };

const labels: Record<PaymentStatus, { text: string; tone: "good" | "warn" | "bad" | "neutral" }> = {
  COD_PENDING: { text: "Cash to collect", tone: "warn" }, COLLECTED: { text: "Cash collected", tone: "good" }, ONLINE_PENDING: { text: "Waiting for payment", tone: "warn" }, PAID: { text: "Paid online", tone: "good" },
  FAILED: { text: "Not collected", tone: "bad" }, CANCELLED: { text: "Cancelled", tone: "neutral" }, REFUND_PENDING: { text: "Refund needed", tone: "warn" }, REFUNDED: { text: "Refunded", tone: "neutral" },
};

export default async function AdminPaymentsPage() {
  const { totals, recent } = await getPayments(await requirePageRole("/admin/payments", "ADMIN"));
  const total = (status: PaymentStatus) => totals.find((t) => t.status === status);
  const tile = (status: PaymentStatus) => ({ value: formatMoney(total(status)?._sum.amount ?? 0), note: `${total(status)?._count ?? 0} orders` });
  return (
    <>
      <PageTitle title="Payments" text="Cash on delivery. No online payment company is connected." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatTile label="Cash collected" {...tile("COLLECTED")} icon={<Banknote />} />
        <StatTile label="Cash to collect" {...tile("COD_PENDING")} icon={<Wallet />} />
        <StatTile label="Not collected" {...tile("FAILED")} icon={<CircleX />} />
      </div>
      <section className={panelCard}>
        <DataTable
          label="Payments" empty="No payments yet."
          columns={[{ name: "Order" }, { name: "Restaurant" }, { name: "Rider" }, { name: "Amount", right: true }, { name: "Status" }, { name: "Collected" }]}
          rows={recent.map((p) => ({ key: p.id, cells: [<strong key="n">#{orderCode(p.order.number)}</strong>, p.order.restaurant.name, p.order.assignments[0]?.rider.user.name ?? "None", formatMoney(p.amount), <Badge key="s" tone={labels[p.status].tone}>{labels[p.status].text}</Badge>, p.collectedAt ? formatDateTime(p.collectedAt) : "No"] }))}
        />
      </section>
    </>
  );
}
