import type { Metadata } from "next";
import { ComingSoon, PageIntro } from "@/components/page-intro";

export const metadata: Metadata = { title: "Models" };

export default function ModelsPage() {
  return (
    <>
      <PageIntro title="Models">Meet the faces of our brand.</PageIntro>
      <ComingSoon
        items={[
          "Model gallery with profiles",
          "Book a Model enquiry form",
        ]}
      />
    </>
  );
}
