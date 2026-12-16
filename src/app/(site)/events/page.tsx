import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { EventCard } from "@/components/site/cards";
import { EmptyNote, Section } from "@/components/site/section";
import { getEvents } from "@/lib/data";

export const metadata: Metadata = {
  title: "Shows & Events",
  description: "Upcoming runway shows and events, plus galleries from past shows.",
};

export default async function EventsPage() {
  const { upcoming, past } = await getEvents();

  return (
    <>
      <PageIntro title="Shows & Events">Runway shows, launches and events, past and upcoming.</PageIntro>

      <Section eyebrow="Save the date" title="Upcoming">
        {upcoming.length === 0 ? (
          <EmptyNote>No upcoming shows announced yet. Subscribe below to hear first.</EmptyNote>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e) => (
              <li key={e.id}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      {past.length > 0 && (
        <Section eyebrow="Galleries" title="Past shows">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {past.map((e) => (
              <li key={e.id}>
                <EventCard event={e} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
