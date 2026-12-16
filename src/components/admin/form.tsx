"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

type ActionState = { error?: string; message?: string } | undefined;

export function AdminForm({
  action,
  children,
  submitLabel = "Save",
  resetOnSuccess = false,
  className = "space-y-5",
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel?: string;
  resetOnSuccess?: boolean;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && state?.message) ref.current?.reset();
  }, [state, resetOnSuccess]);

  // Submitting through onSubmit (rather than the form's action prop) stops
  // React from clearing every field, so a validation error keeps the input.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form ref={ref} onSubmit={handleSubmit} className={className}>
      {children}
      <div className="flex items-center gap-4">
        <SubmitButton pending={pending}>{submitLabel}</SubmitButton>
        {state?.error && (
          <p role="alert" className="text-sm text-red-700">
            {state.error}
          </p>
        )}
        {state?.message && (
          <p role="status" className="text-sm text-green-700">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

export function SubmitButton({
  children,
  variant = "primary",
  pending: pendingProp,
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger";
  pending?: boolean;
}) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  const styles = {
    primary: "bg-foreground text-background hover:opacity-90",
    secondary: "border border-border bg-white hover:bg-surface",
    danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  }[variant];
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-md px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${styles}`}
    >
      {pending ? "Working…" : children}
    </button>
  );
}

const inputClass =
  "mt-1 block w-full rounded-md border border-border bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, name, hint, ...props }: FieldProps) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input name={name} className={inputClass} {...props} />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  name,
  hint,
  rows = 4,
  ...props
}: { label: string; name: string; hint?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <textarea name={name} rows={rows} className={inputClass} {...props} />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Select({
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
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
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

export function Checkbox({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-[var(--brand)]"
      />
      {label}
    </label>
  );
}

/** A one-button form, e.g. delete, with an optional confirmation prompt. */
export function ActionButton({
  action,
  children,
  confirm: confirmText,
  variant = "secondary",
}: {
  action: () => Promise<void>;
  children: React.ReactNode;
  confirm?: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (confirmText && !window.confirm(confirmText)) e.preventDefault();
      }}
    >
      <SubmitButton variant={variant}>{children}</SubmitButton>
    </form>
  );
}
