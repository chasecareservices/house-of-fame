import Link from "next/link";
import { EventCard, ProductCard } from "@/components/site/cards";
import { Gallery } from "@/components/site/gallery";
import { HeroSlideshow, type Slide } from "@/components/site/hero-slideshow";
import { Section } from "@/components/site/section";
import { SocialLinks } from "@/components/site/social-links";
import { NewsletterForm } from "@/components/forms/newsletter-form";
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
      {/* Hero: text with a model slideshow (background on phones, framed panel on large screens) */}
      <section className="relative isolate overflow-hidden bg-foreground text-background">
        <HeroSlideshow slides={slides} className="absolute inset-0 -z-10 lg:hidden" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground via-foreground/75 to-foreground/30 lg:hidden" />
        {/* Soft gold glow behind the frame */}
        <div
          className="absolute top-1/2 right-[-10%] -z-10 hidden size-[40rem] -translate-y-1/2 rounded-full bg-accent/10 blur-3xl lg:block"
          aria-hidden="true"
        />

        <div className="mx-auto grid min-h-[80vh] max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 lg:min-h-[85vh] lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent">Accra · Since 2014</p>
            <h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight font-bold sm:text-7xl">
              {settings.hero_title || site.name}
            </h1>
            <p className="mt-6 max-w-xl text-lg opacity-90">{settings.hero_subtitle || site.tagline}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/shop"
                className="rounded-full bg-accent px-8 py-3 font-semibold text-foreground transition hover:bg-accent-light"
              >
                Shop Now
              </Link>
              <Link
                href="/models"
                className="rounded-full border border-background/50 px-8 py-3 font-semibold transition hover:border-accent hover:text-accent"
              >
                Book a model
              </Link>
            </div>
            <Link
              href="/events"
              className="mt-8 inline-block text-sm font-medium opacity-80 transition hover:text-accent hover:opacity-100"
            >
              Shows & Events →
            </Link>
          </div>

          {/* Framed slideshow with a gold offset border */}
          <div className="relative mx-auto hidden w-full max-w-md lg:block">
            <div
              className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] border-2 border-accent/70"
              aria-hidden="true"
            />
            <HeroSlideshow
              slides={slides}
              className="relative aspect-[4/5] rounded-[2rem] bg-brand shadow-2xl shadow-black/40"
            />
          </div>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <Section eyebrow="Shop the collection" title="Featured pieces" link={{ label: "Shop all", href: "/shop" }}>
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
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Talents, content, events & media</h2>
            <p className="mt-4 text-lg text-muted">
              {teaser || "An Accra-based boutique agency for models, talent, events, fashion shows and content."}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/about" className="font-semibold text-brand hover:underline">
                About us →
              </Link>
              <Link href="/about#footprints" className="font-semibold text-brand hover:underline">
                Our footprints →
              </Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TeaserLink
              href="/models"
              title="Our models"
              text="Fashion, commercial and fitness models and talent. Book a model."
            />
            <TeaserLink href="/events" title="Shows & events" text="Ghana Menswear Week, Mr. Model Africa and more." />
            <TeaserLink href="/team" title="The team" text="The creatives behind every show and shoot." />
            <TeaserLink
              href="/shop"
              title="Shop online"
              text="Clothing and accessories from designers. Card or Mobile Money."
            />
          </div>
        </div>
      </section>

      {/* Our work */}
      <Section
        eyebrow="Our work"
        title="Campaigns for TECNO, Infinix & Woodin"
        link={{ label: "See all our work", href: "/about#work" }}
      >
        <Gallery photos={workHighlights} aspect="aspect-[4/5]" columns="grid-cols-2 sm:grid-cols-3" />
      </Section>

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
          <p className="mt-2 max-w-xl opacity-90">New collections, restocks and show dates, straight to your inbox.</p>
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
