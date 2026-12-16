import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/form";
import { ImageGrid } from "@/components/admin/image-grid";
import { ImageUpload } from "@/components/admin/image-upload";
import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { publicUrl } from "@/lib/storage";
import type { Model, ModelImage } from "@/lib/types";
import {
  addModelImages,
  deleteModel,
  makeMainModelImage,
  removeModelImage,
  updateModel,
} from "../actions";
import { ModelForm } from "../model-form";

export const instant = false;

export default async function EditModelPage({ params }: PageProps<"/admin/models/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: model }, { data: images }] = await Promise.all([
    supabase.from("models").select("*").eq("id", id).maybeSingle(),
    supabase.from("model_images").select("*").eq("model_id", id).order("sort_order"),
  ]);
  if (!model) notFound();
  const m = model as Model;

  return (
    <div className="space-y-6">
      <AdminPageHeader title={m.name} back={{ label: "Models", href: "/admin/models" }} />
      <Card title="Profile">
        <ModelForm action={updateModel.bind(null, m.id)} model={m} />
      </Card>
      <Card title="Photos">
        <div className="space-y-4">
          <ImageUpload bucket="models" folder={m.id} onUploaded={addModelImages.bind(null, m.id)} />
          <ImageGrid
            images={((images ?? []) as ModelImage[]).map((i) => ({
              id: i.id,
              url: publicUrl("models", i.storage_path),
            }))}
            removeAction={removeModelImage}
            makeMainAction={makeMainModelImage}
          />
        </div>
      </Card>
      <Card title="Danger zone">
        <ActionButton
          action={deleteModel.bind(null, m.id)}
          confirm={`Delete ${m.name}'s profile and photos?`}
          variant="danger"
        >
          Delete model
        </ActionButton>
      </Card>
    </div>
  );
}
