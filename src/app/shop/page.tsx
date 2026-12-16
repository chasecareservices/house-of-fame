import type { Metadata } from "next";
import { ComingSoon, PageIntro } from "@/components/page-intro";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <>
      <PageIntro title="Shop">Pay securely by card or Mobile Money. Prices in GH₵.</PageIntro>
      <ComingSoon
        items={[
          "Product grid with photos, names and prices",
          "Filters by type, size, colour and price",
          "Product details, cart and checkout",
          "Card and Mobile Money payments via Paystack",
        ]}
      />
    </>
  );
}
