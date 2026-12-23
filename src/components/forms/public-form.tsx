"use client";

import { startTransition, useActionState } from "react";

type FormState = { ok?: boolean; error?: string; message?: string } | undefined;

const inputClass =
  "mt-1 block w-full rounded-lg border border-border bg-white px-4 py-3 text-base focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

/**
 * Public form: keeps the visitor's input on errors and swaps to a thank-you
 * message on success. Includes a hidden honeypot field to catch spam bots.
 */
export function PublicForm({
  action,
  children,
  submitLabel,
  successTitle = "Thank you!",
  successText,
  className = "space-y-4",
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  successTitle?: string;
  successText: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  if (state?.ok) {
    return (
      <div role="status" className="rounded-xl border border-border bg-surface p-6">
        <p className="font-display text-xl font-medium">{successTitle}</p>
        <p className="mt-1 text-muted">{state.message ?? successText}</p>
      </div>
    );
  }

  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {children}
      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="bg-foreground px-10 py-4 text-xs font-medium tracking-[0.2em] text-background uppercase transition hover:bg-brand disabled:opacity-50"
      >
        {pending ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}

export function Input({
  label,
  name,
  ...props
}: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input name={name} className={inputClass} {...props} />
    </label>
  );
}

export function TextArea({
  label,
  name,
  rows = 5,
  ...props
}: { label: string; name: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <textarea name={name} rows={rows} className={inputClass} {...props} />
    </label>
  );
}

export function SelectInput({
  label,
  name,
  options,
  ...props
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select name={name} className={inputClass} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
