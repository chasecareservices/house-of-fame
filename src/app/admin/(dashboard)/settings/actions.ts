"use server";

import { requireAdmin } from "@/lib/auth";
import { type ActionState, changed, friendlyError, text, removeFiles } from "@/lib/admin-actions";
import { tags } from "@/lib/cache-tags";

function link(value: string): string | null {
  if (!value) return "";
  try {
    const url = new URL(value.startsWith("http") ? value : `https://${value}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Only Google Maps embed links may be shown in the map frame. */
function mapEmbed(value: string): string | null {
  if (!value) return "";
  try {
    const url = new URL(value);
    const ok =
      url.protocol === "https:" &&
      /(^|\.)google\.com$/.test(url.hostname) &&
      url.pathname.startsWith("/maps/embed");
    return ok ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function saveSettings(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();

  const social = {
    instagram_url: link(text(formData, "instagram_url")),
    tiktok_url: link(text(formData, "tiktok_url")),
    facebook_url: link(text(formData, "facebook_url")),
  };
  if (Object.values(social).some((v) => v === null)) return { error: "One of the social links is not a valid web address." };
  const map_embed_url = mapEmbed(text(formData, "map_embed_url"));
  if (map_embed_url === null) {
    return { error: "The map link must be a Google Maps embed link (Share → Embed a map → copy the src)." };
  }

  const { error } = await supabase
    .from("site_settings")
    .update({
      hero_title: text(formData, "hero_title"),
      hero_subtitle: text(formData, "hero_subtitle"),
      about_story: text(formData, "about_story"),
      mission: text(formData, "mission"),
      vision: text(formData, "vision"),
      delivery_policy: text(formData, "delivery_policy"),
      returns_policy: text(formData, "returns_policy"),
      contact_email: text(formData, "contact_email"),
      contact_phone: text(formData, "contact_phone"),
      whatsapp_number: text(formData, "whatsapp_number"),
      address: text(formData, "address"),
      map_embed_url,
      ...social,
    })
    .eq("id", 1);
  if (error) return { error: friendlyError(error) };
  changed(tags.settings);
  return { message: "Saved." };
}

export async function setHeroImage(paths: string[]) {
  const { supabase } = await requireAdmin();
  const { data: old } = await supabase.from("site_settings").select("hero_image_path").eq("id", 1).single();
  const { error } = await supabase.from("site_settings").update({ hero_image_path: paths[0] }).eq("id", 1);
  if (error) throw new Error(friendlyError(error));
  await removeFiles(supabase, "site", [old?.hero_image_path]);
  changed(tags.settings);
}
