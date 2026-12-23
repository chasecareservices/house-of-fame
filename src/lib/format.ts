/** Formats pesewas as Ghana cedis, e.g. 25000 → "GH₵ 250.00". */
export function formatCedis(pesewas: number): string {
  return `GH₵ ${(pesewas / 100).toLocaleString("en-GH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Shop price text: a price of 0 means the admin has not set one yet. */
export function priceLabel(pesewas: number): string {
  return pesewas > 0 ? formatCedis(pesewas) : "Price coming soon";
}

/** Parses a cedi amount typed by an admin ("250", "1,250.5") into pesewas. */
export function parseCedis(input: string): number | null {
  const cleaned = input.replace(/[,\s]|GH₵|GHS/gi, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

/** Pesewas → plain cedi string for form inputs, e.g. 25000 → "250.00". */
export function cedisInput(pesewas: number | null | undefined): string {
  return pesewas == null ? "" : (pesewas / 100).toFixed(2);
}

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(value: string | Date, withTime = false): string {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Africa/Accra",
  });
}
