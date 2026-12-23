export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <section>
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-2 text-center sm:px-6 sm:pt-20">
        <h1 className="font-display text-5xl font-medium sm:text-7xl">{title}</h1>
        {children && <div className="mx-auto mt-4 max-w-2xl text-lg text-muted">{children}</div>}
      </div>
    </section>
  );
}

export function ComingSoon({ items }: { items: string[] }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand">Coming soon</p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
