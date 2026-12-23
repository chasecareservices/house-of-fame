import Image from "next/image";
import type { Footprint } from "@/lib/footprints";

export function BrandCard({ item }: { item: Footprint }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white">
      {item.logo && (
        <div className="relative aspect-[2/1]" style={{ background: item.logo.background }}>
          <Image
            src={item.logo.src}
            alt={`${item.name} logo`}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="object-contain p-6"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">
        <FootprintText item={item} />
      </div>
    </article>
  );
}

export function TextCard({ item }: { item: Footprint }) {
  return (
    <article className="rounded-2xl border border-border bg-white p-6">
      <FootprintText item={item} />
    </article>
  );
}

function FootprintText({ item }: { item: Footprint }) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-semibold">{item.name}</h3>
        {item.since && (
          <span className="rounded-full bg-surface px-3 py-0.5 text-xs font-semibold text-brand">Since {item.since}</span>
        )}
      </div>
      <div className="mt-3 space-y-3 text-muted">
        {item.text.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      {item.handles && (
        <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm font-semibold">
          {item.handles.map((h) => (
            <li key={h.url}>
              <a href={h.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                {h.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
