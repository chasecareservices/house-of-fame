import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import type { Category } from "@/lib/types";
import { createProduct } from "../actions";
import { ProductForm } from "../product-form";

export const instant = false;

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("categories").select("*").order("sort_order");

  return (
    <>
      <AdminPageHeader
        title="New product"
        description="Add sizes, stock and photos after creating it."
        back={{ label: "Products", href: "/admin/products" }}
      />
      <Card>
        <ProductForm action={createProduct} categories={(data ?? []) as Category[]} />
      </Card>
    </>
  );
}
