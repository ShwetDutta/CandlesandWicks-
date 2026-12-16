import { createBrevoClient } from '../api/_lib/brevo.ts';
import { signUnsubscribeToken } from '../api/_lib/token.ts';
import { renderWelcomeEmail } from '../api/_lib/welcomeEmail.ts';
import { loadLocalEnvFiles } from './_env.mjs';

loadLocalEnvFiles();

const dryRun = process.argv.includes('--dry-run');
const apiKey = (process.env.BREVO_API_KEY ?? '').trim();
const listId = (process.env.BREVO_LIST_ID ?? '').trim();
const senderEmail = (process.env.SENDER_EMAIL ?? '').trim();
const replyToEmail = (process.env.REPLY_TO_EMAIL ?? '').trim();
const secret = process.env.FORM_TOKEN_SECRET ?? '';

if (!apiKey || !/^\d+$/.test(listId) || !senderEmail || !replyToEmail || secret.length < 32) {
  console.error(
    'Missing required env vars: BREVO_API_KEY, BREVO_LIST_ID, SENDER_EMAIL, REPLY_TO_EMAIL, FORM_TOKEN_SECRET (>=32 chars).'
  );
  process.exit(1);
}

const BREVO_API = 'https://api.brevo.com/v3';
const brevo = createBrevoClient(apiKey);

async function fetchListContacts() {
  const all = [];
  let offset = 0;
  const limit = 500;

  while (true) {
    const res = await fetch(
      `${BREVO_API}/contacts/lists/${listId}/contacts?limit=${limit}&offset=${offset}`,
      {
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
        },
      }
    );
    if (!res.ok) {
      throw new Error(`Failed to fetch list contacts (${res.status})`);
    }
    const data = await res.json();
    const contacts = data?.contacts ?? [];
    all.push(...contacts);
    if (contacts.length < limit) break;
    offset += limit;
  }

  return all;
}

async function run() {
  const contacts = await fetchListContacts();
  const pending = contacts.filter((c) => {
    if (c.emailBlacklisted) return false;
    const sentAt = c.attributes?.WELCOME_SENT_AT;
    return !(typeof sentAt === 'string' && sentAt.trim().length > 0);
  });

  console.log(
    `Found ${pending.length} contact(s) without WELCOME_SENT_AT out of ${contacts.length} in list ${listId}.${
      dryRun ? ' [DRY RUN]' : ''
    }`
  );

  let sentCount = 0;
  for (let i = 0; i < pending.length; i += 1) {
    const contact = pending[i];
    const firstName =
      typeof contact.attributes?.FIRSTNAME === 'string'
        ? contact.attributes.FIRSTNAME
        : 'there';

    if (dryRun) {
      console.log(`[dry-run] Would send welcome email to contact id=${contact.id ?? i}`);
      continue;
    }

    const unsubToken = signUnsubscribeToken(contact.email, secret);
    const unsubscribeUrl = `https://candlesandwicks.si/api/early-access/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
    const rendered = renderWelcomeEmail({
      firstName,
      baseUrl: 'https://candlesandwicks.si',
      unsubscribeUrl,
    });

    await brevo.sendTransactionalEmail({
      senderName: 'Candles & Wicks',
      senderEmail,
      replyToEmail,
      toEmail: contact.email,
      toName: firstName,
      subject: rendered.subject,
      htmlContent: rendered.htmlContent,
      textContent: rendered.textContent,
    });

    await brevo.updateContact(contact.email, {
      attributes: { WELCOME_SENT_AT: new Date().toISOString() },
    });

    sentCount += 1;
    console.log(`Sent welcome email (${sentCount}/${pending.length}) for contact id=${contact.id ?? i}`);

    if (i < pending.length - 1) {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

run().catch((err) => {
  console.error('Resend welcomes failed:', err.message);
  process.exit(1);
});
