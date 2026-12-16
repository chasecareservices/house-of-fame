"use server";

import { requireAdmin } from "@/lib/auth";
import { changed, friendlyError, text } from "@/lib/admin-actions";
import { bookingStatuses, type BookingStatus } from "@/lib/types";

export async function setBookingStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const status = text(formData, "status") as BookingStatus;
  if (!bookingStatuses.includes(status)) return;
  const { error } = await supabase.from("model_bookings").update({ status }).eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed();
}

export async function deleteBooking(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("model_bookings").delete().eq("id", text(formData, "id"));
  if (error) throw new Error(friendlyError(error));
  changed();
}
