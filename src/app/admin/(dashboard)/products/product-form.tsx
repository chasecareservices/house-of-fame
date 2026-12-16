import { AdminForm, Checkbox, Field, Select, TextArea } from "@/components/admin/form";
import type { ActionState } from "@/lib/admin-actions";
import { cedisInput } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

export function ProductForm({
  action,
  categories,
  product,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  categories: Category[];
  product?: Product;
}) {
  return (
    <AdminForm action={action} submitLabel={product ? "Save changes" : "Create product"}>
      <Field label="Name" name="name" defaultValue={product?.name} required />
      <TextArea
        label="Description"
        name="description"
        rows={6}
        defaultValue={product?.description}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label="Category"
          name="category_id"
          defaultValue={product?.category_id ?? ""}
          options={[
            { value: "", label: "No category" },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
        <Field
          label="Price (GH₵)"
          name="price"
          inputMode="decimal"
          placeholder="250.00"
          defaultValue={cedisInput(product?.price)}
          required
        />
      </div>
      <div className="flex flex-wrap gap-6">
        <Checkbox
          label="Show on the website"
          name="is_published"
          defaultChecked={product?.is_published}
        />
        <Checkbox
          label="Feature on the homepage"
          name="is_featured"
          defaultChecked={product?.is_featured}
        />
      </div>
    </AdminForm>
  );
}
