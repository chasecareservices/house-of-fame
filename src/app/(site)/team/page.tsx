import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/page-intro";
import { EmptyNote, Section } from "@/components/site/section";
import { getTeam } from "@/lib/data";
import { publicUrl } from "@/lib/storage";

export const metadata: Metadata = {
  title: "Team",
  description: "The people behind the brand.",
};

export default async function TeamPage() {
  const team = await getTeam();

  return (
    <>
      <PageIntro title="Team">The people behind the brand.</PageIntro>
      {/* Team group photo */}
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <figure className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-surface sm:aspect-[16/9]">
          <Image
            src="/team/team-group.webp"
            alt="The House of Fame team together in the studio"
            fill
            priority
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="object-cover object-[center_35%]"
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 pt-20 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
              House of Fame
            </p>
            <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Talents · Content · Events · Media
            </p>
          </figcaption>
        </figure>
      </section>
      <Section eyebrow="Our team" title="Meet the team">
        {team.length === 0 ? (
          <EmptyNote>Team profiles are coming soon.</EmptyNote>
        ) : (
          <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => {
              const photo = publicUrl("team", m.photo_path);
              const links = [
                { label: "Instagram", href: m.instagram_url },
                { label: "TikTok", href: m.tiktok_url },
                { label: "LinkedIn", href: m.linkedin_url },
              ].filter((l) => l.href);
              return (
                <li key={m.id}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
                    {photo ? (
                      <Image
                        src={photo}
                        alt={m.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover object-top transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-6xl text-border">
                        {m.name.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">
                    {m.name}
                  </h3>
                  {m.role && (
                    <p className="text-sm font-semibold text-brand">{m.role}</p>
                  )}
                  {m.bio && (
                    <p className="mt-2 whitespace-pre-line text-muted">
                      {m.bio}
                    </p>
                  )}
                  {links.length > 0 && (
                    <ul className="mt-3 flex gap-4 text-sm font-medium">
                      {links.map((l) => (
                        <li key={l.label}>
                          <a
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-brand"
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </>
  );
}
