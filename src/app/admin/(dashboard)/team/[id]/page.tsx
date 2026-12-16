import Image from "next/image";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/form";
import { ImageUpload } from "@/components/admin/image-upload";
import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { publicUrl } from "@/lib/storage";
import type { TeamMember } from "@/lib/types";
import { deleteMember, setMemberPhoto, updateMember } from "../actions";
import { MemberForm } from "../member-form";

export const instant = false;

export default async function EditMemberPage({ params }: PageProps<"/admin/team/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("team_members").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const m = data as TeamMember;
  const photo = publicUrl("team", m.photo_path);

  return (
    <div className="space-y-6">
      <AdminPageHeader title={m.name} back={{ label: "Team", href: "/admin/team" }} />
      <Card title="Photo">
        <div className="flex flex-wrap items-center gap-6">
          <div className="relative h-32 w-32 overflow-hidden rounded-full bg-surface">
            {photo && <Image src={photo} alt="" fill sizes="128px" className="object-cover" />}
          </div>
          <ImageUpload
            bucket="team"
            folder={m.id}
            multiple={false}
            label={photo ? "Replace photo" : "Upload photo"}
            onUploaded={setMemberPhoto.bind(null, m.id)}
          />
        </div>
      </Card>
      <Card title="Details">
        <MemberForm action={updateMember.bind(null, m.id)} member={m} />
      </Card>
      <Card title="Danger zone">
        <ActionButton
          action={deleteMember.bind(null, m.id)}
          confirm={`Remove ${m.name} from the team?`}
          variant="danger"
        >
          Delete team member
        </ActionButton>
      </Card>
    </div>
  );
}
