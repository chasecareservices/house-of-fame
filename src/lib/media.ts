/** Turns a YouTube or Vimeo link into a privacy-friendly embed URL. */
export function videoEmbedUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (host === "youtube.com") {
      id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] ?? null;
    }
    if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    if (host === "vimeo.com") {
      const vid = u.pathname.match(/^\/(\d+)/)?.[1];
      if (vid) return `https://player.vimeo.com/video/${vid}`;
    }
  } catch {
    // fall through
  }
  return null;
}

/** wa.me link from a phone number such as "+233 20 123 4567". */
export function whatsappLink(number: string): string | null {
  let digits = number.replace(/\D/g, "");
  // A local Ghana number ("0530472308") becomes international ("233530472308").
  if (/^0\d{9}$/.test(digits)) digits = `233${digits.slice(1)}`;
  return digits.length >= 9 ? `https://wa.me/${digits}` : null;
}

/** Splits the phone field ("+233… / +233…", commas or new lines) into numbers. */
export function phoneNumbers(value: string): { label: string; href: string }[] {
  return value
    .split(/[\n,/]+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((label) => ({ label, href: `tel:${label.replace(/[^\d+]/g, "")}` }));
}
