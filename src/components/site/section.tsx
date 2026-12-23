import Link from "next/link";

export function Section({
  title,
  link,
  children,
  className = "",
  id,
}: {
  id?: string;
  title: string;
  /** No longer shown; kept so older calls still compile. */
  eyebrow?: string;
  link?: { label: string; href: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20 ${className}`}>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-foreground/15 pb-4">
        <h2 className="font-display text-3xl font-medium sm:text-5xl">
          {title}
        </h2>
        {link && (
          <Link
            href={link.href}
            className="text-xs font-medium tracking-[0.2em] uppercase underline-offset-4 hover:underline"
          >
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="border-y border-border py-12 text-center text-muted">
      {children}
    </p>
  );
}
