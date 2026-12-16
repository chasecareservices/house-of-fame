import Link from "next/link";
import { OrderStatusBadge, orderStatusLabel } from "@/components/admin/order-status";
import { AdminPageHeader, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatCedis, formatDate } from "@/lib/format";
import { type Order, orderStatuses, type OrderStatus } from "@/lib/types";

export const instant = false;

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const { status } = await searchParams;
  const filter = orderStatuses.includes(status as OrderStatus) ? (status as OrderStatus) : null;
  const { supabase } = await requireAdmin();

  let query = supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (filter) query = query.eq("status", filter);
  const { data } = await query;
  const orders = (data ?? []) as Order[];

  const tabs: { label: string; value: OrderStatus | null }[] = [
    { label: "All", value: null },
    ...orderStatuses.map((s) => ({ label: orderStatusLabel[s], value: s })),
  ];

  return (
    <>
      <AdminPageHeader title="Orders" description="Paid orders are ready to pack and send." />
      <nav className="mb-4 flex flex-wrap gap-2 text-sm">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.value ? `/admin/orders?status=${t.value}` : "/admin/orders"}
            aria-current={filter === t.value ? "page" : undefined}
            className="rounded-full border border-border bg-white px-3 py-1 aria-[current=page]:bg-foreground aria-[current=page]:text-background"
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {orders.length === 0 ? (
        <EmptyState>No orders here yet.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface/50 text-xs uppercase text-muted">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Delivery</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-border last:border-0 hover:bg-surface/40">
                  <td className="p-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium underline-offset-2 hover:underline">
                      {o.reference}
                    </Link>
                    <span className="block text-xs text-muted">{formatDate(o.created_at, true)}</span>
                  </td>
                  <td className="p-3">
                    {o.customer_name}
                    <span className="block text-xs text-muted">{o.customer_phone}</span>
                  </td>
                  <td className="p-3 text-muted">
                    {o.city}, {o.country}
                  </td>
                  <td className="p-3 font-medium">{formatCedis(o.total)}</td>
                  <td className="p-3">
                    <OrderStatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
