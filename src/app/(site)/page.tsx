import Image from "next/image";
import Link from "next/link";
import { EventCard, ProductCard } from "@/components/site/cards";
import { Gallery } from "@/components/site/gallery";
import { Section } from "@/components/site/section";
import { SocialLinks } from "@/components/site/social-links";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { getEvents, getFeaturedProducts, getLookbook, getSettings } from "@/lib/data";
import { site } from "@/lib/site";
import { publicUrl } from "@/lib/storage";

export default async function FashionPage() {
  const [settings, featured, lookbook, events] = await Promise.all([
    getSettings(),
    getFeaturedProducts(),
    getLookbook(8),
    getEvents(),
  ]);
  const hero = publicUrl("site", settings.hero_image_path);
  const nextEvent = events.upcoming[0] ?? null;
  const teaser = firstParagraph(settings.about_story);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-foreground text-background">
        {hero && (
          <>
            <Image src={hero} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />
          </>
        )}
        <div className="mx-auto flex min-h-[75vh] max-w-6xl flex-col justify-center px-4 py-24 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent">
            The latest collection
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight font-bold sm:text-7xl">
            {settings.hero_title || site.name}
          </h1>
          <p className="mt-6 max-w-xl text-lg opacity-90">{settings.hero_subtitle || site.tagline}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="rounded-full bg-brand px-8 py-3 font-semibold text-brand-foreground transition hover:opacity-90"
            >
              Shop Now
            </Link>
            <Link
              href="/events"
              className="rounded-full border border-background/50 px-8 py-3 font-semibold transition hover:border-accent hover:text-accent"
            >
              Shows & Events
            </Link>
          </div>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <Section eyebrow="Shop the collection" title="Featured pieces" link={{ label: "Shop all", href: "/shop" }}>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {featured.map((p) => (
              <li key={p.id}>
                {/* Product pages arrive with the shop (step 4); link to the shop for now. */}
                <ProductCard product={p} href="/shop" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Lookbook */}
      {lookbook.length > 0 && (
        <Section eyebrow="Lookbook" title="The designs">
          <Gallery
            columns="grid-cols-2 sm:grid-cols-4"
            photos={lookbook.flatMap((l) => {
              const url = publicUrl("products", l.path);
              return url ? [{ url, alt: l.alt }] : [];
            })}
          />
        </Section>
      )}

      {/* Brand teaser */}
      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">Our story</p>
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">More than fashion</h2>
            <p className="mt-4 text-lg text-muted">
              {teaser || "Designs, models and runway shows from the heart of Accra."}
            </p>
            <Link href="/about" className="mt-6 inline-block font-semibold text-brand hover:underline">
              About us →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TeaserLink href="/models" title="Our models" text="Meet the faces of the brand and book a model." />
            <TeaserLink href="/events" title="Shows & events" text="Runway shows, launches and galleries." />
            <TeaserLink href="/team" title="The team" text="The people behind every collection." />
            <TeaserLink href="/shop" title="Shop online" text="Pay by card or Mobile Money." />
          </div>
        </div>
      </section>

      {/* Next show */}
      {nextEvent && (
        <Section eyebrow="Coming up" title="Next show" link={{ label: "All shows & events", href: "/events" }}>
          <div className="max-w-xl">
            <EventCard event={nextEvent} />
          </div>
        </Section>
      )}

      {/* Newsletter & social */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl bg-brand px-6 py-12 text-brand-foreground sm:px-12">
          <h2 className="font-display text-3xl font-bold">Be first to know</h2>
          <p className="mt-2 max-w-xl opacity-90">
            New collections, restocks and show dates, straight to your inbox.
          </p>
          <div className="mt-6">
            <NewsletterForm tone="brand" />
          </div>
          <div className="mt-6">
            <SocialLinks settings={settings} className="underline-offset-4 hover:underline" />
          </div>
        </div>
      </section>
    </>
  );
}

function TeaserLink({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link href={href} className="group rounded-xl border border-border bg-white p-5 transition hover:border-brand">
      <p className="font-display text-lg font-bold group-hover:text-brand">{title}</p>
      <p className="mt-1 text-sm text-muted">{text}</p>
    </Link>
  );
}

function firstParagraph(text: string): string {
  const p = text.split(/\n\s*\n/)[0]?.trim() ?? "";
  return p.length > 280 ? `${p.slice(0, 277).trimEnd()}…` : p;
}
