import { AdminForm, Checkbox, Field, SubmitButton } from "@/components/admin/form";
import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { cedisInput } from "@/lib/format";
import type { ShippingZone } from "@/lib/types";
import { addZone, deleteZone, updateZone } from "./actions";

export const instant = false;

export default async function ShippingPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("shipping_zones").select("*").order("sort_order");
  const zones = (data ?? []) as ShippingZone[];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Delivery zones"
        description="Customers choose a zone at checkout; its fee is added to the order."
      />
      {zones.map((z) => (
        <Card key={z.id}>
          <AdminForm action={updateZone} submitLabel="Save zone">
            <input type="hidden" name="id" value={z.id} />
            <div className="grid gap-4 sm:grid-cols-4">
              <Field label="Name" name="name" defaultValue={z.name} required />
              <Field label="Fee (GH₵)" name="fee" inputMode="decimal" defaultValue={cedisInput(z.fee)} />
              <Field label="Delivery time" name="estimated_days" defaultValue={z.estimated_days} />
              <Field label="Order" name="sort_order" type="number" defaultValue={z.sort_order} />
            </div>
            <Checkbox label="Available at checkout" name="is_active" defaultChecked={z.is_active} />
          </AdminForm>
          <form action={deleteZone} className="mt-3">
            <input type="hidden" name="id" value={z.id} />
            <SubmitButton variant="danger">Delete zone</SubmitButton>
          </form>
        </Card>
      ))}
      <Card title="Add a zone">
        <AdminForm action={addZone} submitLabel="Add zone" resetOnSuccess>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Name" name="name" placeholder="Kumasi" required />
            <Field label="Fee (GH₵)" name="fee" inputMode="decimal" placeholder="40.00" required />
            <Field label="Delivery time" name="estimated_days" placeholder="2–3 days" />
            <Field label="Order" name="sort_order" type="number" defaultValue={0} />
          </div>
        </AdminForm>
      </Card>
    </div>
  );
}
