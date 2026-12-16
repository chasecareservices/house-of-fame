import Image from "next/image";
import Link from "next/link";
import { AdminPageHeader, Badge, EmptyState } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { publicUrl } from "@/lib/storage";
import type { TeamMember } from "@/lib/types";

export const instant = false;

export default async function TeamPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("team_members").select("*").order("sort_order").order("name");
  const team = (data ?? []) as TeamMember[];

  return (
    <>
      <AdminPageHeader
        title="Team"
        description="Shown on the Team page in this order."
        action={{ label: "Add team member", href: "/admin/team/new" }}
      />
      {team.length === 0 ? (
        <EmptyState>No team members yet.</EmptyState>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-white">
          {team.map((m) => {
            const url = publicUrl("team", m.photo_path);
            return (
              <li key={m.id}>
                <Link href={`/admin/team/${m.id}`} className="flex items-center gap-4 p-4 hover:bg-surface/40">
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-surface">
                    {url && <Image src={url} alt="" fill sizes="48px" className="object-cover" />}
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium">{m.name}</span>
                    <span className="block text-sm text-muted">{m.role}</span>
                  </span>
                  {!m.is_published && <Badge>Hidden</Badge>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
