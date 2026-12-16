import Link from "next/link";

export function Section({
  title,
  eyebrow,
  link,
  children,
  className = "",
  id,
}: {
  id?: string;
  title: string;
  eyebrow?: string;
  link?: { label: string; href: string };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 ${className}`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">{eyebrow}</p>
          )}
          <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">{title}</h2>
        </div>
        {link && (
          <Link href={link.href} className="text-sm font-semibold text-brand hover:underline">
            {link.label} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted">
      {children}
    </p>
  );
}
