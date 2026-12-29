import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const columns = [
  { title: "Order", links: [["All restaurants", "/restaurants"], ["Your cart", "/cart"], ["My orders", "/orders"]] },
  { title: "Work with us", links: [["Become a rider", "/partner#rider"], ["Add your restaurant", "/partner#restaurant"], ["Sign in", "/sign-in"]] },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-white text-ink-soft">
      <div className="mx-auto grid max-w-page gap-10 px-4 pt-12 pb-28 sm:grid-cols-[2fr_1fr_1fr] sm:px-8 lg:pb-12">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm">
            Food from local kitchens, with cash on delivery and live rider tracking.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="eyebrow-sm text-ink">{column.title}</h2>
            <ul className="mt-3 text-sm">
              {column.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-block py-1.5 hover:text-ink hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
