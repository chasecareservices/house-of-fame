import { notFound } from "next/navigation";
import { ActionButton, AdminForm, Field, SubmitButton } from "@/components/admin/form";
import { ImageGrid } from "@/components/admin/image-grid";
import { ImageUpload } from "@/components/admin/image-upload";
import { AdminPageHeader, Badge, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatCedis } from "@/lib/format";
import { publicUrl } from "@/lib/storage";
import type { Category, Product, ProductImage, ProductVariant } from "@/lib/types";
import {
  addProductImages,
  addVariant,
  deleteProduct,
  deleteVariant,
  makeMainProductImage,
  removeProductImage,
  updateProduct,
  updateVariantStock,
} from "../actions";
import { ProductForm } from "../product-form";

export const instant = false;

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: product }, { data: categories }, { data: variants }, { data: images }] =
    await Promise.all([
      supabase.from("products").select("*").eq("id", id).maybeSingle(),
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("product_variants").select("*").eq("product_id", id).order("sort_order").order("size"),
      supabase.from("product_images").select("*").eq("product_id", id).order("sort_order"),
    ]);
  if (!product) notFound();
  const p = product as Product;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={p.name}
        description={p.is_published ? "Live on the website" : "Hidden from the website"}
        back={{ label: "Products", href: "/admin/products" }}
      />

      <Card title="Details">
        <ProductForm
          action={updateProduct.bind(null, p.id)}
          categories={(categories ?? []) as Category[]}
          product={p}
        />
      </Card>

      <Card title="Photos">
        <div className="space-y-4">
          <ImageUpload
            bucket="products"
            folder={p.id}
            onUploaded={addProductImages.bind(null, p.id)}
          />
          <ImageGrid
            images={((images ?? []) as ProductImage[]).map((i) => ({
              id: i.id,
              url: publicUrl("products", i.storage_path),
            }))}
            removeAction={removeProductImage}
            makeMainAction={makeMainProductImage}
          />
        </div>
      </Card>

      <Card title="Sizes, colours and stock">
        <VariantTable variants={(variants ?? []) as ProductVariant[]} basePrice={p.price} />
        <div className="mt-6 border-t border-border pt-6">
          <h3 className="mb-3 text-sm font-semibold">Add a size or colour</h3>
          <AdminForm action={addVariant.bind(null, p.id)} submitLabel="Add" resetOnSuccess>
            <div className="grid gap-4 sm:grid-cols-5">
              <Field label="Size" name="size" placeholder="M" />
              <Field label="Colour" name="colour" placeholder="Black" />
              <Field label="Stock" name="stock_qty" type="number" min={0} defaultValue={0} />
              <Field label="SKU (optional)" name="sku" />
              <Field
                label="Different price (optional)"
                name="price_override"
                inputMode="decimal"
                placeholder="GH₵"
              />
            </div>
          </AdminForm>
        </div>
      </Card>

      <Card title="Danger zone">
        <p className="mb-4 text-sm text-muted">
          Deleting removes the product, its photos and sizes. Past orders keep their details.
        </p>
        <ActionButton
          action={deleteProduct.bind(null, p.id)}
          confirm={`Delete "${p.name}"? This cannot be undone.`}
          variant="danger"
        >
          Delete product
        </ActionButton>
      </Card>
    </div>
  );
}

function VariantTable({ variants, basePrice }: { variants: ProductVariant[]; basePrice: number }) {
  if (!variants.length) {
    return (
      <p className="text-sm text-muted">
        No sizes yet. Customers can only buy a product once it has at least one size or colour
        in stock.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border text-xs uppercase text-muted">
          <tr>
            <th className="py-2 pr-3">Size</th>
            <th className="py-2 pr-3">Colour</th>
            <th className="py-2 pr-3">SKU</th>
            <th className="py-2 pr-3">Price</th>
            <th className="py-2 pr-3">Stock</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody>
          {variants.map((v) => (
            <tr key={v.id} className="border-b border-border last:border-0">
              <td className="py-2 pr-3 font-medium">{v.size || "—"}</td>
              <td className="py-2 pr-3">{v.colour || "—"}</td>
              <td className="py-2 pr-3 text-muted">{v.sku ?? "—"}</td>
              <td className="py-2 pr-3">{formatCedis(v.price_override ?? basePrice)}</td>
              <td className="py-2 pr-3">
                <form action={updateVariantStock} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={v.id} />
                  <input
                    type="number"
                    name="stock_qty"
                    min={0}
                    defaultValue={v.stock_qty}
                    aria-label={`Stock for ${v.size} ${v.colour}`}
                    className="w-20 rounded-md border border-border px-2 py-1"
                  />
                  <SubmitButton variant="secondary">Update</SubmitButton>
                  {v.stock_qty === 0 && <Badge tone="bad">Sold out</Badge>}
                </form>
              </td>
              <td className="py-2 text-right">
                <form action={deleteVariant}>
                  <input type="hidden" name="id" value={v.id} />
                  <SubmitButton variant="danger">Remove</SubmitButton>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
