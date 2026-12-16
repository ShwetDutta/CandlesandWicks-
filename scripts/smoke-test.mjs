const baseUrl = (process.argv[2] ?? '').trim().replace(/\/+$/, '');
const testEmail = (process.argv[3] ?? '').trim();

if (!baseUrl || !testEmail) {
  console.error('Usage: node scripts/smoke-test.mjs <baseUrl> <testEmail>');
  process.exit(1);
}

async function run() {
  const statusRes = await fetch(`${baseUrl}/api/early-access/status`, {
    cache: 'no-store',
  });
  const statusJson = await statusRes.json().catch(() => null);
  console.log('Status:', statusRes.status, statusJson);

  if (statusRes.status !== 200 || statusJson?.state !== 'live') {
    console.error('Aborting smoke test: endpoint is not in live state.');
    process.exit(1);
  }

  // Wait > 2s to satisfy server anti-bot elapsedMs >= 2000 rule cleanly
  await new Promise((r) => setTimeout(r, 2100));

  const step1Res = await fetch(`${baseUrl}/api/early-access`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: baseUrl,
    },
    body: JSON.stringify({
      name: 'Smoke Test',
      email: testEmail,
      consent: true,
      consentTextVersion: 'v1-2026-12',
      ref: 'smoke_test',
      utm_source: 'smoke_test',
      utm_medium: 'cli',
      utm_campaign: 'verification',
      landingPath: '/waitlist',
      company: '',
      elapsedMs: 2100,
    }),
  });
  const step1Json = await step1Res.json().catch(() => null);
  console.log('Step 1:', step1Res.status, {
    ok: step1Json?.ok ?? false,
    hasToken: Boolean(step1Json?.token),
  });

  if (!step1Res.ok || !step1Json?.ok || !step1Json?.token) {
    process.exit(1);
  }

  const step2Res = await fetch(`${baseUrl}/api/early-access/profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: baseUrl,
    },
    body: JSON.stringify({
      token: step1Json.token,
      country: 'India',
      experience: '1to3',
      markets: 'Indices, Macro',
      goal: 'both',
      involvement: 'learn',
      whatsapp: '',
      whatsappOk: false,
    }),
  });
  const step2Json = await step2Res.json().catch(() => null);
  console.log('Step 2:', step2Res.status, step2Json);

  if (!step2Res.ok || !step2Json?.ok) {
    process.exit(1);
  }

  console.log('Smoke test passed end to end.');
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
