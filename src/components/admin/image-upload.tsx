"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MAX_SIDE = 2000;

/** Shrinks large photos in the browser before upload to save storage and data. */
async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85),
  );
  return blob ?? file;
}

/**
 * Uploads photos straight from the browser to Supabase Storage (allowed for
 * admins by the storage policies), then hands the stored paths to a server
 * action that records them in the database.
 */
export function ImageUpload({
  bucket,
  folder,
  onUploaded,
  multiple = true,
  label = "Upload photos",
}: {
  bucket: string;
  folder: string;
  onUploaded: (paths: string[]) => Promise<void>;
  multiple?: boolean;
  label?: string;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const supabase = createClient();
    const paths: string[] = [];
    try {
      for (const [i, file] of Array.from(files).entries()) {
        setStatus(`Uploading ${i + 1} of ${files.length}…`);
        const blob = await prepareImage(file);
        const ext = blob.type === "image/webp" ? "webp" : (file.name.split(".").pop() ?? "jpg");
        const path = `${folder}/${crypto.randomUUID()}.${ext.toLowerCase()}`;
        const { error } = await supabase.storage
          .from(bucket)
          .upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (error) throw error;
        paths.push(path);
      }
      await onUploaded(paths);
      setStatus(`${paths.length} photo${paths.length === 1 ? "" : "s"} added.`);
      router.refresh();
    } catch (err) {
      setStatus(`Upload failed: ${err instanceof Error ? err.message : "unknown error"}`);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label
        className={`cursor-pointer rounded-md border border-dashed border-border bg-white px-4 py-2 text-sm font-semibold hover:bg-surface ${busy ? "pointer-events-none opacity-50" : ""}`}
      >
        {label}
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>
      {status && <span className="text-sm text-muted">{status}</span>}
    </div>
  );
}
