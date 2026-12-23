import Image from "next/image";
import { AdminForm, Field, TextArea } from "@/components/admin/form";
import { ImageUpload } from "@/components/admin/image-upload";
import { AdminPageHeader, Card } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { publicUrl } from "@/lib/storage";
import type { SiteSettings } from "@/lib/types";
import { saveSettings, setHeroImage } from "./actions";

export const instant = false;

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).single();
  const s = (data ?? {}) as Partial<SiteSettings>;
  const hero = publicUrl("site", s.hero_image_path);

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Settings" description="Text, contact details and links used across the website." />

      <Card title="Homepage banner photo">
        <div className="space-y-4">
          {hero && (
            <div className="relative aspect-video max-w-lg overflow-hidden rounded-lg bg-surface">
              <Image src={hero} alt="" fill sizes="500px" className="object-cover" />
            </div>
          )}
          <ImageUpload
            bucket="site"
            folder="hero"
            multiple={false}
            label={hero ? "Replace banner photo" : "Upload banner photo"}
            onUploaded={setHeroImage}
          />
        </div>
      </Card>

      <Card>
        <AdminForm action={saveSettings} submitLabel="Save settings" className="space-y-8">
          <fieldset className="space-y-4">
            <legend className="mb-2 font-semibold">Homepage</legend>
            <Field label="Banner heading" name="hero_title" defaultValue={s.hero_title} placeholder="The new collection" />
            <Field label="Banner text" name="hero_subtitle" defaultValue={s.hero_subtitle} />
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-2 font-semibold">About Us</legend>
            <TextArea label="Our story" name="about_story" rows={6} defaultValue={s.about_story} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextArea label="Mission" name="mission" defaultValue={s.mission} />
              <TextArea label="Vision" name="vision" defaultValue={s.vision} />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-2 font-semibold">Delivery and returns</legend>
            <TextArea label="Delivery policy" name="delivery_policy" rows={5} defaultValue={s.delivery_policy} />
            <TextArea label="Returns policy" name="returns_policy" rows={5} defaultValue={s.returns_policy} />
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-2 font-semibold">Contact</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Email" name="contact_email" type="email" defaultValue={s.contact_email} />
              <Field label="Phone (separate several with /)" name="contact_phone" defaultValue={s.contact_phone} />
              <Field label="WhatsApp number" name="whatsapp_number" defaultValue={s.whatsapp_number} placeholder="233201234567" />
            </div>
            <TextArea label="Address" name="address" rows={2} defaultValue={s.address} />
            <Field
              label="Google Maps embed link"
              name="map_embed_url"
              defaultValue={s.map_embed_url}
              hint="In Google Maps: Share → Embed a map → copy only the link inside src=&quot;…&quot;."
            />
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="mb-2 font-semibold">Social media</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Instagram" name="instagram_url" defaultValue={s.instagram_url} />
              <Field label="TikTok" name="tiktok_url" defaultValue={s.tiktok_url} />
              <Field label="Facebook" name="facebook_url" defaultValue={s.facebook_url} />
            </div>
          </fieldset>
        </AdminForm>
      </Card>
    </div>
  );
}
