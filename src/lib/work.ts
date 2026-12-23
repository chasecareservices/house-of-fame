/** Portfolio photos from client campaigns, grouped by client. Files live in public/work. */
export type WorkGroup = { client: string; note: string; photos: { url: string; alt: string }[] };

const p = (file: string, alt: string) => ({ url: `/work/${file}.webp`, alt });

export const work: WorkGroup[] = [
  {
    client: "TECNO Mobile Ghana",
    note: "Camon campaigns and Ghana Menswear Week 2024",
    photos: [
      p("tecno-black-star", "Two models with TECNO phones at Black Star Square, Accra"),
      p("tecno-ghmw-2024-selfie", "TECNO Camon 30 group selfie for Ghana Menswear Week 2024"),
      p("tecno-camon-black", "Model on a call with a black TECNO Camon"),
      p("tecno-camon-blue", "Model on a call with a blue TECNO Camon"),
      p("tecno-ghmw-2024-runway", "Runway look in blue at Ghana Menswear Week 2024, powered by TECNO Camon 30"),
      p("tecno-ghmw-2024-group", "Four models sharing a TECNO phone"),
      p("tecno-ghmw-2024-poster", "Ghana Menswear Week 2024 poster powered by TECNO Camon 30"),
      p("tecno-camon-19-ghmw", "Model with the TECNO Camon 19 Pro at Ghana Menswear Week"),
    ],
  },
  {
    client: "Infinix Mobile Ghana",
    note: "Ghana Menswear Week 2025 with Google on Android",
    photos: [
      p("infinix-ghmw-2025", "Three models in green for Infinix at Ghana Menswear Week 2025"),
      p("infinix-ghmw-2025-selfie", "Infinix group selfie for Ghana Menswear Week 2025"),
    ],
  },
  {
    client: "Woodin",
    note: "Campaigns for Woodin Ghana, Togo and Benin",
    photos: [
      p("woodin-togo", "Three models in Woodin prints"),
      p("woodin-eid-togo", "Woodin Eid al-Adha campaign"),
      p("woodin-benin", "Woodin models against a green metal door"),
      p("woodin-stairs", "Woodin couple on a stairway"),
      p("woodin-brick", "Model in a Woodin print tunic by a brick wall"),
      p("woodin-eid", "Woodin Eid al-Adha couple"),
      p("woodin-dress", "Model in a red Woodin dress"),
      p("woodin-arches", "Model in a matching print set under stone arches"),
    ],
  },
];

/** A mixed selection for the homepage. */
export const workHighlights = [work[0].photos[0], work[2].photos[0], work[1].photos[0], work[0].photos[1], work[2].photos[3], work[0].photos[4]];
