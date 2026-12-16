"use server";

import { requireAdmin } from "@/lib/auth";
import { changed, friendlyError, text } from "@/lib/admin-actions";

export async function setEnquiryRead(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("enquiries")
    .update({ is_read: text(formData, "is_read") === "true" })
    .eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed();
}

export async function deleteEnquiry(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("enquiries").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed();
}
