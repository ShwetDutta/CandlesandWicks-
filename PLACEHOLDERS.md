# Candles & Wicks — Placeholders & Confirmation Guide

All copy, placeholders, and links live centrally in [`src/content/copy.ts`](src/content/copy.ts) and [`src/styles/tokens.css`](src/styles/tokens.css).

## Remaining Placeholders

| Item | Current Value / State | Where to Update |
| :--- | :--- | :--- |
| **Founder Introduction Video** | Configured to `/video.mp4` (`public/video.mp4`) with custom thumbnail `/video-poster-{800,1600}.{avif,webp}` inside `#founders` | `src/content/copy.ts` (`foundersCopy.video`) |
| **Shared Experience Line** | `"7+ years in forex. 5 years studying fundamentals and macro."` (confirm before launch) | `src/content/copy.ts` (`foundersCopy.sharedExperienceLine`) |
| **LinkedIn URL** | `https://www.linkedin.com/company/candles-and-wicks/` (`isPlaceholder: true` on landing page; omitted from welcome email until confirmed) | `src/content/copy.ts` (`footerCopy.socials`) and `index.html` |
| **Founder-Access & Admission Terms** | Landing page (`communityCopy`, `earlyAccessCopy`), welcome email, and draft Terms state community discussion with members (not founder access) and clarify admission may be separate; confirm FAQ wording before launch | `src/content/copy.ts` (`faqCopy`, `legalCopy`) and `supabase/functions/waitlist/welcomeEmail.ts` |
| **Legal Page Copy** | Drafts on `/privacy`, `/terms`, `/risk-disclaimer` (flagged until `LEGAL_REVIEWED=true` & `VITE_LEGAL_REVIEWED=true`) | `src/content/copy.ts` / `src/pages/LegalPage.tsx` |
| **Early Access Backend** | Supabase project `candles-and-wicks` (`public.waitlist_registrations` + `waitlist` Edge Function + Resend) | `supabase/` and `src/lib/earlyAccess.ts` |
| **Analytics ID** | Disabled until `VITE_ANALYTICS_ID` is set | `.env.local` / Vercel Environment Variables |
| **Brand Hex Tokens** | `--bg: #0A0D11`, `--emerald: #10B981`, `--emerald-bright: #2CF5A8`, `--emerald-deep: #0B3B2E`, `--silver-1: #E4E8EC`, `--silver-2: #C9CED6`, `--silver-3: #7C8691` | `src/styles/tokens.css` |
