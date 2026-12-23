import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingForm } from "@/components/forms/booking-form";
import { getModel, getModels } from "@/lib/data";
import { publicUrl } from "@/lib/storage";

export async function generateMetadata({ params }: PageProps<"/models/[slug]">): Promise<Metadata> {
  const model = await getModel((await params).slug);
  if (!model) return {};
  const photo = model.model_images[0]?.storage_path;
  return {
    title: model.name,
    description: model.bio.slice(0, 160) || undefined,
    alternates: { canonical: `/models/${model.slug}` },
    openGraph: photo ? { images: [publicUrl("models", photo) ?? ""] } : undefined,
  };
}

export default function ModelPage({ params }: PageProps<"/models/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link href="/models" className="text-sm text-muted hover:text-foreground">
        ← All models
      </Link>
      <Suspense fallback={<p className="py-20 text-center text-muted">Loading…</p>}>
        <ModelProfile params={params} />
      </Suspense>
    </div>
  );
}

async function ModelProfile({ params }: Pick<PageProps<"/models/[slug]">, "params">) {
  const { slug } = await params;
  const [model, models] = await Promise.all([getModel(slug), getModels()]);
  if (!model) notFound();

  const stats = [
    ["Age", model.age],
    ["Height", model.height],
    ["Chest", model.bust],
    ["Waist", model.waist],
    ["Hips", model.hips],
    ["Shoe", model.shoe_size],
  ].filter(([, v]) => v);

  const photos = model.model_images.flatMap((i) => {
    const url = publicUrl("models", i.storage_path);
    return url ? [{ url, alt: model.name }] : [];
  });
  const [first, ...rest] = photos;

  return (
    <>
      {/* Name and details beside the first photo */}
      <div className="mt-8 grid items-center gap-10 md:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div className="order-2 text-center md:order-1">
          <h1 className="font-display text-4xl font-medium tracking-[0.15em] text-brand uppercase sm:text-5xl">
            {model.name}
          </h1>
          {stats.length > 0 && (
            <dl className="mt-8 space-y-4">
              {stats.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-lg">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {model.categories && (
            <p className="mt-8 text-sm font-semibold tracking-[0.2em] uppercase">{model.categories}</p>
          )}
          {model.bio && <p className="mx-auto mt-6 max-w-sm whitespace-pre-line text-muted">{model.bio}</p>}
          <a
            href="#book"
            className="mt-10 inline-block bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase transition hover:bg-brand"
          >
            Book {model.name.split(" ")[0]}
          </a>
        </div>
        <div className="order-1 md:order-2">
          {first ? (
            <div className="relative aspect-[5/7] overflow-hidden bg-surface">
              <Image
                src={first.url}
                alt={first.alt}
                fill
                priority
                sizes="(min-width: 768px) 55vw, 100vw"
                className="object-cover object-top"
              />
            </div>
          ) : (
            <p className="py-20 text-center text-muted">Photos coming soon.</p>
          )}
        </div>
      </div>

      {/* The rest of the photos, two per row */}
      {rest.length > 0 && (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {rest.map((p) => (
            <li key={p.url} className="relative aspect-[3/4] overflow-hidden bg-surface">
              <Image
                src={p.url}
                alt={p.alt}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover object-top"
              />
            </li>
          ))}
        </ul>
      )}

      <section id="book" className="mt-20 scroll-mt-24 border-t border-border pt-12">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-medium">Book {model.name.split(" ")[0]}</h2>
          <div className="mt-6">
            <BookingForm models={models.map((m) => ({ id: m.id, name: m.name }))} selectedModelId={model.id} />
          </div>
        </div>
      </section>
    </>
  );
}
