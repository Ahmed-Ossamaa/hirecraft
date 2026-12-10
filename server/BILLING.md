# Billing and subscriptions

Technically uses Stripe subscriptions for paid company plans. The API keeps a local subscription record for authorization and plan limits, and reconciles it with Stripe through checkout confirmation, signed webhooks, and scheduled provider checks.

## Subscription lifecycle

1. **Starting a paid plan:** A company selects a paid plan and the API creates a Stripe Checkout Session. The browser is redirected to Stripe Checkout.
2. **Confirming checkout:** On return to the success page, the client asks the API to confirm the session. The API verifies that payment succeeded, retrieves the Stripe subscription, and synchronizes local state. This synchronous check helps activate a subscription even if webhook delivery is delayed.
3. **Processing provider events:** Stripe webhooks are verified against the raw request body and webhook signing secret. Each event is recorded and applied in a database transaction; a repeated provider event is skipped.
4. **Reconciling state:** The API periodically retrieves active and past-due subscriptions from Stripe to refresh local status, dates, and prices.

## Idempotency and consistency

- Checkout requests accept an optional idempotency key, which is passed to Stripe. If none is supplied, the API generates a UUID for that request. A company changing from Free to a paid plan uses this checkout path.
- Processed webhook events are stored by provider and event ID. The event record and subscription update share a transaction, so a failed update can be retried without marking the event as completed.
- Operations that check company plan limits use a company-level database lock to serialize concurrent publishing and member reservation changes.
- Checkout confirmation and webhook processing both synchronize subscription state. Reconciliation jobs provide a further repair path if provider events were delayed or missed.

## Plan changes and cancellation

- **New paid subscription:** Companies without an active paid provider subscription use Stripe Checkout.
- **Upgrade:** An upgrade is applied immediately. Stripe starts a new billing cycle for the new price; the local subscription is updated only after Stripe reports an active subscription. The upgrade clears an existing scheduled downgrade or cancellation.
- **Downgrade:** A downgrade is scheduled with a Stripe subscription schedule for the end of the current billing period. The current plan remains effective until then.
- **Cancel paid subscription:** Cancellation is scheduled for the end of the current billing period. The company keeps its current subscription until its period expires; the API then marks it expired and reconciles the company against the Free plan.
- **Usage limits:** The effective plan controls active jobs, job posting credits per billing period, and company member seats. Pending invitations reserve seats. When a lower plan takes effect, reconciliation closes excess active jobs and deactivates or revokes excess memberships to bring the company within its new limits(keeping atleast on Active Company_Admin).

## Stripe configuration

The server environment requires a Stripe secret key, webhook signing secret, checkout success and cancel URLs, and six recurring price IDs: Starter, Pro, and Enterprise, each with monthly and yearly prices. Use test-mode keys and prices locally and matching live-mode values in production. See [the server environment template](.env.example) for the exact variable names.

Webhook endpoint: `POST /api/v1/webhooks/payment`.

## Related guides

- [Local setup and production seed commands](DEVELOPMENT_SEEDING.md)
- [Database migrations](DATABASE_MIGRATIONS.md)
