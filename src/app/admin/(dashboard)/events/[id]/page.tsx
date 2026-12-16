import Image from "next/image";
import { notFound } from "next/navigation";
import { ActionButton, AdminForm, Field, SubmitButton } from "@/components/admin/form";
import { ImageGrid } from "@/components/admin/image-grid";
import { ImageUpload } from "@/components/admin/image-upload";
import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { publicUrl } from "@/lib/storage";
import type { Event, EventMedia } from "@/lib/types";
import {
  addEventPhotos,
  addEventVideo,
  deleteEvent,
  removeEventMedia,
  setEventCover,
  updateEvent,
} from "../actions";
import { EventForm } from "../event-form";

export const instant = false;

export default async function EditEventPage({ params }: PageProps<"/admin/events/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: event }, { data: media }] = await Promise.all([
    supabase.from("events").select("*").eq("id", id).maybeSingle(),
    supabase.from("event_media").select("*").eq("event_id", id).order("sort_order"),
  ]);
  if (!event) notFound();
  const e = event as Event;
  const items = (media ?? []) as EventMedia[];
  const photos = items.filter((m) => m.kind === "photo");
  const videos = items.filter((m) => m.kind === "video");
  const cover = publicUrl("events", e.cover_image_path);

  return (
    <div className="space-y-6">
      <AdminPageHeader title={e.title} back={{ label: "Shows & events", href: "/admin/events" }} />
      <Card title="Details">
        <EventForm action={updateEvent.bind(null, e.id)} event={e} />
      </Card>

      <Card title="Cover photo">
        <div className="space-y-4">
          {cover && (
            <div className="relative aspect-video max-w-md overflow-hidden rounded-lg bg-surface">
              <Image src={cover} alt="" fill sizes="450px" className="object-cover" />
            </div>
          )}
          <ImageUpload
            bucket="events"
            folder={`${e.id}/cover`}
            multiple={false}
            label={cover ? "Replace cover photo" : "Upload cover photo"}
            onUploaded={setEventCover.bind(null, e.id)}
          />
        </div>
      </Card>

      <Card title="Gallery photos">
        <div className="space-y-4">
          <ImageUpload bucket="events" folder={e.id} onUploaded={addEventPhotos.bind(null, e.id)} />
          <ImageGrid
            images={photos.map((p) => ({ id: p.id, url: publicUrl("events", p.storage_path) }))}
            removeAction={removeEventMedia}
          />
        </div>
      </Card>

      <Card title="Videos">
        {videos.length > 0 && (
          <ul className="mb-6 divide-y divide-border">
            {videos.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <a href={v.video_url!} target="_blank" rel="noreferrer" className="truncate underline">
                  {v.caption || v.video_url}
                </a>
                <form action={removeEventMedia}>
                  <input type="hidden" name="id" value={v.id} />
                  <SubmitButton variant="danger">Remove</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
        <AdminForm action={addEventVideo.bind(null, e.id)} submitLabel="Add video" resetOnSuccess>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="YouTube or Vimeo link"
              name="video_url"
              type="url"
              placeholder="https://youtu.be/…"
              required
            />
            <Field label="Caption (optional)" name="caption" />
          </div>
        </AdminForm>
      </Card>

      <Card title="Danger zone">
        <ActionButton
          action={deleteEvent.bind(null, e.id)}
          confirm={`Delete "${e.title}" and all its photos?`}
          variant="danger"
        >
          Delete event
        </ActionButton>
      </Card>
    </div>
  );
}
