import type { Metadata } from "next";
import Form from "next/form";
import { DataTable } from "@/components/dashboard/data-table";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { ActionButton } from "@/components/ui/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Role } from "@/generated/prisma/enums";
import { formatDateTime } from "@/lib/format";
import { setUserSuspended } from "@/server/actions";
import { listUsers } from "@/server/services/admin";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Users" };
const names: Record<Role, string> = { CUSTOMER: "Customer", RESTAURANT_OWNER: "Restaurant owner", RIDER: "Rider", ADMIN: "Admin" };

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const admin = await requirePageRole("/admin/users", "ADMIN");
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 60) : "";
  const role = Object.values(Role).find((r) => r === params.role);
  const users = await listUsers(admin, query, role);
  return (
    <>
      <PageTitle title="Users" text="Newest 100 accounts for this search" />
      <Form action="/admin/users" className="mb-5 flex flex-wrap gap-3 [&_input]:mt-0 [&_select]:mt-0">
        <Input name="q" type="search" aria-label="Search by name or email" placeholder="Name or email" defaultValue={query} className="max-w-xs" />
        <Select name="role" aria-label="Role" defaultValue={role ?? ""} className="w-auto"><option value="">All roles</option>{Object.values(Role).map((r) => <option key={r} value={r}>{names[r]}</option>)}</Select>
        <Button type="submit" className="h-12">Search</Button>
      </Form>
      <section className={panelCard}>
        <DataTable
          label="Users" empty="No users match."
          columns={[{ name: "User" }, { name: "Role" }, { name: "Orders", right: true }, { name: "Joined" }, { name: "Status" }, { name: "Action" }]}
          rows={users.map((u) => ({ key: u.id, cells: [
            <div key="n"><strong>{u.name}</strong><p className="text-xs text-ink-soft">{u.email}</p></div>, names[u.role], u._count.orders, formatDateTime(u.createdAt),
            <Badge key="s" tone={u.suspended ? "bad" : "good"}>{u.suspended ? "Suspended" : "Active"}</Badge>,
            u.role === "ADMIN" ? "" : <ActionButton key="a" size="sm" variant="outline" aria-label={`${u.suspended ? "Restore" : "Suspend"} ${u.name}`} action={setUserSuspended.bind(null, u.id, !u.suspended)} confirm={u.suspended ? undefined : `Suspend ${u.name}? They will be signed out.`}>{u.suspended ? "Restore" : "Suspend"}</ActionButton>,
          ] }))}
        />
      </section>
    </>
  );
}
