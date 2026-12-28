import type { ReactNode } from "react";
import { CartProvider } from "@/components/customer/cart-provider";
import { SiteFooter } from "@/components/customer/site-footer";
import { SiteHeader } from "@/components/customer/site-header";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </CartProvider>
  );
}
