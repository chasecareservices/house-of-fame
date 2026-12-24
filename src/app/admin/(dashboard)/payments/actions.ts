"use server";

import { requireAdmin } from "@/lib/auth";
import type { ActionState } from "@/lib/admin-actions";
import { checkPaystackKey, paystackConfigured } from "@/lib/paystack";

export async function testPaystack(): Promise<ActionState> {
  await requireAdmin();
  if (!paystackConfigured()) return { error: "No Paystack key is set yet." };
  const result = await checkPaystackKey();
  return result.ok
    ? { message: "Connected: Paystack accepted the key." }
    : { error: `Paystack refused the key (${result.error}). Check it was copied in full.` };
}
