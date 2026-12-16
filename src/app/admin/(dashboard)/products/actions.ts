"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import {
  type ActionState,
  changed,
  checked,
  friendlyError,
  removeFiles,
  insertWithSlug,
  int,
  text,
  UNIQUE_VIOLATION,
} from "@/lib/admin-actions";
import { tags } from "@/lib/cache-tags";
import { parseCedis } from "@/lib/format";

const productSchema = z.object({
  name: z.string().min(1, "Name is required."),
  description: z.string(),
  category_id: z.string().uuid().nullable(),
  price: z.number({ message: "Enter a valid price, e.g. 250 or 250.00." }).int().min(0),
  is_featured: z.boolean(),
  is_published: z.boolean(),
});

function readProduct(formData: FormData) {
  return productSchema.safeParse({
    name: text(formData, "name"),
    description: text(formData, "description"),
    category_id: text(formData, "category_id") || null,
    price: parseCedis(text(formData, "price")) ?? undefined,
    is_featured: checked(formData, "is_featured"),
    is_published: checked(formData, "is_published"),
  });
}

export async function createProduct(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = readProduct(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const result = await insertWithSlug(supabase, "products", parsed.data, parsed.data.name);
  if ("error" in result) return result;
  changed(tags.products);
  redirect(`/admin/products/${result.id}?created=1`);
}

export async function updateProduct(
  id: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const parsed = readProduct(formData);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await supabase.from("products").update(parsed.data).eq("id", id);
  if (error) return { error: friendlyError(error) };
  changed(tags.products);
  return { message: "Saved." };
}

export async function deleteProduct(id: string) {
  const { supabase } = await requireAdmin();
  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "products", (images ?? []).map((i) => i.storage_path));
  changed(tags.products);
  redirect("/admin/products");
}

// --- Sizes, colours and stock ---------------------------------------------

export async function addVariant(
  productId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const size = text(formData, "size");
  const colour = text(formData, "colour");
  if (!size && !colour) return { error: "Enter a size, a colour, or both." };

  const priceText = text(formData, "price_override");
  const price_override = priceText ? parseCedis(priceText) : null;
  if (priceText && price_override === null) return { error: "Enter a valid price." };

  const { error } = await supabase.from("product_variants").insert({
    product_id: productId,
    size,
    colour,
    sku: text(formData, "sku") || null,
    stock_qty: Math.max(0, int(formData, "stock_qty")),
    price_override,
    sort_order: int(formData, "sort_order", 0),
  });
  if (error) {
    return {
      error:
        error.code === UNIQUE_VIOLATION
          ? "That size and colour (or SKU) already exists."
          : friendlyError(error),
    };
  }
  changed(tags.products);
  return { message: "Added." };
}

export async function updateVariantStock(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("product_variants")
    .update({ stock_qty: Math.max(0, int(formData, "stock_qty")) })
    .eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed(tags.products);
}

export async function deleteVariant(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("product_variants").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed(tags.products);
}

// --- Photos -----------------------------------------------------------------

export async function addProductImages(productId: string, paths: string[]) {
  const { supabase } = await requireAdmin();
  const { data: last } = await supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const start = (last?.sort_order ?? -1) + 1;
  const { error } = await supabase.from("product_images").insert(
    paths.map((storage_path, i) => ({
      product_id: productId,
      storage_path,
      sort_order: start + i,
    })),
  );
  if (error) throw new Error(friendlyError(error));
  changed(tags.products);
}

export async function removeProductImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", text(formData, "id"))
    .select("storage_path")
    .single();
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "products", [data.storage_path]);
  changed(tags.products);
}

export async function makeMainProductImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const { data: image } = await supabase
    .from("product_images")
    .select("product_id")
    .eq("id", id)
    .single();
  if (!image) return;
  const { data: first } = await supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", image.product_id)
    .order("sort_order")
    .limit(1)
    .single();
  await supabase
    .from("product_images")
    .update({ sort_order: (first?.sort_order ?? 0) - 1 })
    .eq("id", id);
  changed(tags.products);
}
