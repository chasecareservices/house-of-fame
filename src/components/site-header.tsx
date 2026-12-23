"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CartLink } from "@/components/shop/cart-link";
import { navigation, site } from "@/lib/site";

/** Header that highlights the current page. Render inside <Suspense>. */
export function SiteHeaderWithPath() {
  return <SiteHeader pathname={usePathname()} />;
}

/** Header without a highlighted page; used as the Suspense fallback. */
export function SiteHeader({ pathname = null }: { pathname?: string | null }) {
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 font-display text-xl font-medium">
          <Image src="/brand/hof-mark.png" alt="" width={273} height={282} priority className="h-10 w-auto" />
          {site.name}
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-7 text-[0.7rem] font-medium tracking-[0.22em] uppercase">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="border-b border-transparent pb-1 transition-colors hover:border-white/60 aria-[current=page]:border-accent aria-[current=page]:text-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <CartLink />
          <button
            type="button"
            className="rounded-md p-2 hover:text-accent md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-white/15 md:hidden">
          <ul className="flex flex-col px-4 py-4">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block py-3 font-display text-2xl aria-[current=page]:text-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
