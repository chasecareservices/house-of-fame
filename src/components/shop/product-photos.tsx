"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductPhotos({ photos, name }: { photos: { url: string; alt: string }[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = photos[index];

  return (
    <div>
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface">
        {current ? (
          <Image src={current.url} alt={current.alt} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-6xl text-border">{name.slice(0, 1)}</div>
        )}
      </div>
      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {photos.map((p, i) => (
            <li key={p.url}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className="relative block aspect-[3/4] w-full overflow-hidden rounded-lg bg-surface ring-brand aria-[current=true]:ring-2"
              >
                <Image src={p.url} alt="" fill sizes="100px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
