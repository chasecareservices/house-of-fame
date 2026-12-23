import Image from "next/image";
import Link from "next/link";
import type { EventWithMedia, ModelWithImages, ProductWithImages } from "@/lib/data";
import { formatDate, priceLabel } from "@/lib/format";
import { publicUrl } from "@/lib/storage";
import type { Event } from "@/lib/types";

function PhotoPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-surface font-display text-4xl text-border">
      {label.slice(0, 1)}
    </div>
  );
}

export function ModelCard({ model }: { model: ModelWithImages }) {
  const url = publicUrl("models", model.model_images[0]?.storage_path);
  return (
    <Link href={`/models/${model.slug}`} className="group block">
      <div className="relative aspect-[5/7] overflow-hidden bg-surface">
        {url ? (
          <Image
            src={url}
            alt={model.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover object-top transition duration-500 group-hover:scale-105"
          />
        ) : (
          <PhotoPlaceholder label={model.name} />
        )}
      </div>
      <p className="mt-3 text-center font-display text-lg font-medium tracking-[0.15em] uppercase group-hover:text-brand">
        {model.name}
      </p>
      {(model.age || model.height) && (
        <p className="text-center text-sm text-muted">{[model.age, model.height].filter(Boolean).join(" | ")}</p>
      )}
    </Link>
  );
}

export function EventCard({ event }: { event: Event | EventWithMedia }) {
  const url = publicUrl("events", event.cover_image_path);
  return (
    <Link href={`/events/${event.slug}`} className="group block overflow-hidden rounded-xl border border-border bg-white">
      <div className="relative aspect-video bg-surface">
        {url ? (
          <Image
            src={url}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <PhotoPlaceholder label={event.title} />
        )}
      </div>
      <div className="p-5">
        <p className="text-sm font-semibold text-brand">{formatDate(event.starts_at, true)}</p>
        <p className="mt-1 font-display text-xl font-medium">{event.title}</p>
        {event.venue && <p className="mt-1 text-sm text-muted">{event.venue}</p>}
      </div>
    </Link>
  );
}

export function ProductCard({ product, href }: { product: ProductWithImages; href: string }) {
  const url = publicUrl("products", product.product_images[0]?.storage_path);
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-surface">
        {url ? (
          <Image
            src={url}
            alt={product.product_images[0]?.alt || product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <PhotoPlaceholder label={product.name} />
        )}
      </div>
      <p className="mt-3 font-medium group-hover:text-brand">{product.name}</p>
      <p className="text-sm text-muted">{priceLabel(product.price)}</p>
    </Link>
  );
}
