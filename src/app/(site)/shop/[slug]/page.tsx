import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToCart } from "@/components/shop/add-to-cart";
import { ProductPhotos } from "@/components/shop/product-photos";
import { getShopProduct } from "@/lib/data";
import { jsonLd, site, siteUrl } from "@/lib/site";
import { publicUrl } from "@/lib/storage";

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const product = await getShopProduct((await params).slug);
  if (!product) return {};
  const image = publicUrl("products", product.product_images[0]?.storage_path);
  return {
    title: product.name,
    description: product.description.slice(0, 160) || undefined,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: image ? { images: [image] } : undefined,
  };
}

export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/shop" className="text-sm text-muted hover:text-foreground">
        ← Back to shop
      </Link>
      <Suspense fallback={<p className="py-32 text-center text-muted">Loading…</p>}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/shop/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getShopProduct(slug);
  if (!product) notFound();

  const photos = product.product_images.flatMap((i) => {
    const url = publicUrl("products", i.storage_path);
    return url ? [{ url, alt: i.alt || product.name }] : [];
  });

  // Structured data so search engines can show price and availability.
  // Left out until a price is set, as Google rejects products priced at 0.
  const priced = product.product_variants.filter((v) => (v.price_override ?? product.price) > 0);
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || undefined,
    image: photos.map((p) => p.url),
    sku: product.slug,
    brand: { "@type": "Brand", name: site.name },
    offers: priced.map((v) => ({
      "@type": "Offer",
      sku: v.sku || undefined,
      name: [v.size, v.colour].filter(Boolean).join(" / ") || product.name,
      price: ((v.price_override ?? product.price) / 100).toFixed(2),
      priceCurrency: "GHS",
      availability: v.stock_qty > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${siteUrl}/shop/${product.slug}`,
    })),
  };

  return (
    <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
      {priced.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productLd) }} />
      )}
      <ProductPhotos photos={photos} name={product.name} />
      <div>
        {product.categories && (
          <Link
            href={`/shop?category=${product.categories.slug}`}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-brand"
          >
            {product.categories.name}
          </Link>
        )}
        <h1 className="mt-2 font-display text-4xl font-bold">{product.name}</h1>
        <AddToCart
          product={{
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: photos[0]?.url ?? null,
          }}
          variants={product.product_variants.map((v) => ({
            id: v.id,
            size: v.size,
            colour: v.colour,
            stock: v.stock_qty,
            price: v.price_override ?? product.price,
          }))}
        />
        {product.description && (
          <div className="mt-10 border-t border-border pt-6">
            <h2 className="font-semibold">Details</h2>
            <p className="mt-2 whitespace-pre-line text-muted">{product.description}</p>
          </div>
        )}
        <div className="mt-6 border-t border-border pt-6 text-sm text-muted">
          <p>Delivery in Accra, across Ghana and internationally. Pay by card or Mobile Money.</p>
          <Link href="/about#delivery" className="mt-1 inline-block font-semibold text-brand hover:underline">
            Delivery & returns →
          </Link>
        </div>
      </div>
    </div>
  );
}
