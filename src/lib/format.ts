const options = { timeZone: "Asia/Karachi" } as const;
const time = new Intl.DateTimeFormat("en-US", { ...options, hour: "numeric", minute: "2-digit" });
const dateTime = new Intl.DateTimeFormat("en-GB", { ...options, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export const formatTime = (date: Date) => time.format(date);
export const formatDateTime = (date: Date) => dateTime.format(date);
export const orderCode = (number: number) => `FF${number}`;

export function minutesAgo(date: Date, now = new Date()): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  return formatDateTime(date);
}
