# Candles & Wicks

Marketing website for **Candles & Wicks** — trading education, market research, and systematic thinking.

## Stack

- **Framework:** React 19 + TypeScript (strict)
- **Bundler:** Vite 8 + static route pre-rendering (`scripts/prerender.mjs`)
- **Styling:** Tailwind CSS v4 + CSS custom properties (`src/styles/tokens.css`)
- **Motion:** GSAP + ScrollTrigger (lazy-loaded), Lenis (desktop-only)
- **Fonts:** Self-hosted Latin WOFF2 (`Newsreader`, `Inter Tight`, `JetBrains Mono`) in `public/fonts/`

## Commands

```bash
npm run dev      # Local development server
npm run lint     # Run oxlint
npm run build    # Type-check, build client bundle, SSR prerender static routes
npm run preview  # Preview production build
```

## How to Customize

### 1. Edit Site Copy
All visible copy, section headings, channel previews, FAQ items, social URLs, and route metadata live in [`src/content/copy.ts`](src/content/copy.ts).

### 2. Swap the Founder Video
Replace `public/video.mp4` or update `foundersCopy.video` inside [`src/content/copy.ts`](src/content/copy.ts), and confirm `sharedExperienceLine` before launch.

## Early access page (Supabase + Resend)

The `/waitlist` and `/waitlist/thank-you` routes are integrated with **Supabase** (PostgreSQL + RLS + Edge Function) and **Resend** for welcome emails while keeping production safely closed until enabled.

### Backend Infrastructure (`supabase/`)

- **Project:** `candles-and-wicks` (`https://cvarxdohbblxsgumzvlt.supabase.co`, region `ap-south-1`, org `Candles&Wicks`)
- **Database Migration:** [`supabase/migrations/20261222000001_create_waitlist_registrations.sql`](supabase/migrations/20261222000001_create_waitlist_registrations.sql) & [`20261222000002_enable_rls_on_private_rate_limits.sql`](supabase/migrations/20261222000002_enable_rls_on_private_rate_limits.sql)
  - `public.waitlist_registrations`: UUID PK, `name`, unique normalized lowercase `email`, `signup_timestamp`, `signup_source` + UTM/landing path, optional `marketing_consent` (defaults to `false`), `registration_status`, `welcome_email_sent_at`, and optional Step 2 fields (`country`, `experience`, `markets`, `goal`, `involvement`, `whatsapp`, `whatsapp_ok`).
  - **RLS:** `anon`/`authenticated` have insert-only privileges (`marketing_consent` optional) and **cannot** `SELECT`, `UPDATE`, or `DELETE` any rows.
  - **Rate Limiting & Retry Safety:** Private unexposed `private.rate_limits` table (`check_waitlist_rate_limit`, SHA-256 hashed IP keys, never storing raw IP addresses) and atomic `claim_waitlist_welcome` RPC preventing duplicate welcome emails during retries.
- **Edge Function:** [`supabase/functions/waitlist/index.ts`](supabase/functions/waitlist/index.ts) & [`supabase/functions/waitlist/handler.ts`](supabase/functions/waitlist/handler.ts)
  - `GET ?action=status`: returns `{ state: "live" | "closed" }` (`Cache-Control: no-store`).
  - `POST` (`action: "register"`): validates Step 1 inputs (`marketing_consent` optional, default `false`), rejects bots silently, checks distributed rate limit, upserts duplicate emails cleanly without revealing prior registration state, sends welcome email once via **Resend**, and returns a 30-minute HMAC Step 2 token.
  - `POST` (`action: "profile"`): verifies token signature/expiry and updates optional Step 2 fields.
  - `GET`/`POST ?action=unsubscribe&token=...`: signed marketing opt-out using opaque registration IDs (`GET` redirects `302` to `/waitlist/unsubscribe` so link scanners stay read-only; `POST` and RFC 8058 one-click set `marketing_consent = false` only, keeping the registration on the waitlist).
  - `GET`/`POST ?action=cancel-waitlist&token=...`: separate explicit waitlist cancellation flow (`GET` redirects `302` to `/waitlist/cancel` → `POST` sets `marketing_consent = false` and `registration_status = 'unsubscribed'`).

## Private Admin Console (`/admin`)

The `/admin` route renders an isolated, code-split operations console backed by Supabase Auth and the dedicated [`supabase/functions/admin/index.ts`](supabase/functions/admin/index.ts) Edge Function:

