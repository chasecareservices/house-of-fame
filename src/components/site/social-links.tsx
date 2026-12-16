import { whatsappLink } from "@/lib/media";
import type { SiteSettings } from "@/lib/types";

type Links = Pick<SiteSettings, "instagram_url" | "tiktok_url" | "facebook_url"> & {
  whatsapp_number?: string;
};

export function SocialLinks({ settings, className = "" }: { settings: Links; className?: string }) {
  const links = [
    { label: "Instagram", href: settings.instagram_url },
    { label: "TikTok", href: settings.tiktok_url },
    { label: "Facebook", href: settings.facebook_url },
    { label: "WhatsApp", href: settings.whatsapp_number ? whatsappLink(settings.whatsapp_number) : null },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href));

  if (!links.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
      {links.map((l) => (
        <li key={l.label}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" className={className}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
