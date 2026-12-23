import { AdminForm, Checkbox, Field, TextArea } from "@/components/admin/form";
import type { ActionState } from "@/lib/admin-actions";
import type { Model } from "@/lib/types";

export function ModelForm({
  action,
  model,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  model?: Model;
}) {
  return (
    <AdminForm action={action} submitLabel={model ? "Save changes" : "Create model"}>
      <Field label="Name" name="name" defaultValue={model?.name} required />
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <Field label="Age" name="age" placeholder="24yrs" defaultValue={model?.age} />
        <Field
          label="Categories"
          name="categories"
          placeholder="Runway, Commercials & Editorial"
          defaultValue={model?.categories}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-5">
        <Field label="Height" name="height" placeholder={`5'10" / 178 cm`} defaultValue={model?.height} />
        <Field label="Bust / chest" name="bust" defaultValue={model?.bust} />
        <Field label="Waist" name="waist" defaultValue={model?.waist} />
        <Field label="Hips" name="hips" defaultValue={model?.hips} />
        <Field label="Shoe size" name="shoe_size" defaultValue={model?.shoe_size} />
      </div>
      <TextArea label="Short bio" name="bio" defaultValue={model?.bio} />
      <div className="flex flex-wrap items-end gap-6">
        <Checkbox label="Show on the website" name="is_published" defaultChecked={model?.is_published} />
        <div className="w-28">
          <Field label="Order" name="sort_order" type="number" defaultValue={model?.sort_order ?? 0} />
        </div>
      </div>
    </AdminForm>
  );
}
