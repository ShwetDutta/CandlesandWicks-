# Candles & Wicks — Placeholders & Confirmation Guide

All copy, placeholders, and links live centrally in [`src/content/copy.ts`](src/content/copy.ts) and [`src/styles/tokens.css`](src/styles/tokens.css).

## Remaining Placeholders

| Item | Current Value / State | Where to Update |
| :--- | :--- | :--- |
| **Founder Introduction Video** | Configured to `/video.mp4` (`public/video.mp4`) with custom thumbnail `/video-poster-{800,1600}.{avif,webp}` inside `#founders` | `src/content/copy.ts` (`foundersCopy.video`) |
| **Shared Experience Line** | Confirmed: `"7+ years in forex. 5 years studying fundamentals and macro."` | `src/content/copy.ts` (`foundersCopy.sharedExperienceLine`) |
| **LinkedIn URL** | Confirmed: `https://www.linkedin.com/company/candles-and-wicks/` (active in footer, thank-you page, welcome email, and `index.html` JSON-LD `sameAs`) | `src/content/copy.ts` (`footerCopy.socials`), `supabase/functions/waitlist/welcomeEmail.ts`, and `index.html` |
| **Community Admission Wording** | Aligned across `/waitlist`, FAQ, Terms of Use, Privacy Policy, and welcome email (`Joining the waitlist means you're registering to become part of the Candles & Wicks community`; no immediate access while closed) | `src/content/copy.ts` and `supabase/functions/waitlist/welcomeEmail.ts` |
| **Legal Page Copy** | Qualified legal review completed for `/privacy`, `/terms`, `/risk-disclaimer`; draft banners clear automatically when `VITE_LEGAL_REVIEWED=true` | `src/content/copy.ts` / `src/pages/LegalPage.tsx` |
| **Early Access Backend** | Supabase project `candles-and-wicks` (`public.waitlist_registrations` + `waitlist` Edge Function + Resend) | `supabase/` and `src/lib/earlyAccess.ts` |
| **Analytics ID** | Disabled until `VITE_ANALYTICS_ID` is set | `.env.local` / Vercel Environment Variables |
| **Brand Hex Tokens** | `--bg: #0A0D11`, `--emerald: #10B981`, `--emerald-bright: #2CF5A8`, `--emerald-deep: #0B3B2E`, `--silver-1: #E4E8EC`, `--silver-2: #C9CED6`, `--silver-3: #7C8691` | `src/styles/tokens.css` |
