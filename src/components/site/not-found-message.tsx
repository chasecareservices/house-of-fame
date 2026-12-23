import Link from "next/link";

export function NotFoundMessage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand">404</p>
      <h1 className="mt-2 font-display text-4xl font-medium">Page not found</h1>
      <p className="mt-4 text-lg text-muted">
        The page you&apos;re looking for has moved or no longer exists.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase hover:bg-brand hover:opacity-90">
          Go home
        </Link>
        <Link href="/shop" className="border border-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] uppercase hover:bg-surface">
          Visit the shop
        </Link>
      </div>
    </div>
  );
}
