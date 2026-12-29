import type { Metadata } from "next";
import Image from "next/image";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { MenuItemForm } from "@/components/owner/menu-item-form";
import { ActionButton } from "@/components/ui/action-button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/field";
import { formatMoney } from "@/lib/money";
import { removeMenuItem, setItemAvailable } from "@/server/actions";
import { getOwnerMenu } from "@/server/services/restaurants";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Menu" };

export default async function OwnerMenuPage() {
  const menu = (await getOwnerMenu(await requirePageRole("/owner/menu", "RESTAURANT_OWNER"))).filter((category) => category.items.length);
  const categories = menu.map((category) => category.name);
  return (
    <>
      <PageTitle title="Menu" text="Changes show to customers at once"><MenuItemForm categories={categories} /></PageTitle>
      {menu.length === 0 && <EmptyState title="Your menu is empty" text="Add your first item so customers can order." />}
      <div className="space-y-6">
        {menu.map((category) => (
          <section key={category.id} className={panelCard}>
            <h2 className="mb-2 text-xl font-medium">{category.name}</h2>
            <ul className="divide-y divide-line">
              {category.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center gap-4 py-4">
                  <Image src={item.image} alt="" width={64} height={64} className="size-16 rounded-sm object-cover" />
                  <div className="min-w-40 flex-1">
                    <p className="font-medium">{item.name} {!item.available && <Badge>Sold out</Badge>}</p>
                    <p className="text-sm text-ink-soft">{item.description}</p>
                    <p className="text-sm font-medium">{formatMoney(item.price)}{item.optionGroups.length > 0 && <span className="font-normal text-ink-soft">, {item.optionGroups.map((g) => g.name).join(" and ").toLowerCase()}</span>}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <ActionButton size="sm" variant="outline" action={setItemAvailable.bind(null, item.id, !item.available)}>{item.available ? "Mark sold out" : "Make available"}</ActionButton>
                    <MenuItemForm item={item} category={category.name} categories={categories} />
                    <ActionButton size="sm" variant="danger" action={removeMenuItem.bind(null, item.id)} confirm={`Remove ${item.name} from the menu?`} success="Item removed">Remove</ActionButton>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
