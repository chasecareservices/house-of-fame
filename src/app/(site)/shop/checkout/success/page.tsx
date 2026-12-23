import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClearCart } from "@/components/shop/clear-cart";
import { formatCedis } from "@/lib/format";
import { confirmPayment } from "@/lib/orders";
import { verifyTransaction } from "@/lib/paystack";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Order status", robots: { index: false } };

export default function SuccessPage({ searchParams }: PageProps<"/shop/checkout/success">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <Suspense fallback={<p className="text-muted">Checking your payment…</p>}>
        <Result searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Result({ searchParams }: Pick<PageProps<"/shop/checkout/success">, "searchParams">) {
  const params = await searchParams;
  const raw = params.reference ?? params.trxref;
  const reference = typeof raw === "string" ? raw.slice(0, 40) : "";

  const db = createAdminClient();
  const load = () =>
    db.from("orders").select("reference, status, total, customer_email").eq("reference", reference).maybeSingle();
  let { data: order } = reference ? await load() : { data: null };

  if (!order) {
    return (
      <Message title="We couldn't find that order">
        If you were charged, please contact us with your payment receipt and we&apos;ll sort it out.
      </Message>
    );
  }

  // The webhook usually confirms first; if not, ask Paystack directly.
  let declined = false;
  if (order.status === "pending") {
    try {
      const tx = await verifyTransaction(reference);
      if (tx.status === "success") {
        await confirmPayment({
          reference,
          amount: tx.amount,
          currency: tx.currency,
          channel: tx.channel,
          paidAt: tx.paid_at,
        });
        // A different query from load(): identical requests in one render are de-duplicated.
        const { data: fresh } = await db.from("orders").select("status").eq("reference", reference).single();
        if (fresh) order = { ...order, status: fresh.status };
      } else if (tx.status === "failed" || tx.status === "abandoned" || tx.status === "reversed") {
        declined = true;
      }
    } catch (err) {
      console.error("Payment check failed:", err);
    }
  }

  if (order.status === "pending" || order.status === "failed" || order.status === "cancelled") {
    const failed = declined || order.status !== "pending";
    return (
      <Message title={failed ? "Payment not completed" : "Waiting for your payment"}>
        {failed
          ? "Your payment didn't go through, so you have not been charged for this order. Your cart has been kept — you can try again."
          : "We haven't received confirmation of your payment yet. If you approved a Mobile Money prompt, refresh this page in a minute."}
        <span className="mt-6 flex justify-center gap-4">
          <Link href="/shop/checkout" className="bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase hover:bg-brand">
            Back to checkout
          </Link>
        </span>
        <span className="mt-4 block text-sm">Order reference: {order.reference}</span>
      </Message>
    );
  }

  return (
    <>
      <ClearCart />
      <Message title="Thank you for your order!">
        We&apos;ve received your payment of {formatCedis(order.total)}. A confirmation has been sent to{" "}
        <strong>{maskEmail(order.customer_email)}</strong>, and we&apos;ll be in touch about delivery.
        <span className="mt-4 block text-sm">Order reference: {order.reference}</span>
        <span className="mt-6 block">
          <Link href="/shop" className="bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase hover:bg-brand">
            Continue shopping
          </Link>
        </span>
      </Message>
    </>
  );
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="font-display text-4xl font-medium">{title}</h1>
      <p className="mt-4 text-lg text-muted">{children}</p>
    </div>
  );
}

/** "kofi.mensah@gmail.com" -> "ko•••@gmail.com": enough to recognise, not to read off a shared link. */
function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return "your email";
  return `${name.slice(0, 2)}•••@${domain}`;
}
