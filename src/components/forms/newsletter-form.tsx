"use client";

import { startTransition, useActionState } from "react";
import { subscribe } from "@/app/(site)/actions";

/** tone: "light" (white page), "dark" (dark footer) or "brand" (on the brand colour). */
export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" | "brand" }) {
  const dark = tone !== "light";
  const [state, formAction, pending] = useActionState(subscribe, undefined);

  if (state?.ok) {
    return (
      <p role="status" className="font-medium">
        {state.message}
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="w-full max-w-md"
    >
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={`newsletter-email-${tone}`}>
          Email address
        </label>
        <input
          id={`newsletter-email-${tone}`}
          name="email"
          type="email"
          required
          placeholder="Your email address"
          autoComplete="email"
          className={`min-w-0 flex-1 rounded-full border px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent ${
            dark
              ? "border-white/20 bg-white/10 text-background placeholder:text-background/60"
              : "border-border bg-white"
          }`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`shrink-0 rounded-full px-6 py-3 text-sm font-semibold hover:opacity-90 disabled:opacity-50 ${
            tone === "brand" ? "bg-foreground text-background" : "bg-brand text-brand-foreground"
          }`}
        >
          {pending ? "…" : "Subscribe"}
        </button>
      </div>
      {state?.error && (
        <p role="alert" className={`mt-2 text-sm ${tone === "dark" ? "text-accent" : tone === "brand" ? "font-semibold text-background" : "text-red-700"}`}>
          {state.error}
        </p>
      )}
    </form>
  );
}
