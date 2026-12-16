import type { Metadata } from "next";
import { ComingSoon, PageIntro } from "@/components/page-intro";

export const metadata: Metadata = { title: "Shows & Events" };

export default function EventsPage() {
  return (
    <>
      <PageIntro title="Shows & Events">Runway shows and events, past and upcoming.</PageIntro>
      <ComingSoon
        items={[
          "Upcoming shows with date, venue and details",
          "Past shows with photo and video galleries",
        ]}
      />
    </>
  );
}
