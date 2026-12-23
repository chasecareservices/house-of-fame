import Image from "next/image";
import Link from "next/link";
import { EventCard, ProductCard } from "@/components/site/cards";
import { Gallery } from "@/components/site/gallery";
import { HeroSlideshow, type Slide } from "@/components/site/hero-slideshow";
import { Section } from "@/components/site/section";
import { getEvents, getFeaturedProducts, getLookbook, getSettings } from "@/lib/data";
import type { Metadata } from "next";
import { phoneNumbers } from "@/lib/media";
import { jsonLd, site, siteUrl } from "@/lib/site";
import { heroSlides, workHighlights } from "@/lib/work";
import { publicUrl } from "@/lib/storage";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function FashionPage() {
  const [settings, featured, lookbook, events] = await Promise.all([
    getSettings(),
    getFeaturedProducts(),
    getLookbook(8),
    getEvents(),
  ]);
  const hero = publicUrl("site", settings.hero_image_path);
  // A hero photo set in Admin -> Settings leads the slideshow.
  const slides: Slide[] = hero ? [{ url: hero, alt: "", caption: site.name }, ...heroSlides] : heroSlides;
  const nextEvent = events.upcoming[0] ?? null;
  const teaser = firstParagraph(settings.about_story);

  // Tells Google who House of Fame is (name, logo, contacts, social profiles).
  const organizationLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: site.name,
        url: siteUrl,
        logo: `${siteUrl}/brand/hof-logo.png`,
        description: site.description,
        foundingDate: "2014",
        founder: { "@type": "Person", name: "Nana Mensah" },
        email: settings.contact_email || undefined,
        telephone: phoneNumbers(settings.contact_phone)[0]?.label,
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.address.split("\n")[0] || undefined,
          addressLocality: "Accra",
          addressCountry: "GH",
        },
        sameAs: [settings.instagram_url, settings.facebook_url, settings.tiktok_url].filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: site.name,
        url: siteUrl,
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationLd) }} />
      {/* Hero: model slideshow. Phones: full screen behind the title. Large screens: title on the
          left, the photos in a full-height panel on the right (portrait photos crop best that way). */}
      <section className="relative isolate overflow-hidden bg-foreground text-white lg:grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2">
        <div className="relative flex min-h-[calc(100svh-4rem)] items-end lg:order-2 lg:min-h-0">
          <HeroSlideshow slides={slides} className="absolute inset-0" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent lg:from-black/40 lg:via-transparent" />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-28 sm:px-6 lg:pointer-events-auto lg:static lg:flex lg:flex-col lg:justify-end lg:px-12 lg:pb-16 xl:pl-[max(3rem,calc((100vw-72rem)/2+1.5rem))]">
          <p className="text-[0.7rem] tracking-[0.35em] uppercase opacity-85">Accra · Since 2014</p>
          <h1 className="mt-5 font-display text-6xl leading-[0.95] font-medium sm:text-8xl">
            {settings.hero_title || site.name}
          </h1>
          <p className="mt-6 text-sm tracking-[0.25em] uppercase opacity-90">{settings.hero_subtitle || site.tagline}</p>
          <div className="pointer-events-auto mt-10 flex flex-wrap gap-3">
            <Link
              href="/models"
              className="bg-white px-8 py-4 text-xs font-medium tracking-[0.2em] text-foreground uppercase transition hover:bg-accent"
            >
              Book a model
            </Link>
            <Link
              href="/shop"
              className="border border-white/70 px-8 py-4 text-xs font-medium tracking-[0.2em] uppercase transition hover:bg-white hover:text-foreground"
            >
              Shop now
            </Link>
          </div>
        </div>
      </section>

      {/* Our work */}
      <Section title="Our work" link={{ label: "See all our work", href: "/about#work" }}>
        <Gallery photos={workHighlights} aspect="aspect-[4/5]" columns="grid-cols-2 sm:grid-cols-3" />
      </Section>


      {/* Who we are: the team photo beside the client's About text and an index of the site */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:items-center lg:gap-20">
          <div className="relative aspect-[4/5] overflow-hidden bg-surface">
            <Image
              src="/team/team-group-2.webp"
              alt="The House of Fame team"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="font-display text-4xl font-medium sm:text-5xl">{site.name}</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">{teaser || site.description}</p>
            <Link
              href="/about"
              className="mt-6 inline-block text-xs font-medium tracking-[0.2em] uppercase underline underline-offset-8"
            >
              About us
            </Link>
            <nav aria-label="Explore" className="mt-12">
              <ul className="border-t border-foreground/15">
                {[
                  { href: "/models", label: "Models" },
                  { href: "/events", label: "Shows & Events" },
                  { href: "/team", label: "Team" },
                  { href: "/shop", label: "Shop" },
                ].map((l, i) => (
                  <li key={l.href} className="border-b border-foreground/15">
                    <Link href={l.href} className="group flex items-baseline gap-6 py-4">
                      <span className="text-xs text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      <span className="font-display text-2xl transition group-hover:translate-x-1 group-hover:text-brand">
                        {l.label}
                      </span>
                      <span className="ml-auto text-muted transition group-hover:text-foreground" aria-hidden="true">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <Section title="Featured pieces" link={{ label: "Shop all", href: "/shop" }}>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {featured.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} href={`/shop/${p.slug}`} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Lookbook */}
      {lookbook.length > 0 && (
        <Section title="The designs">
          <Gallery
            columns="grid-cols-2 sm:grid-cols-4"
            photos={lookbook.flatMap((l) => {
              const url = publicUrl("products", l.path);
              return url ? [{ url, alt: l.alt }] : [];
            })}
          />
        </Section>
      )}

      {/* Next show */}
      {nextEvent && (
        <Section title="Next show" link={{ label: "All shows & events", href: "/events" }}>
          <div className="max-w-xl">
            <EventCard event={nextEvent} />
          </div>
        </Section>
      )}
    </>
  );
}

function firstParagraph(text: string): string {
  const p = text.split(/\n\s*\n/)[0]?.trim() ?? "";
  return p.length > 280 ? `${p.slice(0, 277).trimEnd()}…` : p;
}
