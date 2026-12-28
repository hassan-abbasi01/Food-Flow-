"use client";

import { LogOut } from "lucide-react";
import type { ComponentProps } from "react";
import { emptyCart } from "@/lib/cart";
import { authClient } from "@/lib/auth-client";
import { writeCart } from "@/components/customer/cart-store";
import { Button } from "@/components/ui/button";

export function SignOutButton(props: Omit<ComponentProps<typeof Button>, "onClick" | "children">) {
  return (
    <Button
      variant="outline"
      {...props}
      onClick={async () => {
        await authClient.signOut();
        writeCart(emptyCart); // the next person on this computer should not see it
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load forgets every page kept in memory
        window.location.assign("/");
      }}
    >
      <LogOut /> Sign out
    </Button>
  );
}
