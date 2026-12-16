import Image from "next/image";
import { SubmitButton } from "./form";

/** Thumbnails with "Make main photo" and "Remove" buttons. */
export function ImageGrid({
  images,
  removeAction,
  makeMainAction,
}: {
  images: { id: string; url: string | null }[];
  removeAction: (formData: FormData) => Promise<void>;
  makeMainAction?: (formData: FormData) => Promise<void>;
}) {
  if (!images.length) return <p className="text-sm text-muted">No photos yet.</p>;
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {images.map((img, i) => (
        <li key={img.id} className="overflow-hidden rounded-lg border border-border bg-white">
          <div className="relative aspect-[3/4] bg-surface">
            {img.url && (
              <Image src={img.url} alt="" fill sizes="200px" className="object-cover" />
            )}
            {i === 0 && makeMainAction && (
              <span className="absolute top-2 left-2 rounded bg-foreground/80 px-2 py-0.5 text-xs text-background">
                Main
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 p-2">
            {makeMainAction && i > 0 && (
              <form action={makeMainAction}>
                <input type="hidden" name="id" value={img.id} />
                <SubmitButton variant="secondary">Make main</SubmitButton>
              </form>
            )}
            <form action={removeAction}>
              <input type="hidden" name="id" value={img.id} />
              <SubmitButton variant="danger">Remove</SubmitButton>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
