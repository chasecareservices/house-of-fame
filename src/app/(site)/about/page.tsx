import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { ContactForm } from "@/components/forms/contact-form";
import { BrandCard, TextCard } from "@/components/site/footprints";
import { Gallery } from "@/components/site/gallery";
import { Section } from "@/components/site/section";
import { SocialLinks } from "@/components/site/social-links";
import { getSettings } from "@/lib/data";
import { brands, clients, honours, shows } from "@/lib/footprints";
import { phoneNumbers, whatsappLink } from "@/lib/media";
import { work } from "@/lib/work";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "House of Fame is an Accra-based boutique agency for models, talent, events, fashion shows and TV and online content, since 2014.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const s = await getSettings();
  const whatsapp = whatsappLink(s.whatsapp_number);
  const phones = phoneNumbers(s.contact_phone);

  return (
    <>
      <PageIntro title="About Us">
        An Accra-based boutique agency for models, talent, events and media, since 2014.
      </PageIntro>

      <Section title="Our story">
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div className="max-w-none space-y-4 text-lg whitespace-pre-line text-muted">
            {s.about_story || "Our story is coming soon."}
          </div>
          <div className="space-y-6">
            {s.mission && <Statement title="Mission" text={s.mission} />}
            {s.vision && <Statement title="Vision" text={s.vision} />}
            <div className="rounded-xl border border-border bg-white p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">Notable clients</h3>
              <ul className="mt-3 space-y-2">
                {clients.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span aria-hidden="true" className="text-accent">
                      ●
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section id="work" eyebrow="Portfolio" title="Our work" className="pt-0">
        <div className="space-y-12">
          {work.map((g) => (
            <div key={g.client}>
              <h3 className="font-display text-xl font-semibold">{g.client}</h3>
              <p className="mt-1 mb-4 text-sm text-muted">{g.note}</p>
              <Gallery photos={g.photos} aspect="aspect-[4/5]" columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" />
            </div>
          ))}
        </div>
      </Section>

      <Section id="footprints" eyebrow="What we do" title="Our footprints" className="pt-0">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <BrandCard key={b.name} item={b} />
          ))}
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <div>
            <h3 className="font-display text-2xl font-semibold">Honours</h3>
            <div className="mt-4 space-y-4">
              {honours.map((h) => (
                <TextCard key={h.name} item={h} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-display text-2xl font-semibold">TV & online shows</h3>
            <div className="mt-4 space-y-4">
              {shows.map((h) => (
                <TextCard key={h.name} item={h} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <section id="contact" className="scroll-mt-20 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">Get in touch</h2>
            <dl className="mt-6 space-y-4">
              {s.address && (
                <Contact label="Visit us" value={<span className="whitespace-pre-line">{s.address}</span>} />
              )}
              {phones.length > 0 && (
                <Contact
                  label="Call"
                  value={
                    <span className="flex flex-col">
                      {phones.map((p) => (
                        <a key={p.href} href={p.href} className="hover:text-brand">
                          {p.label}
                        </a>
                      ))}
                    </span>
                  }
                />
              )}
              {whatsapp && (
                <Contact
                  label="WhatsApp"
                  value={
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                      Chat with us
                    </a>
                  }
                />
              )}
              {s.contact_email && (
                <Contact
                  label="Email"
                  value={
                    <a href={`mailto:${s.contact_email}`} className="hover:text-brand">
                      {s.contact_email}
                    </a>
                  }
                />
              )}
            </dl>
            <div className="mt-6">
              <SocialLinks settings={s} className="hover:text-brand" />
            </div>
            {s.map_embed_url && (
              <div className="mt-8 aspect-video overflow-hidden rounded-xl border border-border">
                <iframe
                  src={s.map_embed_url}
                  title="Map showing our location"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full"
                />
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
            <h3 className="mb-4 font-display text-2xl font-bold">Send us a message</h3>
            <ContactForm />
          </div>
        </div>
      </section>

      <Section id="delivery" title="Delivery & returns">
        <div className="grid gap-10 md:grid-cols-2">
          <Policy title="Delivery" text={s.delivery_policy} />
          <Policy title="Returns & exchanges" text={s.returns_policy} />
        </div>
      </Section>
    </>
  );
}

function Statement({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border-l-4 border-brand bg-surface p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{title}</p>
      <p className="mt-2 whitespace-pre-line">{text}</p>
    </div>
  );
}

function Contact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 text-lg">{value}</dd>
    </div>
  );
}

function Policy({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="mt-3 whitespace-pre-line text-muted">
        {text || "Details coming soon. Please contact us with any questions."}
      </p>
    </div>
  );
}
