import Image from "next/image";
import Link from "next/link";
import { AdminPageHeader, Badge, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { formatCedis } from "@/lib/format";
import { publicUrl } from "@/lib/storage";
import type { Product } from "@/lib/types";

export const instant = false;

type Row = Product & {
  categories: { name: string } | null;
  product_images: { storage_path: string; sort_order: number }[];
  product_variants: { stock_qty: number }[];
};

export default async function ProductsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(name), product_images(storage_path, sort_order), product_variants(stock_qty)")
    .order("created_at", { ascending: false });
  const products = (data ?? []) as Row[];

  return (
    <>
      <AdminPageHeader
        title="Products"
        description={`${products.length} product${products.length === 1 ? "" : "s"}`}
        action={{ label: "Add product", href: "/admin/products/new" }}
      />
      {error && <p className="mb-4 text-sm text-red-700">{error.message}</p>}
      {products.length === 0 ? (
        <EmptyState>No products yet. Add your first product to start selling.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface/50 text-xs uppercase text-muted">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const main = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
                const url = publicUrl("products", main?.storage_path);
                const stock = p.product_variants.reduce((n, v) => n + v.stock_qty, 0);
                return (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-surface/40">
                    <td className="p-3">
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 font-medium">
                        <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-surface">
                          {url && <Image src={url} alt="" fill sizes="40px" className="object-cover" />}
                        </span>
                        {p.name}
                      </Link>
                    </td>
                    <td className="p-3 text-muted">{p.categories?.name ?? "—"}</td>
                    <td className="p-3">{formatCedis(p.price)}</td>
                    <td className="p-3">
                      {p.product_variants.length === 0 ? (
                        <Badge tone="warn">No sizes</Badge>
                      ) : stock === 0 ? (
                        <Badge tone="bad">Sold out</Badge>
                      ) : (
                        stock
                      )}
                    </td>
                    <td className="space-x-1 p-3">
                      {p.is_published ? <Badge tone="good">Live</Badge> : <Badge>Hidden</Badge>}
                      {p.is_featured && <Badge tone="info">Featured</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
