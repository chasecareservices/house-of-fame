import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { site } from "@/lib/site";
import { signOut } from "../actions";

export const instant = false;

export default async function DashboardLayout({ children }: LayoutProps<"/admin">) {
  const { user } = await requireAdmin();

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col md:flex-row">
      <aside className="border-b border-border bg-white p-4 md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <Link href="/admin" className="block px-3 font-display text-lg font-bold">
          {site.name}
        </Link>
        <p className="mb-5 truncate px-3 text-xs text-muted">{user.email}</p>
        <AdminNav />
        <div className="mt-6 flex flex-col gap-1 px-3 text-sm">
          <Link href="/" className="text-muted hover:text-foreground">
            View website ↗
          </Link>
          <form action={signOut}>
            <button type="submit" className="text-muted hover:text-foreground">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4 sm:p-8">{children}</div>
    </div>
  );
}
