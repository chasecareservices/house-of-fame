# Switching on Paystack payments

The shop is already built for Paystack (card and Mobile Money). The only thing
missing is the secret key. Until it is added, checkout shows "Online payment
isn't switched on yet" and the Pay button is disabled.

## When the client's Paystack account is ready

1. **Paystack → Settings → API Keys & Webhooks.** Copy the **Secret Key**.
   - `sk_test_…` while testing (no real money), `sk_live_…` to take real payments.
   - The public key (`pk_…`) is not needed.
2. **Same Paystack page → Webhook URL:**
   `https://www.houseoffamegh.com/api/paystack/webhook`
   (use the test or live tab that matches the key).
3. **Vercel → Project → Settings → Environment Variables.** Add
   `PAYSTACK_SECRET_KEY` = the secret key, for **Production**.
4. **Vercel → Deployments → latest → ⋯ → Redeploy.** (Variables only take
   effect after a redeploy.)
5. **Admin → Payments & email → Test connection.** It should say
   "Connected: Paystack accepted the key", and the badge shows Test or Live.

## Test before going live

With the `sk_test_` key, buy something on the site and pay with a Paystack
test card or test Mobile Money number (listed in Paystack's docs under
"Test payments"). Check that:

- the order appears in Admin → Orders as **Paid**;
- the stock for that item went down;
- Paystack → Transactions shows the payment.

Then replace the key with `sk_live_`, set the live webhook URL in Paystack,
and redeploy. The admin dashboard shows a yellow notice until the live key is in.

## How it works (for developers)

- `startCheckout` re-prices the cart on the server, saves a pending order and
  sends the customer to Paystack's hosted page. Card details never touch our site.
- Paystack confirms by webhook (`/api/paystack/webhook`, HMAC-SHA512 signature
  checked) and the success page also verifies the transaction directly.
- `mark_order_paid` (database) checks the amount and currency, takes stock once
  (repeat webhooks are ignored) and rejects underpayments.
- Tested end to end against a mock Paystack: correct total charged even with a
  tampered cart price, stock reduced once, repeat webhook ignored, underpaid
  order marked failed, forged signature refused (401).
