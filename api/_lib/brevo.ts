const BREVO_API_BASE = 'https://api.brevo.com/v3';

export interface BrevoContactRecord {
  id?: number;
  email: string;
  attributes?: Record<string, unknown>;
  listIds?: number[];
  emailBlacklisted?: boolean;
}

export class BrevoHttpError extends Error {
  readonly status: number;

  constructor(status: number, operation: string) {
    super(`Brevo ${operation} failed (${status})`);
    this.status = status;
  }
}

export function createBrevoClient(
  apiKey: string,
  fetchImpl: typeof fetch = fetch
) {
  const defaultHeaders = {
    accept: 'application/json',
    'content-type': 'application/json',
    'api-key': apiKey,
  };

  async function getContact(email: string): Promise<BrevoContactRecord | null> {
    const res = await fetchImpl(
      `${BREVO_API_BASE}/contacts/${encodeURIComponent(email)}`,
      {
        method: 'GET',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
        },
      }
    );

    if (res.status === 404) {
      return null;
    }

    if (!res.ok) {
      throw new BrevoHttpError(res.status, 'getContact');
    }

    return (await res.json()) as BrevoContactRecord;
  }

  async function upsertContact(input: {
    email: string;
    attributes: Record<string, unknown>;
    listIds: number[];
  }): Promise<void> {
    const res = await fetchImpl(`${BREVO_API_BASE}/contacts`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify({
        email: input.email,
        attributes: input.attributes,
        listIds: input.listIds,
        updateEnabled: true,
      }),
    });

    if (!res.ok) {
      throw new BrevoHttpError(res.status, 'upsertContact');
    }
  }

  async function updateContact(
    email: string,
    payload: { attributes?: Record<string, unknown>; emailBlacklisted?: boolean }
  ): Promise<void> {
    const res = await fetchImpl(
      `${BREVO_API_BASE}/contacts/${encodeURIComponent(email)}`,
      {
        method: 'PUT',
        headers: defaultHeaders,
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      throw new BrevoHttpError(res.status, 'updateContact');
    }
  }

  async function sendTransactionalEmail(input: {
    senderName: string;
    senderEmail: string;
    replyToEmail: string;
    toEmail: string;
    toName: string;
    subject: string;
    htmlContent: string;
    textContent: string;
  }): Promise<void> {
    const res = await fetchImpl(`${BREVO_API_BASE}/smtp/email`, {
      method: 'POST',
      headers: defaultHeaders,
      body: JSON.stringify({
        sender: {
          name: input.senderName,
          email: input.senderEmail,
        },
        to: [
          {
            email: input.toEmail,
            name: input.toName,
          },
        ],
        replyTo: {
          email: input.replyToEmail,
          name: input.senderName,
        },
        subject: input.subject,
        htmlContent: input.htmlContent,
        textContent: input.textContent,
      }),
    });

    if (!res.ok) {
      throw new BrevoHttpError(res.status, 'sendTransactionalEmail');
    }
  }

  return {
    getContact,
    upsertContact,
    updateContact,
    sendTransactionalEmail,
  };
}
