import type { Metadata } from "next";
import { RestaurantApplication, RiderApplication } from "@/components/account/partner-forms";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/field";
import { getApplications } from "@/server/services/account";
import { getUser, homeFor } from "@/server/session";

export const metadata: Metadata = { title: "Work with us" };

export default async function PartnerPage() {
  const user = await getUser();
  const { rider, restaurant } = user ? await getApplications(user) : { rider: null, restaurant: null };
  const application = rider ?? restaurant;
  const card = "scroll-mt-24 rounded-md bg-white p-5 border border-line sm:p-8";

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pt-10 sm:px-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">Work with FoodFlow</h1>
      {!user ? (
        <EmptyState title="Create an account first" text="Then you can apply as a rider or add your restaurant.">
          <div className="flex flex-wrap justify-center gap-3"><ButtonLink href="/sign-up?next=/partner">Create account</ButtonLink><ButtonLink href="/sign-in?next=/partner" variant="outline">Sign in</ButtonLink></div>
        </EmptyState>
      ) : user.role !== "CUSTOMER" ? (
        <EmptyState title="You already have a panel" text="Your account is set up for work."><ButtonLink href={homeFor[user.role]}>Open my panel</ButtonLink></EmptyState>
      ) : application ? (
        <EmptyState title={application.status === "REJECTED" ? "Application not approved" : "Application received"} text={application.status === "REJECTED" ? "Your application was not approved this time." : "An admin will review it. You will get a notification with the answer."} />
      ) : (
        <>
          <section id="rider" className={card}><h2 className="mb-4 text-2xl font-medium">Become a rider</h2><RiderApplication /></section>
          <section id="restaurant" className={card}><h2 className="mb-4 text-2xl font-medium">Add your restaurant</h2><RestaurantApplication /></section>
        </>
      )}
    </div>
  );
}
