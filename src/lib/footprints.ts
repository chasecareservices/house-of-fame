/**
 * "Our footprints": the House of Fame brands, shows and honours shown on the
 * About Us page. Text from the client's website update document (Dec 2026).
 * Logos live in public/brands/.
 */

export type Handle = { label: string; url: string };

export type Footprint = {
  name: string;
  since?: number;
  text: string[];
  logo?: { src: string; width: number; height: number; background: string };
  handles?: Handle[];
};

const instagram = (user: string): Handle => ({ label: `@${user} · Instagram`, url: `https://www.instagram.com/${user}/` });
const tiktok = (user: string): Handle => ({ label: `@${user} · TikTok`, url: `https://www.tiktok.com/@${user}` });

export const clients = [
  "Woodin Ghana",
  "TECNO Mobile Ghana",
  "Infinix Mobile Ghana",
  "The Duke of Edinburgh’s International Award, Ghana",
];

/** Platforms the agency runs, with logos. */
export const brands: Footprint[] = [
  {
    name: "Ghana Menswear Week",
    since: 2016,
    text: [
      "A platform for men’s fashion and accessories designers to showcase their creations to the fashion community in Ghana and beyond, in spectacular runway presentations and shows.",
    ],
    logo: { src: "/brands/ghana-menswear-week.webp", width: 800, height: 741, background: "#ffffff" },
    handles: [instagram("ghanamenswearweek"), tiktok("ghanamenswearweek")],
  },
  {
    name: "Mr. Model Africa",
    since: 2014,
    text: [
      "Launched as Mr. Model Ghana, Ghana’s only male modelling competition discovers new faces for the fashion and modelling industries in Ghana and beyond, and has produced some of the best male models in Ghana and Africa.",
      "The reality show airs on GH One TV for 12 weeks each season and ends with a grand finale in Accra.",
    ],
    logo: { src: "/brands/mr-model-africa.webp", width: 493, height: 247, background: "#000000" },
    handles: [instagram("mrmodelafrica"), tiktok("mrmodelafricaofficial")],
  },
  {
    name: "Fame Models & Talents",
    text: [
      "We scout and represent fashion, commercial and fitness models of all ages, and other creative talents, for brands and advertising agencies in Ghana and abroad.",
    ],
    logo: { src: "/brands/fame-models.webp", width: 800, height: 566, background: "#454851" },
    handles: [instagram("famemodelsgh")],
  },
  {
    name: "Fame Studios",
    text: [
      "Our photography and content studio at Gbawe, Accra (McCarthy Down) offers affordable space and equipment rental for photo and video shoots. We also offer photography and videography services of all kinds, with an in-house make-up artist available for every shoot.",
    ],
    logo: { src: "/brands/fame-studios.webp", width: 800, height: 400, background: "#000000" },
    handles: [instagram("famephotostudiosaccra")],
  },
  {
    name: "Fame Travels",
    text: [
      "Our travel and tours department handles hotels, ticketing, and visa application advice and assistance, plus tour services for visitors to Ghana who want the best experience.",
    ],
    logo: { src: "/brands/fame-travels.webp", width: 800, height: 400, background: "#000000" },
  },
  {
    name: "Fame Newspaper & Magazine",
    text: [
      "A weekly lifestyle and entertainment newspaper bringing readers the latest showbiz news from Ghana and around the world.",
      "The quarterly magazine looks into the lives of Ghanaian and African celebrities: their careers, their private lives and what’s happening next.",
    ],
    logo: { src: "/brands/fame-newspaper.webp", width: 800, height: 400, background: "#000000" },
  },
];

/** Annual honours. */
export const honours: Footprint[] = [
  {
    name: "Top 10 Ghana Male & Female Models Awards",
    text: [
      "A yearly award honouring the ten hardest-working male and female models in Ghana, celebrated for their presence, poise and visibility.",
    ],
  },
  {
    name: "Ghana Walk of Fame Honours",
    text: [
      "Modelled on the Hollywood Walk of Fame, these annual honours pay homage to well-known personalities in entertainment, sports and business whose contributions have shaped Ghana and its people’s lives for the better. Each year, two people are selected by a committee and voted on by a jury of experts to receive a star.",
    ],
  },
];

/** TV and online shows. */
export const shows: Footprint[] = [
  {
    name: "Fashion 360",
    text: ["A weekly “fashion police” show reviewing the looks celebrities share online, in Ghana and beyond."],
  },
  {
    name: "Queens Diaries: Life After the Crown",
    text: [
      "A weekly sit-down interview show with former beauty queens in Ghana and abroad, spotlighting their experiences and their lives after winning and handing over their crowns and titles.",
    ],
  },
  {
    name: "Xpose",
    text: ["A gossip and trending entertainment and lifestyle show about the celebrities in Ghana and abroad making the headlines."],
  },
];
