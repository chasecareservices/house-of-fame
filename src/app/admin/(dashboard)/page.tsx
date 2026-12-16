import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";

export const instant = false;

export default async function AdminHome() {
  const { supabase } = await requireAdmin();

  const count = async (table: string, filter?: [string, string | boolean]) => {
    let q = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    const { count } = await q;
    return count ?? 0;
  };

  const [paid, products, bookings, enquiries] = await Promise.all([
    count("orders", ["status", "paid"]),
    count("products"),
    count("model_bookings", ["status", "new"]),
    count("enquiries", ["is_read", false]),
  ]);

  const tiles = [
    { label: "Orders to ship", value: paid, href: "/admin/orders?status=paid" },
    { label: "New model bookings", value: bookings, href: "/admin/bookings" },
    { label: "Unread enquiries", value: enquiries, href: "/admin/enquiries" },
    { label: "Products", value: products, href: "/admin/products" },
  ];

  return (
    <>
      <AdminPageHeader title="Dashboard" description="What needs your attention today." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="rounded-xl border border-border bg-white p-5 transition hover:border-brand"
          >
            <p className="text-sm text-muted">{t.label}</p>
            <p className="mt-2 text-3xl font-bold">{t.value}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
