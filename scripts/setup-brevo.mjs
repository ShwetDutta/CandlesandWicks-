import { loadLocalEnvFiles, REQUIRED_BREVO_ATTRIBUTES } from './_env.mjs';

loadLocalEnvFiles();

const apiKey = (process.env.BREVO_API_KEY ?? '').trim();
if (!apiKey) {
  console.error('Missing BREVO_API_KEY in environment or .env.local.');
  process.exit(1);
}

const BREVO_API = 'https://api.brevo.com/v3';
const LIST_NAME = 'Early access';

async function brevoFetch(endpoint, options = {}) {
  const res = await fetch(`${BREVO_API}${endpoint}`, {
    ...options,
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
      ...(options.headers ?? {}),
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(
      `Brevo ${options.method ?? 'GET'} ${endpoint} failed (${res.status}): ${JSON.stringify(data)}`
    );
  }
  return data;
}

async function ensureEarlyAccessList() {
  let offset = 0;
  const limit = 50;
  while (true) {
    const res = await brevoFetch(`/contacts/lists?limit=${limit}&offset=${offset}`);
    const lists = res?.lists ?? [];
    const existing = lists.find(
      (l) => typeof l.name === 'string' && l.name.toLowerCase() === LIST_NAME.toLowerCase()
    );
    if (existing) {
      console.log(`List "${existing.name}" already exists (ID: ${existing.id}).`);
      return existing.id;
    }
    if (lists.length < limit) break;
    offset += limit;
  }

  const foldersRes = await brevoFetch('/contacts/folders?limit=50&offset=0');
  const folders = foldersRes?.folders ?? [];
  const defaultFolder =
    folders.find((f) => /first folder|default/i.test(f.name ?? '')) ?? folders[0];
  const folderId = defaultFolder?.id ?? 1;

  const created = await brevoFetch('/contacts/lists', {
    method: 'POST',
    body: JSON.stringify({
      name: LIST_NAME,
      folderId,
    }),
  });
  console.log(`Created list "${LIST_NAME}" in folder ${folderId} (ID: ${created.id}).`);
  return created.id;
}

async function ensureAttributes() {
  const existingRes = await brevoFetch('/contacts/attributes');
  const existingSet = new Set(
    (existingRes?.attributes ?? []).map((a) => String(a.name).toUpperCase())
  );

  for (const attr of REQUIRED_BREVO_ATTRIBUTES) {
    if (existingSet.has(attr.name)) {
      console.log(`Attribute ${attr.name} (${attr.type}): exists`);
      continue;
    }

    await brevoFetch(`/contacts/attributes/normal/${encodeURIComponent(attr.name)}`, {
      method: 'POST',
      body: JSON.stringify({ type: attr.type }),
    });
    console.log(`Attribute ${attr.name} (${attr.type}): created`);
  }
}

async function run() {
  const listId = await ensureEarlyAccessList();
  await ensureAttributes();
  console.log('');
  console.log(`BREVO_LIST_ID=${listId}`);
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
