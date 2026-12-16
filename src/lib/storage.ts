export const buckets = ["products", "models", "events", "team", "site"] as const;
export type Bucket = (typeof buckets)[number];

/** Public URL of a file in one of the public Supabase Storage buckets. */
export function publicUrl(bucket: Bucket, path: string | null | undefined): string | null {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${base}/storage/v1/object/public/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}
