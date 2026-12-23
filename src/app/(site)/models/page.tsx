import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { BookingForm } from "@/components/forms/booking-form";
import { ModelCard } from "@/components/site/cards";
import { Gallery } from "@/components/site/gallery";
import { Section } from "@/components/site/section";
import { getModels } from "@/lib/data";
import { fameModels } from "@/lib/work";

export const metadata: Metadata = {
  title: "Models",
  description:
    "Book fashion, commercial and runway models in Accra, Ghana. Meet the Fame Models board and send a booking request to House of Fame.",
  alternates: { canonical: "/models" },
};

export default async function ModelsPage() {
  const models = await getModels();

  return (
    <>
      <PageIntro title="Models">Meet the faces of our brand. Available for runway, campaigns and shoots.</PageIntro>

      {models.length > 0 && (
        <Section title="Our models" className="pb-4">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {models.map((m) => (
              <li key={m.id}>
                <ModelCard model={m} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section id="board" eyebrow="Fame Models · Get discovered" title="The board" className="pb-4">
        <Gallery photos={fameModels} aspect="aspect-[4/5]" columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" />
      </Section>

      <Section id="book" eyebrow="Work with us" title="Book a model">
        <div className="max-w-3xl">
          <p className="mb-6 text-muted">
            Tell us about your show, shoot or event and we&apos;ll get back to you to confirm availability and rates.
          </p>
          <BookingForm models={models.map((m) => ({ id: m.id, name: m.name }))} />
        </div>
      </Section>
    </>
  );
}
