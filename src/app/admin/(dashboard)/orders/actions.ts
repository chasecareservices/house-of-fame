"use server";

import { requireAdmin } from "@/lib/auth";
import { type ActionState, changed, friendlyError, text } from "@/lib/admin-actions";
import { orderStatuses, type OrderStatus } from "@/lib/types";

export async function updateOrder(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const status = text(formData, "status") as OrderStatus;
  if (!orderStatuses.includes(status)) return { error: "Choose a valid status." };
  const { error } = await supabase
    .from("orders")
    .update({ status, admin_notes: text(formData, "admin_notes") })
    .eq("id", id);
  if (error) return { error: friendlyError(error) };
  changed();
  return { message: "Saved." };
}
