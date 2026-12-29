import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, orderCode } from "@/lib/format";
import { emailReady, listEmails, sendQueuedEmails } from "@/server/services/emails";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Emails" };

const labels = {
  QUEUED: { text: "Waiting", tone: "warn" },
  SENT: { text: "Sent", tone: "good" },
  FAILED: { text: "Not sent", tone: "bad" },
} as const;

export default async function AdminEmailsPage() {
  const emails = await listEmails(await requirePageRole("/admin/emails", "ADMIN"));
  after(() => sendQueuedEmails());
  return (
    <>
      <PageTitle title="Emails" text="Sent to the customer when a restaurant accepts the order" />
      <div className="space-y-6">
        {!emailReady() && (
          <p className="rounded-md border border-accent-yellow bg-white px-5 py-4 font-medium">
            Email is not set up yet, so nothing is sent. Add the SMTP settings to .env. The README explains how.
          </p>
        )}
        <section className={panelCard}>
          <DataTable
            label="Emails" empty="No emails yet. One is written when a restaurant accepts an order."
            columns={[{ name: "Order" }, { name: "To" }, { name: "Message" }, { name: "Status" }]}
            rows={emails.map((e) => ({ key: e.id, cells: [
              <div key="o"><Link href={`/orders/${e.order.id}`} className="font-medium hover:underline">#{orderCode(e.order.number)}</Link><p className="text-xs text-ink-soft">{formatDateTime(e.createdAt)}</p></div>,
              e.to,
              <details key="m"><summary className="cursor-pointer">{e.subject}</summary><p className="mt-2 max-w-md text-xs break-words whitespace-pre-line text-ink-soft">{e.body}</p></details>,
              <div key="s"><Badge tone={labels[e.status].tone}>{labels[e.status].text}</Badge>{e.error && <p className="mt-1 max-w-56 text-xs text-ink-soft">{e.error}</p>}</div>,
            ] }))}
          />
        </section>
      </div>
    </>
  );
}
