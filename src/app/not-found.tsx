import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-[70dvh] place-items-center p-6 text-center">
      <div>
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-8 text-4xl font-extrabold">We could not find that page</h1>
        <p className="mt-3 text-ink-soft">The link may be old, or the order number may be wrong.</p>
        <ButtonLink href="/restaurants" className="mt-6">Browse restaurants</ButtonLink>
      </div>
    </main>
  );
}
