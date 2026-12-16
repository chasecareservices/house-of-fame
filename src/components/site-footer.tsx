import Link from "next/link";
import { navigation, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-foreground text-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-bold">{site.name}</p>
          <p className="mt-2 text-sm opacity-75">{site.location}</p>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="opacity-80 hover:text-accent hover:opacity-100">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="flex gap-4 text-sm md:justify-end">
          {site.social.map((s) => (
            <li key={s.label}>
              <a href={s.href} className="opacity-80 hover:text-accent hover:opacity-100">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs opacity-60">
        © {site.name}. All rights reserved.
      </p>
    </footer>
  );
}
