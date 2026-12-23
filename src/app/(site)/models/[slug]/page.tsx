import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingForm } from "@/components/forms/booking-form";
import { Gallery } from "@/components/site/gallery";
import { getModel, getModels } from "@/lib/data";
import { publicUrl } from "@/lib/storage";

export async function generateMetadata({ params }: PageProps<"/models/[slug]">): Promise<Metadata> {
  const model = await getModel((await params).slug);
  if (!model) return {};
  const photo = model.model_images[0]?.storage_path;
  return {
    title: `${model.name} – Model in Accra`,
    description:
      model.bio.slice(0, 160) || `${model.name} is a model with House of Fame in Accra, Ghana. Send a booking request.`,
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
    ["Height", model.height],
    ["Bust / chest", model.bust],
    ["Waist", model.waist],
    ["Hips", model.hips],
    ["Shoe", model.shoe_size],
  ].filter(([, v]) => v);

  const photos = model.model_images.flatMap((i) => {
    const url = publicUrl("models", i.storage_path);
    return url ? [{ url, alt: model.name }] : [];
  });

  return (
    <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_22rem]">
      <div>
        <h1 className="font-display text-5xl font-bold">{model.name}</h1>
        {stats.length > 0 && (
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
                <dd className="text-lg font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {model.bio && <p className="mt-6 max-w-2xl whitespace-pre-line text-lg text-muted">{model.bio}</p>}
        <div className="mt-10">
          {photos.length ? <Gallery photos={photos} /> : <p className="text-muted">Photos coming soon.</p>}
        </div>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-border bg-white p-6">
          <h2 className="font-display text-2xl font-bold">Book {model.name.split(" ")[0]}</h2>
          <div className="mt-4">
            <BookingForm models={models.map((m) => ({ id: m.id, name: m.name }))} selectedModelId={model.id} compact />
          </div>
        </div>
      </aside>
    </div>
  );
}
