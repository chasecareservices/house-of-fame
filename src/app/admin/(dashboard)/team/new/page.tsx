import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { createMember } from "../actions";
import { MemberForm } from "../member-form";

export const instant = false;

export default async function NewMemberPage() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader
        title="New team member"
        description="Add a photo after saving."
        back={{ label: "Team", href: "/admin/team" }}
      />
      <Card>
        <MemberForm action={createMember} />
      </Card>
    </>
  );
}