- **Authentication:** Email/password via Supabase Auth (public registration disabled; optional password reset via `resetPasswordForEmail`).
- **Server-side Authorization:** Every endpoint validates the Supabase Auth JWT (`getUser`), confirms verified email status, and enforces case-insensitive membership in the `ADMIN_ALLOWED_EMAILS` Edge Function secret. Existing strict RLS policies on `public.waitlist_registrations` remain unchanged.
- **Capabilities:** Read-only Overview KPIs & trend charts (`7d` / `30d` / `90d` / `all`), paginated server-side Registrations search & multi-filter table, full-schema detail drawer, Analytics & demographic distributions, formula-safe filtered CSV export, and Session Settings.

### Admin Setup Steps (Supabase Dashboard)

1. Under **Authentication → Providers → Email**, keep **Confirm email** enabled and disable open public signups (**Authentication → Sign In / Providers → Allow new users to sign up**).
2. Create the two authorized accounts under **Authentication → Users → Add user** (Shwet and Madhav) with **Auto Confirm User** checked.
3. Under **Authentication → URL Configuration → Redirect URLs**, add `https://candlesandwicks.si/admin` for password recovery redirects.
4. Under **Edge Functions → Secrets**, add `ADMIN_ALLOWED_EMAILS` with the comma-separated lowercase administrator emails (never commit credentials or emails to GitHub).

### States & Go-Live Switch

- **`closed`** (production default): renders the `"OPENING SHORTLY"` panel with social links and **zero form inputs** in the DOM. Direct visits to `/waitlist/thank-you` redirect to `/waitlist`.
- **`preview`** (local `npm run dev` / `localhost` default when `VITE_EARLY_ACCESS_STATE` is unset): renders the full interactive form with the `"PREVIEW MODE. Nothing you enter is saved or sent."` banner and mocks submissions locally (900ms delay, zero network calls or storage).
- **`live`** (production server-controlled): `/waitlist` checks `GET ${VITE_SUPABASE_URL}/functions/v1/waitlist?action=status` (3s timeout, defaulting to `closed`). Returns `"live"` only when Edge Function secrets `EARLY_ACCESS_LIVE=true` and `LEGAL_REVIEWED=true` are set in Supabase.

> **Legal review notice:** `/privacy`, `/terms`, and `/risk-disclaimer` currently display plain-language **drafts** (flagged `"DRAFT. Pending legal review."` until `VITE_LEGAL_REVIEWED=true`). They are **not legal advice** and must be reviewed by a qualified professional before setting `LEGAL_REVIEWED=true` / `VITE_LEGAL_REVIEWED=true`.

## Go-live checklist

1. **Verify domain in Resend** (`candlesandwicks.si` — add SPF/DKIM DNS records in your DNS provider and wait for verification).
2. **Set Supabase Edge Function Secrets** (in Supabase Dashboard → Edge Functions → Secrets, never in frontend/GitHub):
   - `RESEND_API_KEY`
   - `RESEND_FROM_EMAIL` (e.g. `Candles & Wicks <hello@candlesandwicks.si>`)
   - `RESEND_REPLY_TO`
   - `WAITLIST_TOKEN_SECRET` (32+ random characters)
   - `LEGAL_REVIEWED=false` (set `true` after legal review)
   - `EARLY_ACCESS_LIVE=false` (set `true` when ready to open; flip to `false` anytime as an instant kill switch)
3. **Set Frontend Env Vars on Vercel:**
   - `VITE_SUPABASE_URL=https://cvarxdohbblxsgumzvlt.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY=<default publishable key>`
   - `VITE_LEGAL_REVIEWED=true` (after legal review, redeploy so static legal pages drop the draft banner)
4. **Test end-to-end:** submit a test signup on `/waitlist`, verify the row appears in `public.waitlist_registrations`, confirm the welcome email arrives in Gmail/Outlook with `welcome_email_sent_at` populated, test duplicate retry (zero second email), and verify the unsubscribe link works.

### 4. Change the Color Palette
Update the CSS variables in [`src/styles/tokens.css`](src/styles/tokens.css) (`--bg`, `--surface`, `--emerald`, `--emerald-bright`, `--silver-1..3`, etc.). Tailwind v4 `@theme` in [`src/index.css`](src/index.css) maps directly to those variables.

### 5. Set the Analytics ID
Set `VITE_ANALYTICS_ID` in your environment (e.g., `.env.local` or Vercel Environment Variables):
- For GA4: `VITE_ANALYTICS_ID=G-XXXXXXXXXX`
- For Plausible: `VITE_ANALYTICS_ID=candlesandwicks.si`

Analytics remains completely inactive when `VITE_ANALYTICS_ID` is unset.
