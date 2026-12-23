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
    "House of Fame (HOF) is an Accra based boutique agency established in 2014. The Agency specializes in Models, talent and Event management, Fashion show Consulting and production, TV and Online Content production.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const s = await getSettings();
  const whatsapp = whatsappLink(s.whatsapp_number);
  const phones = phoneNumbers(s.contact_phone);

  return (
    <>
      <PageIntro title="About Us" />

      <Section title="Our story">
        <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div className="max-w-none space-y-4 text-xl leading-relaxed whitespace-pre-line">
            {s.about_story || "Our story is coming soon."}
          </div>
          <div className="space-y-6">
            {s.mission && <Statement title="Mission" text={s.mission} />}
            {s.vision && <Statement title="Vision" text={s.vision} />}
            <div>
              <h3 className="text-xs tracking-[0.25em] text-muted uppercase">Notable clients</h3>
              <ul className="mt-3 border-t border-foreground/15">
                {clients.map((c) => (
                  <li key={c} className="border-b border-foreground/15 py-3 font-display text-lg">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section id="work" title="Our work" className="pt-0">
        <div className="space-y-12">
          {work.map((g) => (
            <div key={g.client}>
              <h3 className="mb-5 text-xs tracking-[0.25em] uppercase">{g.client}</h3>
              <Gallery photos={g.photos} aspect="aspect-[4/5]" columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" />
            </div>
          ))}
        </div>
      </Section>

      <Section id="footprints" title="Our footprints" className="pt-0">
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b) => (
            <BrandCard key={b.name} item={b} />
          ))}
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          <div>
            <h3 className="text-xs tracking-[0.25em] text-muted uppercase">Honours</h3>
            <div className="mt-4">
              {honours.map((h) => (
                <TextCard key={h.name} item={h} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xs tracking-[0.25em] text-muted uppercase">TV & online shows</h3>
            <div className="mt-4">
              {shows.map((h) => (
                <TextCard key={h.name} item={h} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <section id="contact" className="scroll-mt-20 bg-surface">
        <div className="mx-auto grid max-w-6xl gap-16 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-medium sm:text-6xl">Get in touch</h2>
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
          <div>
            <h3 className="mb-6 text-xs tracking-[0.25em] text-muted uppercase">Send us a message</h3>
            <ContactForm />
          </div>
        </div>
      </section>

      {/* Shown once delivery or returns text is added in Admin -> Settings. */}
      {(s.delivery_policy || s.returns_policy) && (
        <Section id="delivery" title="Delivery & returns">
          <div className="grid gap-10 md:grid-cols-2">
            {s.delivery_policy && <Policy title="Delivery" text={s.delivery_policy} />}
            {s.returns_policy && <Policy title="Returns & exchanges" text={s.returns_policy} />}
          </div>
        </Section>
      )}
    </>
  );
}

function Statement({ title, text }: { title: string; text: string }) {
  return (
    <div className="border-t border-foreground/15 pt-4">
      <p className="text-xs tracking-[0.25em] text-muted uppercase">{title}</p>
      <p className="mt-2 font-display text-lg whitespace-pre-line">{text}</p>
    </div>
  );
}

function Contact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs tracking-[0.25em] text-muted uppercase">{label}</dt>
      <dd className="mt-1 text-lg">{value}</dd>
    </div>
  );
}

function Policy({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h3 className="font-display text-xl font-medium">{title}</h3>
      <p className="mt-3 whitespace-pre-line text-muted">
        {text}
      </p>
    </div>
  );
}
