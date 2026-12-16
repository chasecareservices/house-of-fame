import Image from "next/image";
import Link from "next/link";
import { AdminPageHeader, Badge, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { publicUrl } from "@/lib/storage";
import type { Model } from "@/lib/types";

export const instant = false;

type Row = Model & { model_images: { storage_path: string; sort_order: number }[] };

export default async function ModelsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("models")
    .select("*, model_images(storage_path, sort_order)")
    .order("sort_order")
    .order("name");
  const models = (data ?? []) as Row[];

  return (
    <>
      <AdminPageHeader
        title="Models"
        description="Profiles shown on the Models page."
        action={{ label: "Add model", href: "/admin/models/new" }}
      />
      {models.length === 0 ? (
        <EmptyState>No models yet.</EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {models.map((m) => {
            const main = [...m.model_images].sort((a, b) => a.sort_order - b.sort_order)[0];
            const url = publicUrl("models", main?.storage_path);
            return (
              <li key={m.id}>
                <Link
                  href={`/admin/models/${m.id}`}
                  className="block overflow-hidden rounded-xl border border-border bg-white hover:border-brand"
                >
                  <div className="relative aspect-[3/4] bg-surface">
                    {url && <Image src={url} alt="" fill sizes="250px" className="object-cover" />}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="font-medium">{m.name}</span>
                    {m.is_published ? <Badge tone="good">Live</Badge> : <Badge>Hidden</Badge>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
