import Image from "next/image";
import Link from "next/link";
import { AdminForm, Field } from "@/components/admin/form";
import { site } from "@/lib/site";
import { signIn } from "../actions";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1.1fr_1fr]">
      {/* Brand side: photo with the logo (a band on top on small screens) */}
      <aside className="relative flex min-h-56 flex-col justify-between overflow-hidden bg-brand p-8 text-white lg:min-h-screen lg:p-12">
        {/* Photo fills the lower part and fades into the navy behind the logo */}
        <div className="absolute inset-x-0 top-[30%] bottom-0 lg:top-[22%]" aria-hidden="true">
          <Image
            src="/fame-models/group-colour.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover object-top opacity-60"
          />
          <div className="absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-brand to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand via-brand/80 to-transparent" />
        </div>

        <Image
          src="/brand/hof-logo.png"
          alt={site.name}
          width={576}
          height={425}
          priority
          className="relative h-16 w-auto drop-shadow lg:h-24"
        />
        <div className="relative mt-8 hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            Admin
          </p>
          <p className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight">
            Talents, content, events &amp; media.
          </p>
          <p className="mt-3 max-w-md text-sm text-white/70">
            Manage the shop, models, shows, team and messages for {site.name}.
          </p>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <Image
            src="/brand/hof-mark.png"
            alt=""
            width={273}
            height={282}
            className="hidden h-12 w-auto lg:block"
          />
          <h1 className="font-display lg:mt-6 text-3xl font-bold">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sign in to the {site.name} dashboard.
          </p>

          <div className="mt-8">
            <AdminForm action={signIn} submitLabel="Sign in">
              <Field
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
              <Field
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </AdminForm>
          </div>

          <p className="mt-10 border-t border-border pt-6 text-sm text-muted">
            <Link href="/" className="font-medium text-brand hover:underline">
              ← Back to the website
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
