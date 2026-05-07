# Kolob — Phase Roadmap (B onward)

> Last updated 2026-05-07. Owner: Mike (alphak3y). Status snapshots live at the top of each phase section.

## TL;DR

Phase A is shipped as a fixture-only Vercel preview — pretty enough to show. Everything below is the path from "demo we can show a bike shop" to "system that runs the bike shop." The cleanest path through is **B → C → D → G**: stand up the backend, connect Lightspeed, harden the workshop module, then add a real POS layer. Renta integration (E) and shared packages (F) slot in where convenient. POS (G) is the biggest single bet.

## Where we are right now (Phase A)

Done:
- Polished stub UI (Next 15 + React 19 + Tailwind v4 + pnpm + shadcn-style primitives)
- Dark mode default, light/dark toggle, no-flash boot
- 14 admin screens — Dashboard, Workshop (drag-and-drop), Purchase Orders (list + rich detail w/ tabs), Receiving, Transfers, Stock Counts, Catalog (with Service category + synonyms), Suppliers, Outlets, Reports, Integrations, Team, Team Board, Settings
- Public `/track` "Where's my bike?" lookup with branded layout (no admin chrome)
- Lightspeed-parity data shape throughout (vendor SKU, MAP, supply price, outlets, sync source)
- Collapsible overview on every page (per-page persisted)

Out:
- All data is fixtures. No DB, no auth, no API.
- No Lightspeed connection (the OAuth screen is a mock).
- No multi-user, no roles, no PINs.
- No POS, no payments.

## Guiding principles

1. **Always keep `main` deployable.** Every PR ships behind a feature flag if not user-ready.
2. **One Phase = one shippable improvement to a real bike shop.** Do not stack phases without a release between them.
3. **Lightspeed is tier-1 from day one.** We are positioned as "the polished alternative interface to Lightspeed." Every backend choice respects that — Lightspeed is the system of record for retail until we earn the right to push back.
4. **Never break the visual quality bar.** Dark mode polish, motion budget, spacing system established in Phase A is the baseline. Don't degrade it for speed.
5. **Stub-friendly architecture.** Keep the `KOLOB_DATA_SOURCE=stub|supabase` toggle viable as long as possible so design + sales work doesn't depend on having real data.
6. **Bias toward boring tech.** Supabase + Next + Vercel is the stack. No Kafka, no microservices, no GraphQL until they buy us something concrete.

## Cross-cutting concerns (apply to every phase)

### Security
- Per-org, row-level security via Supabase RLS as the default trust model.
- Encrypted-at-rest for any tokens, PII (customer phones), and supply-side secrets. Field-level encryption helper extracted from Renta (`src/lib/crypto/field-encryption.ts`).
- Minimal OAuth scopes when connecting external services.
- Audit log on every state change. Append-only.

### Observability
- Sentry for client + server errors.
- Structured logs via `pino` on the server (request-id correlated).
- Vercel Analytics for traffic; Lightspeed sync metrics on a per-org dashboard.

### Data retention
- 7-year retention on financial records (POs, invoices, sales).
- 90-day retention on customer drop-off photos unless attached to a closed warranty case.
- Org offboarding triggers a 30-day soft-delete grace period, then hard delete.

### Testing
- Vitest for units (use Renta conventions).
- Playwright for the four critical flows: PO create → send → receive; Lightspeed connect; Workshop ticket lifecycle; `/track` lookup.
- No mocked Supabase in integration tests (per Renta convention) — use a throwaway schema.

### Dev workflow
- Feature branches → PR → preview deploy → review → merge to `main` → auto-deploy production.
- Conventional commits.
- `pnpm exec tsc --noEmit` and `pnpm lint` clean before merge.

---

## Phase B — Backend foundations & multi-user

**Goal.** Replace fixtures with a real database. Stand up auth so we can have actual user accounts.

**Status.** Not started.

**Why now.** Without B, we can't store anything a customer enters. Every other phase depends on it.

### B1 — Supabase project + schema (1 week)
- Create Supabase project (`kolob-prod`, `kolob-staging`).
- Migrations directory at `supabase/migrations/` matching Renta conventions.
- Initial schema covers: `organizations`, `users`, `memberships`, `outlets` (locations), `vendors` (suppliers), `products`, `product_variants`, `inventory` (per outlet), `purchase_orders`, `purchase_order_lines`, `receiving_events`, `mechanics`, `workshop_tickets`, `team_posts`, `audit_events`. Tables match the Phase A fixture types.
- RLS policies on every table — no bare-table reads from the client.

