"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { type ActionState, changed, checked, friendlyError, int, text, removeFiles } from "@/lib/admin-actions";
import { tags } from "@/lib/cache-tags";

function safeUrl(value: string): string {
  if (!value) return "";
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function readMember(formData: FormData) {
  return {
    name: text(formData, "name"),
    role: text(formData, "role"),
    bio: text(formData, "bio"),
    instagram_url: safeUrl(text(formData, "instagram_url")),
    tiktok_url: safeUrl(text(formData, "tiktok_url")),
    linkedin_url: safeUrl(text(formData, "linkedin_url")),
    is_published: checked(formData, "is_published"),
    sort_order: int(formData, "sort_order"),
  };
}

export async function createMember(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const row = readMember(formData);
  if (!row.name) return { error: "Name is required." };
  const { data, error } = await supabase.from("team_members").insert(row).select("id").single();
  if (error) return { error: friendlyError(error) };
  changed(tags.team);
  redirect(`/admin/team/${data.id}`);
}

export async function updateMember(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const row = readMember(formData);
  if (!row.name) return { error: "Name is required." };
  const { error } = await supabase.from("team_members").update(row).eq("id", id);
  if (error) return { error: friendlyError(error) };
  changed(tags.team);
  return { message: "Saved." };
}

export async function setMemberPhoto(id: string, paths: string[]) {
  const { supabase } = await requireAdmin();
  const { data: old } = await supabase.from("team_members").select("photo_path").eq("id", id).single();
  const { error } = await supabase.from("team_members").update({ photo_path: paths[0] }).eq("id", id);
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "team", [old?.photo_path]);
  changed(tags.team);
}

export async function deleteMember(id: string) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("team_members").select("photo_path").eq("id", id).single();
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "team", [data?.photo_path]);
  changed(tags.team);
  redirect("/admin/team");
}
