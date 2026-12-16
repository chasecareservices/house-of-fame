"use server";

import { requireAdmin } from "@/lib/auth";
import { type ActionState, changed, friendlyError, int, makeSlug, text } from "@/lib/admin-actions";
import { tags } from "@/lib/cache-tags";

export async function addCategory(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const name = text(formData, "name");
  if (!name) return { error: "Enter a name." };
  const { error } = await supabase
    .from("categories")
    .insert({ name, slug: makeSlug(name, 0), sort_order: int(formData, "sort_order") });
  if (error) return { error: friendlyError(error) };
  changed(tags.categories, tags.products);
  return { message: "Added." };
}

export async function updateCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = text(formData, "name");
  if (!name) return;
  const { error } = await supabase
    .from("categories")
    .update({ name, sort_order: int(formData, "sort_order") })
    .eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed(tags.categories, tags.products);
}

export async function deleteCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("categories").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed(tags.categories, tags.products);
}
