import type { Metadata } from "next";
import { ComingSoon, PageIntro } from "@/components/page-intro";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <>
      <PageIntro title="About Us">Our story, mission and vision.</PageIntro>
      <ComingSoon
        items={[
          "Brand story, mission and vision",
          "Contact details, map and enquiry form",
          "Shipping, returns and delivery information",
        ]}
      />
    </>
  );
}
