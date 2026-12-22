import fs from 'node:fs';
import path from 'node:path';
import { renderWelcomeEmail } from '../supabase/functions/waitlist/welcomeEmail.ts';

const outDir = path.join(process.cwd(), 'tmp');
fs.mkdirSync(outDir, { recursive: true });

const preview = renderWelcomeEmail({
  firstName: 'Aarav',
  siteUrl: 'https://candlesandwicks.si',
  unsubscribeUrl:
    'https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=unsubscribe&token=preview',
  cancelWaitlistUrl:
    'https://cvarxdohbblxsgumzvlt.supabase.co/functions/v1/waitlist?action=cancel-waitlist&token=preview',
});

const htmlPath = path.join(outDir, 'welcome-email-preview.html');
const txtPath = path.join(outDir, 'welcome-email-preview.txt');

fs.writeFileSync(htmlPath, preview.html, 'utf8');
fs.writeFileSync(txtPath, preview.text, 'utf8');

console.log(`Subject: ${preview.subject}`);
console.log(`HTML preview written to: ${path.relative(process.cwd(), htmlPath)}`);
console.log(`Text preview written to: ${path.relative(process.cwd(), txtPath)}`);
