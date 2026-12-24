"use client";

import { useActionState } from "react";
import { testPaystack } from "./actions";

export function TestPaystackButton({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState(testPaystack, undefined);
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <button
        type="submit"
        disabled={disabled || pending}
        className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-brand-foreground disabled:opacity-50"
      >
        {pending ? "Checking…" : "Test connection"}
      </button>
      {state?.message && <p className="text-sm text-green-700">{state.message}</p>}
      {state?.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
