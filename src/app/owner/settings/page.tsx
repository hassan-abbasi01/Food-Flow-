import type { Metadata } from "next";
import { ChangePassword } from "@/components/account/change-password";
import { PageTitle, panelCard } from "@/components/dashboard/dashboard-shell";
import { RestaurantSettingsForm } from "@/components/owner/settings-form";
import { getMyRestaurant } from "@/server/services/restaurants";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Restaurant settings" };

export default async function OwnerSettingsPage() {
  const restaurant = await getMyRestaurant(await requirePageRole("/owner/settings", "RESTAURANT_OWNER"));
  return <><PageTitle title="Settings" /><section className={panelCard}><RestaurantSettingsForm restaurant={restaurant} /></section><section className={`${panelCard} mt-6`}><h2 className="mb-4 text-xl font-medium">Password</h2><ChangePassword /></section></>;
}
