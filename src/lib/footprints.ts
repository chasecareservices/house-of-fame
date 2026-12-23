/**
 * "Our footprints": the House of Fame brands, shows and honours shown on the
 * About Us page. Text copied word for word from the client's website update
 * document (Dec 2026): the client asked that nothing be added or taken out.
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
  "TECNO and Infinix Mobile Ghana",
  "The Duke of Edinburgh International Award office in Ghana",
];

/** Platforms the agency runs, with logos. */
export const brands: Footprint[] = [
  {
    name: "Ghana Menswear Week",
    text: [
      "Launched in 2016, Ghana menswear weeks provides a platform for men’s fashion and accessories designers to showcase their creations and products to the fashion community in Ghana and beyond in spectacular runway presentations and shows.",
    ],
    logo: { src: "/brands/ghana-menswear-week.webp", width: 800, height: 741, background: "#ffffff" },
    handles: [instagram("ghanamenswearweek"), tiktok("ghanamenswearweek")],
  },
  {
    name: "Mr. Model Africa",
    text: [
      "Launched in 2014 as Mr. Model Ghana, the reality show is Ghana’s only male modeling competition that seeks to discover new faces for the fashion and modeling industries in Ghana and beyond and has produced some of the best male models in Ghana and Africa. The show airs on Ghana’s Gh One TV for 12 weeks per season and climax with a grand finale in Accra Ghana.",
    ],
    logo: { src: "/brands/mr-model-africa.webp", width: 493, height: 247, background: "#000000" },
    handles: [instagram("mrmodelafrica"), tiktok("mrmodelafricaofficial")],
  },
  {
    name: "Fame Models/Talents",
    text: [
      "The agency scouts and represents fashion, commercial and fitness models of all ages and other creative talents for brands and advertising agencies in Ghana and abroad",
    ],
    logo: { src: "/brands/fame-models.webp", width: 800, height: 566, background: "#454851" },
    handles: [instagram("famemodelsgh")],
  },
  {
    name: "Fame Studios",
    text: [
      "Our photography and content studio located at Gbawe Accra, (McCarthy Down) offers affordable space and equipment rentals for all your photo and video shoots. We also undertake photography and videography services of all kinds. There’s also an in house Make-Up Artist available for all your shoots.",
    ],
    logo: { src: "/brands/fame-studios.webp", width: 800, height: 400, background: "#000000" },
    handles: [instagram("famephotostudiosaccra")],
  },
  {
    name: "Fame Travel",
    text: [
      "Our travel and tour department that handles hotels, ticketing, visa application advice and assistance and a tour services for foreigners traveling to Ghana who wants the best of experiences",
    ],
    logo: { src: "/brands/fame-travels.webp", width: 800, height: 400, background: "#000000" },
  },
  {
    name: "Fame Newspaper/Magazine",
    text: [
      "A weekly lifestyle and entertainment newspaper bringing readers the latest news in showbiz in Ghana and across the globe.",
      "The magazine is a quarterly lifestyle look in the lives of Ghanaian and African celebrities and what’s happening in their careers and private lives.",
    ],
    logo: { src: "/brands/fame-newspaper.webp", width: 800, height: 400, background: "#000000" },
  },
];

/** Annual honours. */
export const honours: Footprint[] = [
  {
    name: "Top 10 Ghana Male/Female Models Awards",
    text: [
      "This is a year awards that honors the top ten (10) hard working male and female models in Ghana every year. They are celebrated for their presence, poise and visibility",
    ],
  },
  {
    name: "Ghana Walk of Fame Honors",
    text: [
      "Modeled around the Hollywood walk of fame concept, this is an annual honors that pays homage to Ghana’s known personalities in Entertainment, Sports and Business whose contributions over the years have shaped the country and its people’s lives in a positive light. Each year, two (2) people are selected by a committee and voted on by a jury of experts to receive a star on the walk of fame.",
    ],
  },
];

/** TV and online shows. */
export const shows: Footprint[] = [
  {
    name: "Fashion 360 Show",
    text: [
      "A weekly fashion police concept of fashion reviews of celebrities looks as shared by themselves online in Ghana and beyond.",
    ],
  },
  {
    name: "Queens Diaries (Life after the crown)",
    text: [
      "A weekly sit down interview show with former beauty queens in Ghana and abroad to spotlight their experiences and stories and their lives after winning and handing over their crowns and beauty queen tittles.",
    ],
  },
  {
    name: "Xpose",
    text: [
      "A gossip and trending entertainment and lifestyle show about celebrities in Ghana and abroad making the headlines",
    ],
  },
];
