/**
 * Fixed site details. Editable text, contacts and social links live in
 * Admin → Settings.
 */
export const site = {
  name: "House of Fame",
  tagline: "Talents · Content · Events · Media",
  description:
    "House of Fame (HOF) is an Accra based boutique agency established in 2014. The Agency specializes in Models, talent and Event management, Fashion show Consulting and production, TV and Online Content production.",
  location: "Accra, Ghana",
} as const;

/** Public address of the site, used for canonical links, the sitemap and structured data. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.houseoffamegh.com").replace(/\/$/, "");

/**
 * Only the live site may be indexed. Vercel preview deployments (*.vercel.app)
 * are hidden from search engines so they never compete with the real domain.
 */
export const isIndexable = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";

/** Builds a JSON-LD script body, escaped so it is safe inside <script>. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const navigation = [
  { label: "Fashion", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Models", href: "/models" },
  { label: "Shows & Events", href: "/events" },
  { label: "Team", href: "/team" },
  { label: "About Us", href: "/about" },
] as const;
