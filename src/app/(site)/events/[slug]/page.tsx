import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Gallery } from "@/components/site/gallery";
import { getEvent } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { videoEmbedUrl } from "@/lib/media";
import { jsonLd, site, siteUrl } from "@/lib/site";
import { publicUrl } from "@/lib/storage";

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return {};
  const cover = publicUrl("events", event.cover_image_path);
  return {
    title: event.title,
    description:
      event.description.slice(0, 160) || `${event.title} by House of Fame${event.venue ? `, ${event.venue}` : ""}.`,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: cover ? { images: [cover] } : undefined,
  };
}

export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<p className="py-32 text-center text-muted">Loading…</p>}>
      <EventDetails params={params} />
    </Suspense>
  );
}

async function EventDetails({ params }: Pick<PageProps<"/events/[slug]">, "params">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const cover = publicUrl("events", event.cover_image_path);
  const photos = event.event_media.flatMap((m) => {
    const url = m.kind === "photo" ? publicUrl("events", m.storage_path) : null;
    return url ? [{ url, alt: m.caption || event.title }] : [];
  });
  const videos = event.event_media.flatMap((m) => {
    const src = m.kind === "video" ? videoEmbedUrl(m.video_url) : null;
    return src ? [{ id: m.id, src, caption: m.caption }] : [];
  });

  // Event details for Google (date, place, organiser).
  const eventLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.starts_at,
    description: event.description || undefined,
    image: [cover, ...photos.map((p) => p.url)].filter(Boolean),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue || "Accra",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Accra",
        addressCountry: "GH",
      },
    },
    organizer: { "@type": "Organization", name: site.name, url: siteUrl },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(eventLd) }} />
      <section className="relative isolate bg-foreground text-background">
        {cover && (
          <>
            <Image src={cover} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-black/60" />
          </>
        )}
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <Link href="/events" className="text-sm opacity-80 hover:opacity-100">
            ← All shows & events
          </Link>
          <p className="mt-6 font-semibold text-accent">{formatDate(event.starts_at, true)}</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl font-bold sm:text-6xl">{event.title}</h1>
          {event.venue && <p className="mt-3 text-lg opacity-90">{event.venue}</p>}
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6">
        {event.description && <p className="max-w-3xl whitespace-pre-line text-lg text-muted">{event.description}</p>}

        {videos.length > 0 && (
          <section>
            <h2 className="mb-6 font-display text-3xl font-bold">Videos</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {videos.map((v) => (
                <figure key={v.id}>
                  <div className="aspect-video overflow-hidden rounded-xl bg-black">
                    <iframe
                      src={v.src}
                      title={v.caption || event.title}
                      loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  </div>
                  {v.caption && <figcaption className="mt-2 text-sm text-muted">{v.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        {photos.length > 0 && (
          <section>
            <h2 className="mb-6 font-display text-3xl font-bold">Gallery</h2>
            <Gallery photos={photos} columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" />
          </section>
        )}
      </div>
    </>
  );
}
