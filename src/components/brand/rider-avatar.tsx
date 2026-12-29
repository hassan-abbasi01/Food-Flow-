/** Illustrated rider, so we never present a stranger's photo as a real rider. */
export function RiderAvatar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label="Illustration of a rider">
      <rect width="80" height="80" rx="40" fill="#d8d8d8" />
      <path d="M10 80c2-17 14-24 30-24s28 7 30 24z" fill="#7a3dff" />
      <path d="M33 50h14v9a7 7 0 0 1-14 0z" fill="#b97a56" />
      <path d="M24 34h32v8c0 10-7 17-16 17s-16-7-16-17z" fill="#d19a74" />
      <path d="M25 45c3 12 9 14 15 14s12-2 15-14c-4 4-8 4-15 4s-11 0-15-4z" fill="#2b2223" />
      <circle cx="33.500" cy="41" r="1.800" fill="#2b2223" />
      <circle cx="46.500" cy="41" r="1.800" fill="#2b2223" />
      <path d="M20 37C18 20 28 12 40 12s22 8 20 25l-4 1c-2-4-5-5-16-5s-14 1-16 5z" fill="#7a3dff" />
      <path d="M36 12.300h8V33h-8z" fill="#fff" opacity=".9" />
    </svg>
  );
}