### B2 — Auth + first session
- Supabase Auth with email magic-link + Google SSO.
- Org-bound sessions (a user can belong to multiple orgs; pick on login).
- Role enum: `owner`, `manager`, `buyer`, `mechanic`, `sales`, `viewer`.

### B3 — Data adapter layer
- `src/lib/data/` with two implementations: `stub` (existing fixtures) and `supabase` (Postgres-backed).
- `KOLOB_DATA_SOURCE` env var picks the implementation.
- Every page consumes the data layer — never imports fixtures directly.
- Stub remains the default in dev so design work doesn't need a DB.

### B4 — First real CRUD (PO, products)
- Server actions for: create PO, edit PO line, send PO, mark partial receive, close PO, add product, edit product.
- Optimistic UI on the dashboard PO row + workshop board.
- Audit log entry on every mutation.

### B5 — Onboarding wizard
- First-login flow: name your org, add your first outlet, invite team, (optional) connect Lightspeed.
- Skippable but recommended.

**Acceptance criteria.**
- A new user signs up, lands on an empty dashboard, creates a PO, signs out, signs back in, the PO is still there.
- All Phase A pages still render correctly when toggled to `stub`.
- TypeScript + tests pass.

**Risks.**
- Schema-design churn — every later phase pays for B1 mistakes. Do the schema review with at least one outside reader before merging.
- Auth UX rough edges (orgs / roles) often surprise teams late. Plan a usability pass at end of B.

---

## Phase C — Lightspeed X-Series integration

**Goal.** Connect a Lightspeed account and pull catalog + inventory + suppliers + sales into Kolob, read-only. The "Integrations" page in the stub becomes real.

**Status.** Not started. Depends on B.

### C1 — OAuth flow
- Authorization Code with PKCE.
- Per-organization connection. Encrypted-at-rest tokens (`field-encryption.ts`).
- Refresh-token rotation, proactive refresh 10 minutes before expiry.
- Disconnect + revoke UI.

### C2 — Initial full sync
- Background job (`/api/jobs/lightspeed-sync`) that paginates through products, variants, suppliers, inventory, outlets, and 90 days of sales.
- Idempotent — keyed by `external_id` + `external_source = 'lightspeed'`.
- Progress UI on the Integrations page.

### C3 — Incremental sync + webhooks
- 15-minute scheduled sync for entities Lightspeed doesn't webhook.
- Webhook receiver for product/inventory updates (where X-Series exposes them).
- Per-org rate-limit budget.

### C4 — Source-of-truth & conflict rules
- Per-entity ownership (Retail catalog → Lightspeed; PO + receiving → Kolob; Suppliers → either with newest-wins).
- Field-level overrides on Products (e.g. retail price stays Lightspeed, but reorder point lives in Kolob).
- Conflict resolution UI when two sources disagree.

### C5 — Sync health observability
- Per-org dashboard: last successful sync, error codes, rows touched, drift between Lightspeed and Kolob.
- Slack/email alert when sync fails 3 times in a row.
- Manual "Re-sync" + "Force full re-sync" buttons.

### C6 — (Phase 2 inside this phase) Outbound write-back
- Push completed PO receives back to Lightspeed as inventory adjustments.
- Push cycle-count variances back as adjustments.
- Behind a feature flag per-org. Off by default.
- Strict diffing — never send a redundant write.

**Acceptance criteria.**
- Connect a Lightspeed sandbox account in <60s.
- Catalog, inventory, suppliers, outlets, and 90 days of sales appear in Kolob within 5 minutes of connect.
- Receiving a PO in Kolob updates Lightspeed on-hand within 60s (when write-back is on).
- Sync never duplicates rows after re-running.

**Risks.**
- Lightspeed API rate limits + 5xx are unpredictable. Build retries, jitter, and a circuit breaker into the sync engine.
- X-Series schema drift between accounts — normalize defensively.
- Token refresh races during sync — single-flight per-org token refresh.

---

## Phase D — Workshop production readiness

**Goal.** Make the workshop module the strongest part of the product. This is our differentiator vs Lightspeed. Real shops should choose Kolob *because* of this module.

**Status.** Stub complete. Real flows not started. Depends on B.

### D1 — Real ticket lifecycle
- Create / edit / status-transition tickets persisted in Postgres.
- Drag-and-drop already in stub — wire to real mutations.
- Mechanic assignment + reassignment. "Unassigned" is a first-class status.

