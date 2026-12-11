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

### 3. Add the Early Access Form
The `/waitlist` page (`src/pages/WaitlistPage.tsx`) renders a reserved `<EarlyAccessForm />` slot imported from [`src/components/ui/EarlyAccessForm.tsx`](src/components/ui/EarlyAccessForm.tsx). Replace the `EarlyAccessForm` implementation there when your form provider is ready.

## Early access form (to build later)

Planned fields for `<EarlyAccessForm />`:

- **Step 1:**
  - Name
  - Email
- **Step 2 (optional):**
  - Country
  - Trading experience (`none` / `under 1 year` / `1-3 years` / `3+ years`)
  - Markets traded
  - What they want (`learn` / `use the software` / `both`)
  - WhatsApp (optional)
  - `"How would you like to be involved?"` with options: `"Learn"`, `"Learn and share what I know"`, `"Help shape it"`

> **Compliance requirement:** A published privacy policy (`/privacy`) and an explicit consent line must be in place before the form collects any personal data.

### 4. Change the Color Palette
Update the CSS variables in [`src/styles/tokens.css`](src/styles/tokens.css) (`--bg`, `--surface`, `--emerald`, `--emerald-bright`, `--silver-1..3`, etc.). Tailwind v4 `@theme` in [`src/index.css`](src/index.css) maps directly to those variables.

### 5. Set the Analytics ID
Set `VITE_ANALYTICS_ID` in your environment (e.g., `.env.local` or Vercel Environment Variables):
- For GA4: `VITE_ANALYTICS_ID=G-XXXXXXXXXX`
- For Plausible: `VITE_ANALYTICS_ID=candlesandwicks.si`

Analytics remains completely inactive when `VITE_ANALYTICS_ID` is unset.
