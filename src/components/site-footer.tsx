import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { SocialLinks } from "@/components/site/social-links";
import { getSettings } from "@/lib/data";
import { phoneNumbers } from "@/lib/media";
import { navigation, site } from "@/lib/site";

export async function SiteFooter() {
  const settings = await getSettings();

  return (
    <footer className="mt-24 bg-foreground text-background">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 [&>*]:min-w-0">
        <div className="space-y-3">
          <Image src="/brand/hof-logo.png" alt={site.name} width={576} height={425} className="h-28 w-auto" />
          <p className="text-sm whitespace-pre-line opacity-75">{settings.address || site.location}</p>
          {phoneNumbers(settings.contact_phone).map((p) => (
            <p key={p.href} className="text-sm">
              <a href={p.href} className="opacity-80 hover:text-accent">
                {p.label}
              </a>
            </p>
          ))}
          {settings.contact_email && (
            <p className="text-sm">
              <a href={`mailto:${settings.contact_email}`} className="opacity-80 hover:text-accent">
                {settings.contact_email}
              </a>
            </p>
          )}
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-3 text-[0.7rem] tracking-[0.22em] uppercase">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="opacity-80 hover:text-accent hover:opacity-100">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-4">
          <p className="font-display text-xl">Get the latest drops and show dates</p>
          <NewsletterForm tone="dark" />
          <SocialLinks settings={settings} className="text-background/80 hover:text-accent" />
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-[0.65rem] tracking-[0.2em] uppercase opacity-60">
        © {site.name}. All rights reserved.
      </p>
    </footer>
  );
}
