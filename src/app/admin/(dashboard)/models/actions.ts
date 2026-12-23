"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  type ActionState,
  changed,
  checked,
  friendlyError,
  removeFiles,
  insertWithSlug,
  int,
  makeSlug,
  UNIQUE_VIOLATION,
  text,
} from "@/lib/admin-actions";
import { tags } from "@/lib/cache-tags";

function readModel(formData: FormData) {
  return {
    name: text(formData, "name"),
    age: text(formData, "age"),
    height: text(formData, "height"),
    categories: text(formData, "categories"),
    bust: text(formData, "bust"),
    waist: text(formData, "waist"),
    hips: text(formData, "hips"),
    shoe_size: text(formData, "shoe_size"),
    bio: text(formData, "bio"),
    is_published: checked(formData, "is_published"),
    sort_order: int(formData, "sort_order"),
  };
}

export async function createModel(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const row = readModel(formData);
  if (!row.name) return { error: "Name is required." };
  const result = await insertWithSlug(supabase, "models", row, row.name);
  if ("error" in result) return result;
  changed(tags.models);
  redirect(`/admin/models/${result.id}`);
}

export async function updateModel(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const row = readModel(formData);
  if (!row.name) return { error: "Name is required." };
  const { data: current } = await supabase.from("models").select("slug").eq("id", id).single();
  // Placeholder profiles ("Fame Model 1", slug "fame-model-1") get a web address
  // from their real name on the first save.
  const isDraft = /^(draft|fame)-model-\d+$/.test(current?.slug ?? "") && !/^(Fame )?Model \d/.test(row.name);
  for (let attempt = 0; attempt < 3; attempt++) {
    const update = isDraft ? { ...row, slug: makeSlug(row.name, attempt) } : row;
    const { error } = await supabase.from("models").update(update).eq("id", id);
    if (!error) {
      changed(tags.models);
      return { message: "Saved." };
    }
    if (!isDraft || error.code !== UNIQUE_VIOLATION) return { error: friendlyError(error) };
  }
  return { error: "Could not create a unique web address. Try a different name." };
}

export async function deleteModel(id: string) {
  const { supabase } = await requireAdmin();
  const { data: images } = await supabase.from("model_images").select("storage_path").eq("model_id", id);
  const { error } = await supabase.from("models").delete().eq("id", id);
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "models", (images ?? []).map((i) => i.storage_path));
  changed(tags.models);
  redirect("/admin/models");
}

export async function addModelImages(modelId: string, paths: string[]) {
  const { supabase } = await requireAdmin();
  const { data: last } = await supabase
    .from("model_images")
    .select("sort_order")
    .eq("model_id", modelId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const start = (last?.sort_order ?? -1) + 1;
  const { error } = await supabase
    .from("model_images")
    .insert(paths.map((storage_path, i) => ({ model_id: modelId, storage_path, sort_order: start + i })));
  if (error) throw new Error(friendlyError(error));
  changed(tags.models);
}

export async function removeModelImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("model_images")
    .delete()
    .eq("id", text(formData, "id"))
    .select("storage_path")
    .single();
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "models", [data.storage_path]);
  changed(tags.models);
}

export async function makeMainModelImage(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const { data: image } = await supabase.from("model_images").select("model_id").eq("id", id).single();
  if (!image) return;
  const { data: first } = await supabase
    .from("model_images")
    .select("sort_order")
    .eq("model_id", image.model_id)
    .order("sort_order")
    .limit(1)
    .single();
  await supabase.from("model_images").update({ sort_order: (first?.sort_order ?? 0) - 1 }).eq("id", id);
  changed(tags.models);
}
