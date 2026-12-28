import type { ReactNode } from "react";
import { CartProvider } from "@/components/customer/cart-provider";
import { SiteFooter } from "@/components/customer/site-footer";
import { SiteHeader } from "@/components/customer/site-header";
import { loadCart } from "@/server/services/account";
import { countUnread } from "@/server/services/notifications";
import { getUser, homeFor } from "@/server/session";

export default async function CustomerLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  const isCustomer = user?.role === "CUSTOMER";
  const [unread, savedCart] = await Promise.all([user ? countUnread(user) : 0, isCustomer ? loadCart(user) : null]);
  return (
    <CartProvider customerId={isCustomer ? user.id : null} savedCart={savedCart}>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader user={user && { name: user.name, panel: isCustomer ? null : homeFor[user.role] }} unread={unread} />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </CartProvider>
  );
}
