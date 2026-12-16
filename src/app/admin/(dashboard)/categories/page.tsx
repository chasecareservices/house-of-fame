import { AdminForm, Field, SubmitButton } from "@/components/admin/form";
import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import type { Category } from "@/lib/types";
import { addCategory, deleteCategory, updateCategory } from "./actions";

export const instant = false;

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("categories").select("*").order("sort_order").order("name");
  const categories = (data ?? []) as Category[];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Categories"
        description="Used for the shop filters. Lower order numbers appear first."
      />
      <Card>
        {categories.length === 0 ? (
          <p className="text-sm text-muted">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {categories.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-2 py-3">
                <form action={updateCategory} className="flex flex-1 flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <input
                    name="name"
                    defaultValue={c.name}
                    aria-label="Name"
                    className="min-w-40 flex-1 rounded-md border border-border px-3 py-1.5 text-sm"
                  />
                  <input
                    name="sort_order"
                    type="number"
                    defaultValue={c.sort_order}
                    aria-label="Order"
                    className="w-20 rounded-md border border-border px-3 py-1.5 text-sm"
                  />
                  <SubmitButton variant="secondary">Save</SubmitButton>
                </form>
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={c.id} />
                  <SubmitButton variant="danger">Delete</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Add a category">
        <AdminForm action={addCategory} submitLabel="Add category" resetOnSuccess>
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <Field label="Name" name="name" placeholder="Dresses" required />
            <Field label="Order" name="sort_order" type="number" defaultValue={0} />
          </div>
        </AdminForm>
      </Card>
    </div>
  );
}
