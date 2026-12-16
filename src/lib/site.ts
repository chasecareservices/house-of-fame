/**
 * Fixed site details. Brand name and tagline are placeholders until the client
 * confirms them. Editable text, contacts and social links live in Admin → Settings.
 */
export const site = {
  name: "House of Fame",
  tagline: "Fashion, models and shows from Accra",
  description:
    "Discover the latest collection, meet our models, and shop online with card or Mobile Money.",
  location: "Accra, Ghana",
} as const;

export const navigation = [
  { label: "Fashion", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Models", href: "/models" },
  { label: "Shows & Events", href: "/events" },
  { label: "Team", href: "/team" },
  { label: "About Us", href: "/about" },
] as const;
