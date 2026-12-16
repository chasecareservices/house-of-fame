import type { Metadata } from "next";
import { ComingSoon, PageIntro } from "@/components/page-intro";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <>
      <PageIntro title="Team">The people behind the brand.</PageIntro>
      <ComingSoon
        items={[
          "Team members with photos, roles and short bios",
        ]}
      />
    </>
  );
}
