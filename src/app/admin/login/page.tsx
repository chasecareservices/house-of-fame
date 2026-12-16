import { AdminForm, Field } from "@/components/admin/form";
import { site } from "@/lib/site";
import { signIn } from "../actions";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-border bg-white p-8 shadow-sm">
        <p className="font-display text-2xl font-bold">{site.name}</p>
        <h1 className="mt-1 text-sm text-muted">Sign in to the admin dashboard</h1>
        <div className="mt-6">
          <AdminForm action={signIn} submitLabel="Sign in">
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Field
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </AdminForm>
        </div>
      </div>
    </div>
  );
}
