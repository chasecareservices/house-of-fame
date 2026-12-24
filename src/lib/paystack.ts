import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Paystack's redirect checkout: we create a transaction, send the customer to
// Paystack's secure page (card or Mobile Money), then confirm the result by
// webhook and by verifying the transaction. Card details never touch our site.

const API = process.env.PAYSTACK_API_BASE ?? "https://api.paystack.co"; // override only in tests

function secretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set.");
  return key;
}

export function paystackConfigured(): boolean {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

/** "live" or "test" from the key's prefix, "invalid" for anything else; null when unset. Never the key itself. */
export function paystackMode(): "live" | "test" | "invalid" | null {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) return null;
  if (key.startsWith("sk_live_")) return "live";
  if (key.startsWith("sk_test_")) return "test";
  return "invalid";
}

/** Asks Paystack whether the key works, without creating anything. */
export async function checkPaystackKey(): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await call("/transaction?perPage=1");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not reach Paystack." };
  }
}

type PaystackResponse<T> = { status: boolean; message: string; data: T };

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    signal: AbortSignal.timeout(15_000),
  });
  const body = (await res.json().catch(() => null)) as PaystackResponse<T> | null;
  if (!res.ok || !body?.status) {
    throw new Error(`Paystack ${path}: ${body?.message ?? res.statusText}`);
  }
  return body.data;
}

export async function initializeTransaction(input: {
  email: string;
  amount: number; // pesewas
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<{ authorization_url: string; reference: string }> {
  return call("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: input.amount,
      currency: "GHS",
      reference: input.reference,
      callback_url: input.callbackUrl,
      channels: ["card", "mobile_money"],
      metadata: input.metadata,
    }),
  });
}

export type PaystackTransaction = {
  status: string; // "success", "failed", "abandoned", …
  reference: string;
  amount: number;
  currency: string;
  channel: string;
  paid_at: string | null;
};

export async function verifyTransaction(reference: string): Promise<PaystackTransaction> {
  return call(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** Checks the x-paystack-signature header (HMAC-SHA512 of the raw body). */
export function validSignature(rawBody: string, signature: string | null): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!signature || !key) return false;
  const expected = createHmac("sha512", key).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
