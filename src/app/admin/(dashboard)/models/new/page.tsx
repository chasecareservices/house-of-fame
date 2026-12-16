import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { createModel } from "../actions";
import { ModelForm } from "../model-form";

export const instant = false;

export default async function NewModelPage() {
  await requireAdmin();
  return (
    <>
      <AdminPageHeader
        title="New model"
        description="Add photos after creating the profile."
        back={{ label: "Models", href: "/admin/models" }}
      />
      <Card>
        <ModelForm action={createModel} />
      </Card>
    </>
  );
}
