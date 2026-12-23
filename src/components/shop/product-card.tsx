import Image from "next/image";
import Link from "next/link";
import type { ShopProduct } from "@/lib/data";
import { formatCedis, priceLabel } from "@/lib/format";
import { LOW_STOCK, priceRange, totalStock } from "@/lib/shop";
import { publicUrl } from "@/lib/storage";

export function ShopProductCard({ product }: { product: ShopProduct }) {
  const [main, second] = product.product_images;
  const url = publicUrl("products", main?.storage_path);
  const hover = publicUrl("products", second?.storage_path);
  const stock = totalStock(product.product_variants);
  const { min, max } = priceRange(product.price, product.product_variants);

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-surface">
        {url ? (
          <>
            <Image
              src={url}
              alt={main.alt || product.name}
              fill
              sizes="(min-width: 768px) 30vw, 50vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            {hover && (
              <Image
                src={hover}
                alt=""
                fill
                sizes="(min-width: 768px) 30vw, 50vw"
                className="object-cover opacity-0 transition duration-500 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center font-display text-4xl text-border">
            {product.name.slice(0, 1)}
          </div>
        )}
        {max <= 0 ? (
          <span className="absolute top-3 left-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-foreground">
            Coming soon
          </span>
        ) : stock === 0 ? (
          <span className="absolute top-3 left-3 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">
            Sold out
          </span>
        ) : stock <= LOW_STOCK ? (
          <span className="absolute top-3 left-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-foreground">
            Only {stock} left
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-medium group-hover:text-brand">{product.name}</p>
      <p className="text-sm text-muted">
        {min === max || min <= 0 ? priceLabel(max) : `From ${formatCedis(min)}`}
      </p>
    </Link>
  );
}
