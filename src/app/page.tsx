import Link from "next/link";
import { ComingSoon } from "@/components/page-intro";
import { site } from "@/lib/site";

export default function FashionPage() {
  return (
    <>
      <section className="bg-foreground text-background">
        <div className="mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-center px-4 py-24 sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent">
            The latest collection
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold leading-tight sm:text-7xl">
            {site.name}
          </h1>
          <p className="mt-6 max-w-xl text-lg opacity-80">{site.tagline}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="rounded-full bg-brand px-8 py-3 font-semibold text-brand-foreground transition hover:opacity-90"
            >
              Shop Now
            </Link>
            <Link
              href="/events"
              className="rounded-full border border-background/40 px-8 py-3 font-semibold transition hover:border-accent hover:text-accent"
            >
              Shows & Events
            </Link>
          </div>
        </div>
      </section>

      <ComingSoon
        items={[
          "Lookbook / photo gallery of designs",
          "Featured products with Shop Now buttons",
          "Brand teaser with links to Models and Shows & Events",
          "Newsletter sign-up",
        ]}
      />
    </>
  );
}
