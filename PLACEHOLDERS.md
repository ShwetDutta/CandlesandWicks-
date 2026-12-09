# Candles & Wicks — Placeholders & Confirmation Guide

All copy, placeholders, and links live centrally in [`src/content/copy.ts`](src/content/copy.ts) and [`src/styles/tokens.css`](src/styles/tokens.css).

## Remaining Placeholders

| Item | Current Value / State | Where to Update |
| :--- | :--- | :--- |
| **Founder Photos** | 4:5 silhouette placeholders (`public/founders/madhav-*.{avif,webp}`, `mahith-*.{avif,webp}`) | Replace files in `public/founders/` |
| **Founder Roles** | `[Role: to be supplied]` | `src/content/copy.ts` (`foundersCopy.founders`) |
| **Founder Bios** | `[Bio: to be supplied by founders]` | `src/content/copy.ts` (`foundersCopy.founders`) |
| **Shared Experience Line** | `"7+ years in forex. 5 years studying fundamentals and macro."` (confirm before launch) | `src/content/copy.ts` (`foundersCopy.sharedExperienceLine`) |
| **LinkedIn URL** | `https://www.linkedin.com/company/candles-and-wicks/` (carried over from prior config; confirm before launch) | `src/content/copy.ts` (`footerCopy.socials`) and `index.html` |
| **Legal Page Copy** | `"Final text to be supplied."` on `/privacy`, `/terms`, `/risk-disclaimer` | `src/content/copy.ts` / `src/pages/LegalPage.tsx` |
| **Waitlist Form** | Reserved `<WaitlistForm />` slot on `/waitlist` (renders nothing, collects no data) | `src/components/ui/WaitlistSlot.tsx` |
| **Analytics ID** | Disabled until `VITE_ANALYTICS_ID` is set | `.env.local` / Vercel Environment Variables |
| **Brand Hex Tokens** | `--bg: #0A0D11`, `--emerald: #10B981`, `--emerald-bright: #2CF5A8`, `--emerald-deep: #0B3B2E`, `--silver-1: #E4E8EC`, `--silver-2: #C9CED6`, `--silver-3: #7C8691` | `src/styles/tokens.css` |