### D2 — Customer drop-off intake
- Public `/dropoff` page (or kiosk mode) — customer fills out: contact info, bike (year/make/model/serial), issue description, photo upload, comment.
- Generates a ticket with `serviceStatus: scheduled`, sends a confirmation SMS.
- Optional digital signature (intake terms).

### D3 — Real `/track` lookup
- Lookup by ticket number OR phone number (last 4 digits + name) — never expose other tickets.
- Status updates from the workshop board push to a websocket / poll endpoint feeding `/track`.
- "I'm on my way" button creates a fast-pass note for the front desk.

### D4 — Notifications
- Twilio for SMS, SendGrid for email.
- Configurable per-shop opt-in: "Notify on status change to ready", "Notify when work begins".
- Templated, branded with shop logo.

### D5 — Service history per bike
- Bikes are first-class entities, keyed by serial number.
- Customer profile shows a timeline of every service touchpoint.
- Mechanic notes carry across visits.

### D6 — Quote / estimate workflow
- Mechanic flags ticket as "needs approval" when discovering scope creep.
- Customer gets a magic-link to approve/decline an itemized estimate.
- Approved → resumes work. Declined → ticket goes to "Awaiting customer decision."

### D7 — Time tracking (light)
- Mechanic clock-in / clock-out on a ticket.
- Used for labor margin reporting, not strict timekeeping.

**Acceptance criteria.**
- Customer drops off bike → gets SMS with `/track` link → can see status in real time → gets SMS when ready → picks up. End-to-end with no front-desk intervention.
- Mechanic can move a ticket through the lifecycle from their phone.
- Service history pulls up by bike serial in <500ms.

**Risks.**
- SMS costs add up — make notification toggle granular.
- Photo storage costs — Supabase Storage with 90-day lifecycle is plenty.
- Customers entering bad serial numbers — fall back to phone+name match.

---

## Phase E — Renta integration

**Goal.** Bridge Kolob and Renta so a shop running both has one identity, one source of truth per entity, and synced events.

**Status.** Not started. Depends on B and on `@renta-labs/renta-kolob-contracts` (Phase F).

### E1 — Identity bridge
- Map a Renta tenant to a Kolob organization (1:1).
- Shared SSO via the same Supabase Auth project (or federate if Renta uses a different one).
- Single staff invite flow that lands a person in both apps.

### E2 — Catalog bridge
- A Kolob product can link to a Renta `fleet_item` via `external_item_id` or matching SKU.
- UI in both apps shows the linkage and lets you unlink.

