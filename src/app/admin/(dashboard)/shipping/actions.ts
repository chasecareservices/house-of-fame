"use server";

import { requireAdmin } from "@/lib/auth";
import { type ActionState, changed, checked, friendlyError, int, text } from "@/lib/admin-actions";
import { tags } from "@/lib/cache-tags";
import { parseCedis } from "@/lib/format";

export async function addZone(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const name = text(formData, "name");
  const fee = parseCedis(text(formData, "fee"));
  if (!name) return { error: "Enter a name." };
  if (fee === null) return { error: "Enter a valid fee, e.g. 30 or 30.00." };
  const { error } = await supabase.from("shipping_zones").insert({
    name,
    fee,
    estimated_days: text(formData, "estimated_days"),
    sort_order: int(formData, "sort_order"),
  });
  if (error) return { error: friendlyError(error) };
  changed(tags.shipping);
  return { message: "Added." };
}

export async function updateZone(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const name = text(formData, "name");
  const fee = parseCedis(text(formData, "fee"));
  if (!name) return { error: "Enter a name." };
  if (fee === null) return { error: "Enter a valid fee." };
  const { error } = await supabase
    .from("shipping_zones")
    .update({
      name,
      fee,
      estimated_days: text(formData, "estimated_days"),
      is_active: checked(formData, "is_active"),
      sort_order: int(formData, "sort_order"),
    })
    .eq("id", text(formData, "id"));
  if (error) return { error: friendlyError(error) };
  changed(tags.shipping);
  return { message: "Saved." };
}

export async function deleteZone(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("shipping_zones").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed(tags.shipping);
}
