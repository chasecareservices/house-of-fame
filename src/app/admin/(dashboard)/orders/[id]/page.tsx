import { notFound } from "next/navigation";
import { AdminForm, Select, TextArea } from "@/components/admin/form";
import { OrderStatusBadge, orderStatusLabel } from "@/components/admin/order-status";
import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatCedis, formatDate } from "@/lib/format";
import { type Order, type OrderItem, orderStatuses } from "@/lib/types";
import { updateOrder } from "../actions";

export const instant = false;

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: order }, { data: items }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle(),
    supabase.from("order_items").select("*").eq("order_id", id),
  ]);
  if (!order) notFound();
  const o = order as Order;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Order ${o.reference}`}
        description={`Placed ${formatDate(o.created_at, true)}`}
        back={{ label: "Orders", href: "/admin/orders" }}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Items">
            <table className="w-full text-sm">
              <tbody>
                {((items ?? []) as OrderItem[]).map((i) => (
                  <tr key={i.id} className="border-b border-border last:border-0">
                    <td className="py-2">
                      <span className="font-medium">{i.product_name}</span>
                      <span className="block text-xs text-muted">
                        {[i.size, i.colour].filter(Boolean).join(" · ")}
                      </span>
                    </td>
                    <td className="py-2 text-right text-muted">
                      {i.quantity} × {formatCedis(i.unit_price)}
                    </td>
                    <td className="py-2 text-right font-medium">{formatCedis(i.quantity * i.unit_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd>{formatCedis(o.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery ({o.shipping_zone_name || "—"})</dt>
                <dd>{formatCedis(o.shipping_fee)}</dd>
              </div>
              <div className="flex justify-between text-base font-bold">
                <dt>Total</dt>
                <dd>{formatCedis(o.total)}</dd>
              </div>
            </dl>
          </Card>
          <Card title="Update order">
            <AdminForm action={updateOrder.bind(null, o.id)}>
              <Select
                label="Status"
                name="status"
                defaultValue={o.status}
                options={orderStatuses.map((s) => ({ value: s, label: orderStatusLabel[s] }))}
              />
              <TextArea
                label="Notes (only visible to admins)"
                name="admin_notes"
                defaultValue={o.admin_notes}
                hint="e.g. courier name and tracking number"
              />
            </AdminForm>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Payment">
            <div className="space-y-2 text-sm">
              <OrderStatusBadge status={o.status} />
              <p className="text-muted">
                {o.paid_at ? `Paid ${formatDate(o.paid_at, true)}` : "Not paid yet"}
                {o.payment_channel && ` · ${o.payment_channel}`}
              </p>
            </div>
          </Card>
          <Card title="Customer">
            <div className="space-y-1 text-sm">
              <p className="font-medium">{o.customer_name}</p>
              <p>
                <a href={`mailto:${o.customer_email}`} className="underline">
                  {o.customer_email}
                </a>
              </p>
              <p>
                <a href={`tel:${o.customer_phone}`} className="underline">
                  {o.customer_phone}
                </a>
              </p>
            </div>
          </Card>
          <Card title="Deliver to">
            <address className="text-sm not-italic">
              {o.address_line1}
              {o.address_line2 && <br />}
              {o.address_line2}
              <br />
              {[o.city, o.region].filter(Boolean).join(", ")}
              {o.postal_code && ` ${o.postal_code}`}
              <br />
              {o.country}
            </address>
          </Card>
        </div>
      </div>
    </div>
  );
}
