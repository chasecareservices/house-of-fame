/**
 * Site-wide settings. Brand name, tagline and social links are placeholders
 * until the client supplies them; later they move to the site_settings table.
 */
export const site = {
  name: "House of Fame",
  tagline: "Fashion, models and shows from Accra",
  description:
    "Discover the latest collection, meet our models, and shop online with card or Mobile Money.",
  location: "Accra, Ghana",
  social: [
    { label: "Instagram", href: "#" },
    { label: "TikTok", href: "#" },
    { label: "Facebook", href: "#" },
  ],
} as const;

export const navigation = [
  { label: "Fashion", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Models", href: "/models" },
  { label: "Shows & Events", href: "/events" },
  { label: "Team", href: "/team" },
  { label: "About Us", href: "/about" },
] as const;
