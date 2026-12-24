"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  { title: "", items: [{ label: "Dashboard", href: "/admin" }] },
  {
    title: "Shop",
    items: [
      { label: "Orders", href: "/admin/orders" },
      { label: "Products", href: "/admin/products" },
      { label: "Categories", href: "/admin/categories" },
      { label: "Delivery zones", href: "/admin/shipping" },
    ],
  },
  {
    title: "Showcase",
    items: [
      { label: "Models", href: "/admin/models" },
      { label: "Model bookings", href: "/admin/bookings" },
      { label: "Shows & events", href: "/admin/events" },
      { label: "Team", href: "/admin/team" },
    ],
  },
  {
    title: "Messages",
    items: [
      { label: "Enquiries", href: "/admin/enquiries" },
      { label: "Newsletter", href: "/admin/newsletter" },
    ],
  },
  {
    title: "Site",
    items: [
      { label: "Settings", href: "/admin/settings" },
      { label: "Payments & email", href: "/admin/payments" },
    ],
  },
];

export function AdminNav() {
  const pathname = usePathname();
  const active = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <nav aria-label="Admin" className="space-y-5 text-sm">
      {groups.map((g) => (
        <div key={g.title || "main"}>
          {g.title && (
            <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
              {g.title}
            </p>
          )}
          <ul>
            {g.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active(item.href) ? "page" : undefined}
                  className="block rounded-md px-3 py-1.5 hover:bg-surface aria-[current=page]:bg-foreground aria-[current=page]:text-background"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
