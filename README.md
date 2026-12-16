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

## Early access page

The `/waitlist` and `/waitlist/thank-you` routes are implemented as a frontend-only two-step flow with an isolated submission adapter ready for the backend.

### States & Go-Live Switch

- **`closed`** (production default): renders the `"OPENING SHORTLY"` panel with social links and **zero form inputs** in the DOM. Direct visits to `/waitlist/thank-you` redirect to `/waitlist`.
- **`preview`** (local `npm run dev` / `localhost` default when `VITE_EARLY_ACCESS_STATE` is unset): renders the full interactive form with the `"PREVIEW MODE. Nothing you enter is saved or sent."` banner and mocks submissions locally (900ms delay, zero network calls or storage). Non-local hostnames always force `preview` -> `closed`.
- **`live`** (production server-controlled): `/waitlist` checks `GET /api/early-access/status` (with a 3s timeout, defaulting cleanly to `closed` on timeout or error). Status returns `"live"` **only** when ALL server environment variables are configured on Vercel:
  - `EARLY_ACCESS_LIVE=true`
  - `LEGAL_REVIEWED=true`
  - `BREVO_API_KEY`
  - `BREVO_LIST_ID`
  - `SENDER_EMAIL`
  - `REPLY_TO_EMAIL`
  - `FORM_TOKEN_SECRET` (at least 32 random characters)

> **Instant kill switch:** Set `EARLY_ACCESS_LIVE=false` in Vercel Environment Variables. Changing any of the server variables takes effect immediately on `/api/early-access/status` and `/api/early-access*` without a rebuild.

> **Legal review notice:** The current `/privacy`, `/terms`, and `/risk-disclaimer` pages contain plain-language **drafts** (flagged with a `"DRAFT. Pending legal review."` banner until `VITE_LEGAL_REVIEWED=true`). These drafts are **not legal advice** and must be reviewed by a qualified professional before setting `LEGAL_REVIEWED=true` or `VITE_LEGAL_REVIEWED=true`.

> **Brevo Free-Plan Limit:** Brevo's free tier enforces a **300 emails per day** limit (across transactional welcome emails and campaigns). Monitor your daily send quota cleanly if expecting a burst of signups, and upgrade if needed before promoting broadly.

### Submission Contract (`src/lib/earlyAccess.ts` & `api/early-access/*`)

- **Step 0 (`GET /api/early-access/status`)**: returns `{ state: "live" | "closed" }` with `Cache-Control: no-store`.
- **Step 1 (`POST /api/early-access`)**:
  - Request JSON: `{ name, email, consent: true, consentTextVersion: "v1-2026-12", ref, utm_source, utm_medium, utm_campaign, landingPath, company, elapsedMs }` (plus optional `turnstileToken` if Turnstile is configured).
  - Returns `404` when closed; silently returns `{ ok: true }` without saving when honeypot `company` is non-empty or `elapsedMs < 2000`.
  - Response JSON: `{ ok: true, token }` (30-minute HMAC-SHA256 token).
- **Step 2 (`POST /api/early-access/profile`)**:
  - Request JSON: `{ token, country, experience, markets, goal, involvement, whatsapp, whatsappOk }`.
  - `whatsapp` is stored only when valid (`+<countryCode> <digits>`) and `whatsappOk === true`.
  - Response JSON: `{ ok: true }`.
- **Unsubscribe (`GET` / `POST /api/early-access/unsubscribe?token=...`)**:
  - Verifies signed token and sets `emailBlacklisted: true` on the Brevo contact.

### Scripts

```bash
npm test                                    # Run unit & API handler tests (Vitest)
npm run email:preview                       # Render welcome email HTML/text preview into tmp/
npm run setup:brevo                         # Idempotently create Brevo list & 16 attributes
npm run preflight -- https://candlesandwicks.si
npm run smoke-test -- https://candlesandwicks.si you@example.com
npm run resend-welcomes -- --dry-run        # Preview contacts missing WELCOME_SENT_AT
```

## Go-live checklist

Follow these steps in order before enabling public signups:

1. **Create the Brevo account and API key.**
2. **Set `BREVO_API_KEY` locally** (in `.env.local` or shell) and run `npm run setup:brevo` to create the `"Early access"` list and required contact attributes; copy the printed `BREVO_LIST_ID`.
3. **Add the sender in Brevo and authenticate the domain** (`SPF`, `DKIM`, `DMARC`) at your DNS provider; wait for verification.
4. **Set all environment variables on the host** (Vercel Project Settings → Environment Variables, never committed in the repo — see `.env.example`).
5. **Have the legal pages reviewed** by a qualified person, then set both `LEGAL_REVIEWED=true` and `VITE_LEGAL_REVIEWED=true` (and redeploy once so static `/privacy`, `/terms`, and `/risk-disclaimer` remove the draft banner).
6. **Run preflight against the deployed URL** (`npm run preflight -- https://candlesandwicks.si`) until every check reports `PASS`.
7. **Set `EARLY_ACCESS_LIVE=true`** in Vercel Environment Variables.
8. **Run the smoke test** (`npm run smoke-test -- https://candlesandwicks.si you@example.com`) with a personal email; confirm the contact and attributes appear in Brevo, verify the welcome email arrives in **Gmail and Outlook** (checking Primary vs Promotions/spam), and confirm the **unsubscribe** link works.
9. **Test on a real phone** through the Instagram and X bio links, including a hard refresh on `/waitlist`.

### 4. Change the Color Palette
Update the CSS variables in [`src/styles/tokens.css`](src/styles/tokens.css) (`--bg`, `--surface`, `--emerald`, `--emerald-bright`, `--silver-1..3`, etc.). Tailwind v4 `@theme` in [`src/index.css`](src/index.css) maps directly to those variables.

### 5. Set the Analytics ID
Set `VITE_ANALYTICS_ID` in your environment (e.g., `.env.local` or Vercel Environment Variables):
- For GA4: `VITE_ANALYTICS_ID=G-XXXXXXXXXX`
- For Plausible: `VITE_ANALYTICS_ID=candlesandwicks.si`

Analytics remains completely inactive when `VITE_ANALYTICS_ID` is unset.
