"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[70dvh] place-items-center p-6 text-center">
      <div>
        <h1 className="text-4xl font-extrabold">Something went wrong</h1>
        <p className="mt-3 text-ink-soft">Check your connection, then try again.</p>
        <Button className="mt-6" onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
