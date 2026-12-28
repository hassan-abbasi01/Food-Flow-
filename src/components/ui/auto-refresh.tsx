"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Polling: asks the server for fresh data every few seconds, without reloading the page. */
export function AutoRefresh({ seconds, whenHidden = false }: { seconds: number; whenHidden?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (whenHidden || !document.hidden) router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds, whenHidden]);
  return null;
}
