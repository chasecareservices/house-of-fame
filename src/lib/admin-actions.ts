import "server-only";
import { refresh, updateTag } from "next/cache";
import { slugify } from "@/lib/format";

export type ActionState = { error?: string; message?: string } | undefined;

export function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function checked(formData: FormData, name: string): boolean {
  return formData.get(name) === "on";
}

export function int(formData: FormData, name: string, fallback = 0): number {
  const n = Number.parseInt(text(formData, name), 10);
  return Number.isFinite(n) ? n : fallback;
}

/** Postgres unique-violation error code. */
export const UNIQUE_VIOLATION = "23505";

/** A slug made from the name, with a short random suffix when retrying. */
export function makeSlug(name: string, attempt: number): string {
  const base = slugify(name) || "item";
  return attempt === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

export function friendlyError(error: { message: string; code?: string } | null): string {
  if (!error) return "Something went wrong. Please try again.";
  if (error.code === UNIQUE_VIOLATION) return "That already exists. Please use a different value.";
  return error.message;
}

/** After an admin change: refresh the public pages' cache and the admin page. */
export function changed(...cacheTags: string[]) {
  for (const tag of cacheTags) updateTag(tag);
  refresh();
}

type Inserter = {
  from: (table: string) => {
    insert: (row: Record<string, unknown>) => {
      select: (cols: string) => {
        single: () => PromiseLike<{
          data: { id: string } | null;
          error: { message: string; code?: string } | null;
        }>;
      };
    };
  };
};

/** Inserts a row with a slug made from `name`, retrying if the slug is taken. */
export async function insertWithSlug(
  supabase: unknown,
  table: string,
  row: Record<string, unknown>,
  name: string,
): Promise<{ id: string } | { error: string }> {
  const db = supabase as Inserter;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await db
      .from(table)
      .insert({ ...row, slug: makeSlug(name, attempt) })
      .select("id")
      .single();
    if (data) return { id: data.id };
    if (error?.code !== UNIQUE_VIOLATION) return { error: friendlyError(error) };
  }
  return { error: "Could not create a unique web address. Try a different name." };
}

type StorageRemover = {
  storage: {
    from: (bucket: string) => {
      remove: (paths: string[]) => PromiseLike<{ error: { message: string } | null }>;
    };
  };
};

/** Deletes files from a bucket. Failures are logged, not shown: the row is already gone. */
export async function removeFiles(supabase: unknown, bucket: string, paths: (string | null | undefined)[]) {
  // Site files (paths starting with "/") are not in storage, so there is nothing to delete.
  const list = paths.filter((p): p is string => Boolean(p) && !p!.startsWith("/"));
  if (!list.length) return;
  const { error } = await (supabase as StorageRemover).storage.from(bucket).remove(list);
  if (error) console.error(`Could not delete files from ${bucket}:`, error.message);
}
