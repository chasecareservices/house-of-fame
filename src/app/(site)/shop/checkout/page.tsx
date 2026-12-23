import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { getShippingZones } from "@/lib/data";
import { paystackConfigured } from "@/lib/paystack";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const zones = (await getShippingZones()).filter((z) => z.is_active);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-medium">Checkout</h1>
      <div className="mt-8">
        <CheckoutForm zones={zones} paymentsReady={paystackConfigured()} />
      </div>
    </div>
  );
}
