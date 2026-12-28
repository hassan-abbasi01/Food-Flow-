import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const columns = [
  { title: "Order", links: [["All restaurants", "/restaurants"], ["Your cart", "/cart"], ["Track an order", "/orders/FF12345"]] },
  { title: "Explore the panels", links: [["Rider", "/rider"], ["Restaurant owner", "/owner"], ["Super admin", "/admin"]] },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-char text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-12 pb-28 sm:grid-cols-[2fr_1fr_1fr] sm:px-6 lg:pb-12">
        <div>
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm text-white/70">
            A learning project. Restaurants, prices, reviews and orders on this site are sample data.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-bold">{column.title}</h2>
            <ul className="mt-3 text-sm text-white/70">
              {column.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-block py-1.5 hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
