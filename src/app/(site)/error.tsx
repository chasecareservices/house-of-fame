"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-4xl font-bold">Something went wrong</h1>
      <p className="mt-4 text-lg text-muted">Sorry, this page didn&apos;t load properly. Please try again.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-brand px-6 py-3 font-semibold text-brand-foreground hover:opacity-90"
        >
          Try again
        </button>
        <Link href="/" className="rounded-full border border-border px-6 py-3 font-semibold hover:bg-surface">
          Go home
        </Link>
      </div>
    </div>
  );
}
