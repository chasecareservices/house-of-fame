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
  text,
} from "@/lib/admin-actions";
import { tags } from "@/lib/cache-tags";

// Accra is on GMT all year (no daylight saving), so a local date-time from
// the form can be stored as UTC directly.
function readEvent(formData: FormData) {
  const when = text(formData, "starts_at");
  return {
    title: text(formData, "title"),
    starts_at: when ? new Date(`${when}:00Z`).toISOString() : "",
    venue: text(formData, "venue"),
    description: text(formData, "description"),
    is_published: checked(formData, "is_published"),
  };
}

function validate(row: ReturnType<typeof readEvent>): string | null {
  if (!row.title) return "Title is required.";
  if (!row.starts_at) return "Date and time are required.";
  return null;
}

export async function createEvent(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const row = readEvent(formData);
  const problem = validate(row);
  if (problem) return { error: problem };
  const result = await insertWithSlug(supabase, "events", row, row.title);
  if ("error" in result) return result;
  changed(tags.events);
  redirect(`/admin/events/${result.id}`);
}

export async function updateEvent(id: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const row = readEvent(formData);
  const problem = validate(row);
  if (problem) return { error: problem };
  const { error } = await supabase.from("events").update(row).eq("id", id);
  if (error) return { error: friendlyError(error) };
  changed(tags.events);
  return { message: "Saved." };
}

export async function deleteEvent(id: string) {
  const { supabase } = await requireAdmin();
  const [{ data: event }, { data: media }] = await Promise.all([
    supabase.from("events").select("cover_image_path").eq("id", id).single(),
    supabase.from("event_media").select("storage_path").eq("event_id", id),
  ]);
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "events", [
    event?.cover_image_path,
    ...(media ?? []).map((m) => m.storage_path),
  ]);
  changed(tags.events);
  redirect("/admin/events");
}

export async function setEventCover(eventId: string, paths: string[]) {
  const { supabase } = await requireAdmin();
  const { data: old } = await supabase.from("events").select("cover_image_path").eq("id", eventId).single();
  const { error } = await supabase.from("events").update({ cover_image_path: paths[0] }).eq("id", eventId);
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "events", [old?.cover_image_path]);
  changed(tags.events);
}

export async function addEventPhotos(eventId: string, paths: string[]) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("event_media").insert(
    paths.map((storage_path, i) => ({
      event_id: eventId,
      kind: "photo",
      storage_path,
      sort_order: Math.floor(Date.now() / 1000) + i,
    })),
  );
  if (error) throw new Error(friendlyError(error));
  changed(tags.events);
}

/** Accepts YouTube or Vimeo links. */
function isVideoUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return ["youtube.com", "m.youtube.com", "youtu.be", "vimeo.com"].includes(host);
  } catch {
    return false;
  }
}

export async function addEventVideo(eventId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const video_url = text(formData, "video_url");
  if (!isVideoUrl(video_url)) return { error: "Paste a YouTube or Vimeo link." };
  const { error } = await supabase.from("event_media").insert({
    event_id: eventId,
    kind: "video",
    video_url,
    caption: text(formData, "caption"),
    sort_order: Math.floor(Date.now() / 1000),
  });
  if (error) return { error: friendlyError(error) };
  changed(tags.events);
  return { message: "Video added." };
}

export async function removeEventMedia(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("event_media")
    .delete()
    .eq("id", text(formData, "id"))
    .select("storage_path")
    .single();
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "events", [data.storage_path]);
  changed(tags.events);
}
