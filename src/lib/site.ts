/**
 * Fixed site details. Editable text, contacts and social links live in
 * Admin → Settings.
 */
export const site = {
  name: "House of Fame",
  tagline: "Talents · Content · Events · Media",
  description:
    "Accra-based agency for models and talent, events, fashion shows and content. Book a model, see our shows, and shop clothing and accessories online.",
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
