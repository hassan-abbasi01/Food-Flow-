const DAY = 1440;

/** Minutes after midnight in Pakistan (UTC+5, no daylight saving). */
export function pakistanMinutes(now: Date): number {
  return (now.getUTCHours() * 60 + now.getUTCMinutes() + 300) % DAY;
}

/** closesAt can be above 1440 when a restaurant closes after midnight. */
export function isWithinHours(opensAt: number, closesAt: number, now = new Date()): boolean {
  const minute = pakistanMinutes(now);
  return (minute >= opensAt && minute < closesAt) || minute + DAY < closesAt;
}

export function formatMinute(minute: number): string {
  const m = minute % DAY;
  const hour = Math.floor(m / 60);
  return `${hour % 12 || 12}:${String(m % 60).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}

export function formatHours(opensAt: number, closesAt: number): string {
  return closesAt - opensAt >= DAY ? "Open 24 hours" : `${formatMinute(opensAt)} to ${formatMinute(closesAt)}`;
}

/** "13:30" -> 810 */
export function parseClock(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

/** 810 -> "13:30" */
export function toClock(minute: number): string {
  const m = minute % DAY;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
