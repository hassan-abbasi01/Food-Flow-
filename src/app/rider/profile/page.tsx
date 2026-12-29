import type { Metadata } from "next";
import { SignOutButton } from "@/components/account/sign-out-button";
import { RiderAvatar } from "@/components/brand/rider-avatar";
import { RiderProfileForm } from "@/components/rider/profile-form";
import { getRider } from "@/server/services/riders";
import { requirePageRole } from "@/server/session";

export const metadata: Metadata = { title: "Rider profile" };

export default async function RiderProfilePage() {
  const user = await requirePageRole("/rider/profile", "RIDER");
  const { phone, city, vehicle, plate, ratingSum, ratingCount } = await getRider(user);
  return (
    <section className="max-w-2xl rounded-md bg-white p-5 border border-line sm:p-8">
      <div className="mb-6 flex items-center gap-4">
        <RiderAvatar className="size-16 shrink-0" />
        <div><h1 className="text-2xl font-medium">{user.name}</h1><p className="text-ink-soft">{ratingCount ? `Rated ${(ratingSum / ratingCount).toFixed(1)} of 5 by ${ratingCount} customers` : "No ratings yet"}</p></div>
      </div>
      <RiderProfileForm value={{ phone, city, vehicle, plate }} />
      <SignOutButton className="mt-6" />
    </section>
  );
}
