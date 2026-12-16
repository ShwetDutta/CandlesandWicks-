import fs from 'node:fs';
import path from 'node:path';
import { loadLocalEnvFiles, REQUIRED_BREVO_ATTRIBUTES } from './_env.mjs';

loadLocalEnvFiles();

const deployedUrlArg = (process.argv[2] ?? '').trim().replace(/\/+$/, '');
const BREVO_API = 'https://api.brevo.com/v3';

const results = [];

function record(check, pass, detail) {
  results.push({ check, status: pass ? 'PASS' : 'FAIL', detail });
}

async function brevoGet(endpoint, apiKey) {
  const res = await fetch(`${BREVO_API}${endpoint}`, {
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return { ok: res.ok, status: res.status, data };
}

async function run() {
  const earlyAccessLive = (process.env.EARLY_ACCESS_LIVE ?? '').trim();
  const legalReviewed = (process.env.LEGAL_REVIEWED ?? '').trim();
  const apiKey = (process.env.BREVO_API_KEY ?? '').trim();
  const listIdRaw = (process.env.BREVO_LIST_ID ?? '').trim();
  const senderEmail = (process.env.SENDER_EMAIL ?? '').trim();
  const replyToEmail = (process.env.REPLY_TO_EMAIL ?? '').trim();
  const formSecret = process.env.FORM_TOKEN_SECRET ?? '';

  const envVarsPresent =
    Boolean(apiKey) &&
    /^\d+$/.test(listIdRaw) &&
    Number(listIdRaw) > 0 &&
    senderEmail.includes('@') &&
    replyToEmail.includes('@') &&
    formSecret.length >= 32;

  record(
    'Required environment variables',
    envVarsPresent,
    envVarsPresent
      ? `EARLY_ACCESS_LIVE=${earlyAccessLive || '(unset)'}, FORM_TOKEN_SECRET len=${formSecret.length}`
      : 'Missing or invalid BREVO_API_KEY, BREVO_LIST_ID, SENDER_EMAIL, REPLY_TO_EMAIL, or FORM_TOKEN_SECRET (<32 chars)'
  );

  record(
    'LEGAL_REVIEWED=true',
    legalReviewed === 'true',
    `Current LEGAL_REVIEWED=${legalReviewed || '(unset)'}`
  );

  let accountOk = false;
  if (apiKey) {
    try {
      const account = await brevoGet('/account', apiKey);
      accountOk = account.ok;
      record(
        'Brevo API key valid',
        accountOk,
        accountOk ? 'Authenticated with Brevo /v3/account' : `HTTP ${account.status}`
      );
    } catch (err) {
      record('Brevo API key valid', false, err.message);
    }
  } else {
    record('Brevo API key valid', false, 'BREVO_API_KEY not set');
  }

  if (accountOk && /^\d+$/.test(listIdRaw)) {
    try {
      const listRes = await brevoGet(`/contacts/lists/${listIdRaw}`, apiKey);
      record(
        'Brevo list exists',
        listRes.ok,
        listRes.ok
          ? `List "${listRes.data?.name ?? listIdRaw}" (#${listIdRaw})`
          : `HTTP ${listRes.status}`
      );
    } catch (err) {
      record('Brevo list exists', false, err.message);
    }
  } else {
    record('Brevo list exists', false, 'Skipped (API key or BREVO_LIST_ID invalid)');
  }

  if (accountOk) {
    try {
      const attrRes = await brevoGet('/contacts/attributes', apiKey);
      const existing = new Set(
        (attrRes.data?.attributes ?? []).map((a) => String(a.name).toUpperCase())
      );
      const missing = REQUIRED_BREVO_ATTRIBUTES.map((a) => a.name).filter(
        (name) => !existing.has(name)
      );
      record(
        'Brevo contact attributes exist',
        attrRes.ok && missing.length === 0,
        missing.length === 0
          ? `All ${REQUIRED_BREVO_ATTRIBUTES.length} attributes verified`
          : `Missing: ${missing.join(', ')}`
      );
    } catch (err) {
      record('Brevo contact attributes exist', false, err.message);
    }
  } else {
    record('Brevo contact attributes exist', false, 'Skipped (API key invalid)');
  }

  if (accountOk && senderEmail.includes('@')) {
    try {
      const sendersRes = await brevoGet('/senders', apiKey);
      const senders = sendersRes.data?.senders ?? [];
      const match = senders.find(
        (s) =>
          typeof s.email === 'string' &&
          s.email.toLowerCase() === senderEmail.toLowerCase()
      );
      const active = Boolean(match && match.active === true);
      record(
        'Brevo sender exists and active',
        active,
        active
          ? `Active sender verified`
          : match
            ? 'Sender found but inactive'
            : 'Sender email not found in Brevo /v3/senders'
      );
    } catch (err) {
      record('Brevo sender exists and active', false, err.message);
    }

    const senderDomain = senderEmail.split('@')[1]?.toLowerCase() ?? '';
    try {
      const domainRes = await brevoGet(
        `/senders/domains/${encodeURIComponent(senderDomain)}`,
        apiKey
      );
      const d = domainRes.data;
      const dkimOk = Boolean(d?.dns_records?.dkim_record?.status);
      const dmarcOrCode =
        d?.verified === true || Boolean(d?.dns_records?.brevo_code?.status);
      const domainOk = domainRes.ok && Boolean(d?.authenticated) && dkimOk;
      record(
        'Sending domain authenticated (SPF/DKIM)',
        domainOk,
        domainRes.ok
          ? `verified=${Boolean(d?.verified)} authenticated=${Boolean(d?.authenticated)} dkim=${dkimOk} ownership=${dmarcOrCode}`
          : `HTTP ${domainRes.status} for domain ${senderDomain}`
      );
    } catch (err) {
      record('Sending domain authenticated (SPF/DKIM)', false, err.message);
    }
  } else {
    record('Brevo sender exists and active', false, 'Skipped (API key or SENDER_EMAIL missing)');
    record('Sending domain authenticated (SPF/DKIM)', false, 'Skipped (API key or SENDER_EMAIL missing)');
  }

  const emailLogoPath = path.join(process.cwd(), 'public', 'email-logo.png');
  record(
    '/email-logo.png exists',
    fs.existsSync(emailLogoPath),
    fs.existsSync(emailLogoPath) ? 'public/email-logo.png found' : 'Missing public/email-logo.png'
  );

  // Check legal pages copy & prerendered files contain no placeholder text
  const copyFile = path.join(process.cwd(), 'src', 'content', 'copy.ts');
  const copySource = fs.existsSync(copyFile) ? fs.readFileSync(copyFile, 'utf8') : '';
  let legalOk =
    !copySource.includes('Final text to be supplied') &&
    copySource.includes('privacy:') &&
    copySource.includes('terms:') &&
    copySource.includes('riskDisclaimer:');
  for (const slug of ['privacy', 'terms', 'risk-disclaimer']) {
    const htmlPath = path.join(process.cwd(), 'dist', slug, 'index.html');
    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      if (html.includes('Final text to be supplied')) {
        legalOk = false;
      }
    }
  }
  record(
    'Legal pages have non-placeholder content',
    legalOk,
    legalOk ? 'Draft legal content present (no stub text)' : 'Placeholder text still detected'
  );

  if (deployedUrlArg) {
    try {
      const [wRes, tyRes, apiRes] = await Promise.all([
        fetch(`${deployedUrlArg}/waitlist`),
        fetch(`${deployedUrlArg}/waitlist/thank-you`),
        fetch(`${deployedUrlArg}/api/early-access/status`, { cache: 'no-store' }),
      ]);
      const wType = wRes.headers.get('content-type') ?? '';
      const tyType = tyRes.headers.get('content-type') ?? '';
      const apiType = apiRes.headers.get('content-type') ?? '';
      const apiJson = apiType.includes('application/json')
        ? await apiRes.json().catch(() => null)
        : null;

      const hostOk =
        wRes.status === 200 &&
        wType.includes('text/html') &&
        tyRes.status === 200 &&
        tyType.includes('text/html') &&
        apiRes.status === 200 &&
        apiType.includes('application/json') &&
        (apiJson?.state === 'live' || apiJson?.state === 'closed');

      record(
        'Host SPA fallback & /api/* isolation',
        hostOk,
        `/waitlist=${wRes.status}, /waitlist/thank-you=${tyRes.status}, /api/status=${apiRes.status} (${apiJson?.state ?? apiType})`
      );
    } catch (err) {
      record('Host SPA fallback & /api/* isolation', false, err.message);
    }
  } else {
    record(
      'Host SPA fallback & /api/* isolation',
      true,
      'Skipped (pass deployed URL arg, e.g. npm run preflight -- https://candlesandwicks.si)'
    );
  }

  console.log('');
  console.table(results);

  const anyFailed = results.some((r) => r.status === 'FAIL');
  if (anyFailed) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