### E3 — Source-of-truth per item class
- **Retail SKUs**: Kolob (and Lightspeed upstream).
- **Rental fleet items**: Renta.
- **Hybrid items** (a bike that's sometimes rented, sometimes sold): defined once per shop, can flip designation, but only one app owns the on-hand at a time. Conflict UI when both edit.

### E4 — Event bridge
- Outbox pattern: every Kolob mutation that's relevant to Renta (e.g. PO receive of a fleet bike) emits an event.
- Renta's event handler consumes it; idempotency key on every event.
- Same the other way: Renta booking changes can decrement Kolob's "available for sale" count if the bike is hybrid-designated.

**Acceptance criteria.**
- A shop using both can run `kolob.app` and `renta.app` with the same login, no friction.
- Receiving a fleet bike in Kolob makes it bookable in Renta within 5 minutes.
- A Renta booking on a hybrid bike removes it from Kolob's sellable count for the booking window.

**Risks.**
- Two-app data ownership is famously messy. Spend the time on clear ownership rules in the contracts package before any code.

---

## Phase F — Shared packages (`@renta-labs/*`)

**Goal.** Stop duplicating utilities between Kolob and Renta. Establish the shared workspace.

**Status.** Not started. Architecturally optional but increasingly painful as both apps grow.

### F1 — Workspace setup
- Add `packages/` to the Renta repo with pnpm workspaces.
- Decide registry: npm scope `@renta-labs` (preferred) or GitHub Packages.
- CI runs lint/typecheck/tests for workspace packages on every PR.

### F2 — `@renta-labs/shared-utils`
- Extract: `dates.ts`, `tenant-timezone.ts`, `currency.ts`, `phone-e164.ts`, `slugify.ts`, `iana-timezone.ts`.
- Pure TS, zero framework deps.
- First package to publish — proves the pipeline.

### F3 — `@renta-labs/api-primitives`
- Extract: `errors.ts`, `pagination.ts`, `request-id.ts`.
- JSON error envelope, standard pagination shape.
- Both apps adopt it for consistent error UX.

### F4 — `@renta-labs/renta-kolob-contracts`
- New package. Zod schemas + TypeScript types for every cross-app event and shared identifier.
- Versioned with semver — breaking changes require a major.

### F5 — `@renta-labs/shared-crypto`
- Extract `field-encryption.ts`.

### F6 — Adopt in Kolob
- Replace inlined utilities with package imports incrementally.
- Bundle-size budget: shared-utils + api-primitives < 30 kB gzipped combined.

**Acceptance criteria.**
- Both apps depend on at least `@renta-labs/shared-utils` and pass CI.
- A bug fix in `shared-utils` ships to both apps via a single PR + version bump.

**Risks.**
- Premature abstraction — only extract when the duplication actually hurts. Don't package speculative utilities.

---

## Phase G — POS proper

**Goal.** Replace the Lightspeed POS for shops that want a more focused experience. This is the biggest bet — most expensive, longest, but highest-leverage. Until we ship POS, we're a "Lightspeed companion." After POS, we're a Lightspeed alternative.

**Status.** Not started. Depends on C and B.

### G1 — Cart + checkout
- Touch-grid product picker (Service items ring up alongside retail).
- Quantity stepper, discounts (line + cart), tax application, multi-tender (cash + card + gift card).
- Refund / void with reason codes.
- Receipt: print, email, SMS link.

### G2 — Customer attach
- Attach a customer to a sale; link sale to their service history if applicable.
- Loyalty placeholder (credits / store dollars).

### G3 — Payments
- Stripe Terminal for in-person card-present.
- Stripe Online for the customer-facing payment links (used by `/track` "Pay before pickup").
- Apple Pay / Google Pay for tap-to-pay if Stripe Terminal supports it.
- Manual cash entry for cash drawer reconciliation.

### G4 — Tax engine
- Per-outlet tax rates with effective dates.
- Per-product tax overrides (e.g. service labor untaxed in some states).
- Avalara integration is a v2 — start with manual rates.

### G5 — Gift cards + store credit
- Issue, redeem, balance lookup.
- Store credit issued from refunds.

### G6 — Quotes / layby
- Save a cart as a quote; send a magic-link to the customer.
- Layby (deposit + scheduled payments) is a v2.

### G7 — Lightspeed register reconciliation
- For shops still running Lightspeed POS in parallel, daily reconciliation report.
- Eventually: switch the customer entirely to Kolob POS.

**Acceptance criteria.**
- A new bike shop can run a full sales day on Kolob POS without falling back to Lightspeed POS.
- End-of-day cash drawer reconciles within $0.01.
- Refunds correctly update Kolob inventory + Lightspeed inventory (write-back from Phase C).

**Risks.**
- Payments are regulated. Stripe Terminal solves PCI scope but the legal + ops overhead is real.
- We must not lose a sale. Build offline fallback for connection drops.
- Tax accuracy. Wrong tax = customer chargeback + IRS pain.

---

## Phase H — Reports + analytics

**Goal.** Replace the static report tiles with real, exportable analytics.

**Status.** Stub complete. Real implementation not started. Depends on B and C (sales data).

- Recharts or Tremor for visualization.
- Date range picker, comparison (vs prior period, vs prior year), per-outlet/per-mechanic/per-vendor breakdowns.
- CSV + PDF export.
- Scheduled email reports (daily, weekly, monthly).
- Saved views per user.
- Six core reports first, in this order:
  1. Open POs by vendor.
  2. Margin by category.
  3. Sell-through (7 / 30 / 90 d).
  4. Dead stock — 90+ days no movement.
  5. Vendor reliability (on-time fill rate, partial rate, lead-time variance).
  6. Receiving variance (over/short by carrier and vendor).

**Acceptance criteria.**
- A shop owner can answer "what's my margin on drivetrain this quarter" in <30 seconds.

---

## Phase I — Cycle counts production

**Goal.** Make the stock-count flow real, with variance handling and audit trails.

**Status.** Stub complete. Real implementation not started. Depends on B and C-write-back.

- Schedule recurring counts by category, outlet, or bin.
- Mobile-friendly count UI (one-handed, scanner-friendly).
- Variance generates a draft adjustment that requires approval.
- Approved adjustments push to Lightspeed (Phase 2 write-back).
- Per-outlet count cadence enforcement (e.g. every drivetrain SKU counted at least once per quarter).

---

## Phase J — Permissions + multi-user polish

**Goal.** Lock down what each role can do. Add the operational fingerprints (PINs, time clock).

**Status.** Roles defined in B2 but not enforced UI-side. Depends on B.

- Per-role permission matrix surfaced in Settings.
- Per-staff PIN for quick switch on a shared register.
- Time clock (clock-in / clock-out) tied to mechanic time tracking from D7.
- Audit log UI with filter by user / entity / time range.
- SSO for shops on Google Workspace / Microsoft 365.

---

## Phase K — Shuttle (optional)

**Goal.** Ship the destination-shop niche feature when (and only when) we have a paying shop that needs it.

**Status.** Not started. Holding pattern — will build under a feature flag once a customer asks. Stub design exists in the plan but not built.

- Run scheduling (trail, time, driver, seats).
- Seat sales as a POS line item.
- Per-run capacity + waitlist.
- Driver app / printable manifest.

---

## Phase L — Production polish

**Goal.** Continuous, never "done." Run alongside every phase.

- Custom 404 + error boundaries (per route).
- Performance budget: < 2s LCP on the dashboard, < 1s on `/track`.
- Sentry alerts on error spikes.
- Backups: Supabase nightly + weekly to S3 cold storage.
- DR plan: documented restore from a backup, tested quarterly.
- Trademark clearance ("Kolob") before any paid ads or trademark filing.
- Marketing site (`kolob.app/marketing` or a separate Webflow site).
- In-app help: contextual tooltips + a `?` overlay that maps key shortcuts.

---

## Suggested sequencing & rough effort

| Order | Phase | Why now | Rough effort |
|---|---|---|---|
| 1 | **B** Backend | Unblocks everything | 4-6 weeks |
| 2 | **C** Lightspeed | Demo-meaningful + product-truthful | 4-6 weeks |
| 3 | **D** Workshop | Differentiator | 3-4 weeks |
| 4 | **F** Packages | Only if duplication actually hurts; otherwise defer | 1-2 weeks |
| 5 | **E** Renta link | Once both apps have real data | 2-3 weeks |
| 6 | **G** POS | Biggest bet — needs a clear paying-customer signal first | 8-12 weeks |
| 7 | **H** Reports | Ride on top of B+C+G data | 2-3 weeks |
| 8 | **I** Cycle counts | Pairs naturally with C-write-back | 1-2 weeks |
| 9 | **J** Permissions | Hardening pass | 2-3 weeks |
| – | **K** Shuttle | Only when a customer asks | 1-2 weeks when triggered |
| ∞ | **L** Polish | Continuous | always |

That's roughly 30-45 person-weeks of work end-to-end depending on overlap. With one full-time developer, ~9-12 months. With one full-time + a part-time contributor, ~6-8 months.

## Open questions

These need an answer before we lock the roadmap.

1. **Trademark.** Has anyone done a knockout search on "Kolob" yet? Required before paid marketing — not before product work, but the answer affects domain + billing entity choices.
2. **Pricing model.** Per-outlet flat fee, per-transaction, or per-mechanic-seat? Affects what the POS phase needs to track for billing.
3. **Geographic launch.** US-only at first? International tax / payment needs change G4 + G3 substantially.
4. **Lightspeed partnership posture.** Are we positioning as a Lightspeed Marketplace app (must follow their rules + revenue share) or as an independent integration (more freedom, less distribution)?
5. **Renta dependency direction.** If Renta is the parent and Kolob is the child product, does Renta own the org/billing entity and Kolob attaches? Or do they sit as siblings with a bridge?
6. **Hosted vs single-tenant.** Most bike shops would happily run hosted. But some Lightspeed-suspicious shops might want a single-tenant Kolob in their own cloud. Phase L decision.

## Out of scope (explicitly)

We will NOT build, in any phase covered here:

- A general ledger replacement. We export to QBO / Xero, never become the system of record for accounting.
- Manufacturer EDI integration. Phase ∞ at earliest.
- Wave picking / advanced WMS. Bike shops don't need it.
- E-commerce storefront. Lightspeed eCom or a Shopify integration handles this; Kolob doesn't compete.
- A Kolob mobile native app. PWA is enough until proven otherwise.

---

## Changelog

- **2026-05-07** — initial roadmap. Phase A complete. B-L scoped.
