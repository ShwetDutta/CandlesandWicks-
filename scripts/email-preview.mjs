import fs from 'node:fs';
import path from 'node:path';
import { renderWelcomeEmail } from '../api/_lib/welcomeEmail.ts';

const outDir = path.join(process.cwd(), 'tmp');
fs.mkdirSync(outDir, { recursive: true });

const preview = renderWelcomeEmail({
  firstName: 'Aarav',
  baseUrl: 'https://candlesandwicks.si',
  unsubscribeUrl:
    'https://candlesandwicks.si/api/early-access/unsubscribe?token=preview',
});

const htmlPath = path.join(outDir, 'welcome-email-preview.html');
const txtPath = path.join(outDir, 'welcome-email-preview.txt');

fs.writeFileSync(htmlPath, preview.htmlContent, 'utf8');
fs.writeFileSync(txtPath, preview.textContent, 'utf8');

console.log(`Subject: ${preview.subject}`);
console.log(`HTML preview written to: ${path.relative(process.cwd(), htmlPath)}`);
console.log(`Text preview written to: ${path.relative(process.cwd(), txtPath)}`);
