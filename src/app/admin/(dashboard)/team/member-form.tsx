import { AdminForm, Checkbox, Field, TextArea } from "@/components/admin/form";
import type { ActionState } from "@/lib/admin-actions";
import type { TeamMember } from "@/lib/types";

export function MemberForm({
  action,
  member,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  member?: TeamMember;
}) {
  return (
    <AdminForm action={action} submitLabel={member ? "Save changes" : "Add team member"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" defaultValue={member?.name} required />
        <Field label="Role" name="role" placeholder="Creative Director" defaultValue={member?.role} />
      </div>
      <TextArea label="Short bio" name="bio" defaultValue={member?.bio} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Instagram link" name="instagram_url" defaultValue={member?.instagram_url} />
        <Field label="TikTok link" name="tiktok_url" defaultValue={member?.tiktok_url} />
        <Field label="LinkedIn link" name="linkedin_url" defaultValue={member?.linkedin_url} />
      </div>
      <div className="flex flex-wrap items-end gap-6">
        <Checkbox
          label="Show on the website"
          name="is_published"
          defaultChecked={member?.is_published ?? true}
        />
        <div className="w-28">
          <Field label="Order" name="sort_order" type="number" defaultValue={member?.sort_order ?? 0} />
        </div>
      </div>
    </AdminForm>
  );
}
