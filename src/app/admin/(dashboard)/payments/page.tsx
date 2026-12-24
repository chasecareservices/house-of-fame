import { AdminPageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";
import { paystackMode } from "@/lib/paystack";
import { siteUrl } from "@/lib/site";
import { TestPaystackButton } from "./test-button";

export const instant = false;

// Shows whether payments and emails are switched on. Only names and modes are
// shown, never key values.
export default async function PaymentsPage() {
  await requireAdmin();
  const mode = paystackMode();
  const isProduction = process.env.VERCEL_ENV === "production";
  const webhook = `${siteUrl}/api/paystack/webhook`;
  const emailReady = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
  const businessEmail = Boolean(process.env.BUSINESS_EMAIL);

  return (
    <>
      <AdminPageHeader title="Payments & email" description="Whether online payment and order emails are switched on." />

      <section className="space-y-5 rounded-xl border border-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Paystack (card & Mobile Money)</h2>
          <Status
            tone={mode === "live" ? "good" : mode === "test" ? "warn" : "bad"}
            label={
              mode === "live"
                ? "Live: taking real payments"
                : mode === "test"
                  ? "Test mode: no real money"
                  : mode === "invalid"
                    ? "Key looks wrong"
                    : "Not connected"
            }
          />
        </div>

        {mode === null && (
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
            <li>
              In Paystack: Settings → API Keys &amp; Webhooks, copy the <strong>Secret Key</strong> (starts with{" "}
              <code>sk_live_</code>, or <code>sk_test_</code> for testing).
            </li>
            <li>
              In Vercel: Project → Settings → Environment Variables, add <code>PAYSTACK_SECRET_KEY</code> with that
              value (Production).
            </li>
            <li>In Vercel: Deployments → latest → Redeploy.</li>
            <li>Set the webhook URL below in Paystack, then come back and press Test connection.</li>
          </ol>
        )}
        {mode === "invalid" && (
          <p className="text-sm text-red-700">
            <code>PAYSTACK_SECRET_KEY</code> should start with <code>sk_live_</code> or <code>sk_test_</code>. The
            public key (<code>pk_…</code>) is not the one needed.
          </p>
        )}
        {mode === "test" && isProduction && (
          <p className="text-sm text-amber-700">
            The live site is using a test key, so customers can&apos;t really pay. Swap in the live secret key when
            you&apos;re ready to sell, then redeploy.
          </p>
        )}

        <div>
          <p className="text-sm font-medium">Webhook URL (paste into Paystack → Settings → API Keys &amp; Webhooks)</p>
          <code className="mt-1 block rounded-lg bg-surface px-3 py-2 text-sm break-all select-all">{webhook}</code>
        </div>

        <TestPaystackButton disabled={mode === null} />
      </section>

      <section className="mt-6 space-y-3 rounded-xl border border-border bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Order & form emails (Resend)</h2>
          <Status tone={emailReady ? "good" : "bad"} label={emailReady ? "Switched on" : "Not connected"} />
        </div>
        <p className="text-sm text-muted">
          Needs <code>RESEND_API_KEY</code> and <code>EMAIL_FROM</code> in Vercel.{" "}
          {businessEmail
            ? "Notifications go to the BUSINESS_EMAIL inbox."
            : "Add BUSINESS_EMAIL to receive new order, booking and message notifications."}{" "}
          Without these the shop still works; emails are just skipped.
        </p>
      </section>
    </>
  );
}

function Status({ tone, label }: { tone: "good" | "warn" | "bad"; label: string }) {
  const colours = {
    good: "bg-green-100 text-green-800",
    warn: "bg-amber-100 text-amber-800",
    bad: "bg-red-100 text-red-800",
  };
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colours[tone]}`}>{label}</span>;
}
