"use client";

import { useEffect, useState } from "react";

export function Countdown({ until }: { until: Date }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((until.getTime() - Date.now()) / 1000)));
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [until]);
  return <span className="tabular-nums">{left === null ? "Answer soon" : left === 0 ? "Time is up" : `${left} seconds to answer`}</span>;
}
