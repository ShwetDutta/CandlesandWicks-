export type OverviewRange = '7d' | '30d' | '90d' | 'all';
export type RegistrationSort = 'newest' | 'oldest' | 'name_asc';
export type ConsentFilter = 'all' | 'yes' | 'no';
export type StatusFilter =
  | 'all'
  | 'registered'
  | 'profile_completed'
  | 'invited'
  | 'active'
  | 'unsubscribed';
export type ExperienceFilter = 'all' | 'none' | 'lt1' | '1to3' | '3plus' | 'unspecified';

export interface AdminRegistrationItem {
  name: string;
  email: string;
  signup_timestamp: string;
  signup_source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  landing_path: string | null;
  country: string | null;
  experience: string | null;
  markets: string | null;
  goal: string | null;
  involvement: string | null;
  whatsapp: string | null;
  whatsapp_ok: boolean;
  marketing_consent: boolean;
  consent_text_version: string | null;
  consent_at: string | null;
  registration_status: string;
  welcome_email_status: 'sent' | 'pending' | 'not_sent';
  welcome_email_sent_at: string | null;
  updated_at: string;
}

export interface AdminKpis {
  totalRegistrations: number;
  activeRegistrations?: number;
  cancelledRegistrations?: number;
  today: number;
  thisWeek: number;
  thisMonth: number;
  marketingOptIns: number;
  marketingOptInPercentage: number;
}

export interface DailyTrendPoint {
  date: string;
  count: number;
}

export interface OverviewResponse {
  ok: true;
  kpis: AdminKpis;
  range: OverviewRange;
  trend: DailyTrendPoint[];
  recent: AdminRegistrationItem[];
  cancellations?: AdminRegistrationItem[];
}

export interface RegistrationsQueryParams {
  q: string;
  dateFrom: string;
  dateTo: string;
  country: string;
  experience: ExperienceFilter;
  markets: string;
  consent: ConsentFilter;
  status: StatusFilter;
  sort: RegistrationSort;
  page: number;
  pageSize: 10 | 25 | 50;
}

export interface RegistrationsResponse {
  ok: true;
  items: AdminRegistrationItem[];
  cancelledItems?: AdminRegistrationItem[];
  totalCount: number;
  page: number;
  pageSize: 10 | 25 | 50;
  totalPages: number;
  filterOptions: {
    countries: string[];
    markets: string[];
  };
}

export interface DistributionBucket {
  label: string;
  count: number;
  percentageOfSpecified: number;
  percentageOfTotal: number;
}

export interface DistributionGroup {
  total: number;
  specifiedCount: number;
  unspecifiedCount: number;
  buckets: DistributionBucket[];
}

export interface AnalyticsResponse {
  ok: true;
  totals: AdminKpis;
  dailySeries: DailyTrendPoint[];
  weeklyTotals: Array<{ weekStart: string; count: number }>;
  monthlyTotals: Array<{ month: string; count: number }>;
  distributions: {
    countries: DistributionGroup;
    experiences: DistributionGroup;
    markets: DistributionGroup;
    sources: DistributionGroup;
  };
}

export class AdminApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
  }
}

function getAdminEndpointBase(): { url: string; publishableKey: string } {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, '') ?? '';
  const publishableKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';
  if (!url || !publishableKey) {
    throw new AdminApiError('Supabase frontend configuration is missing.', 500);
  }
  return { url: `${url}/functions/v1/admin`, publishableKey };
}

function buildFilterSearchParams(filters: Partial<RegistrationsQueryParams>): URLSearchParams {
  const sp = new URLSearchParams();
  if (filters.q) sp.set('q', filters.q);
  if (filters.dateFrom) sp.set('dateFrom', filters.dateFrom);
  if (filters.dateTo) sp.set('dateTo', filters.dateTo);
  if (filters.country && filters.country !== 'all') sp.set('country', filters.country);
  if (filters.experience && filters.experience !== 'all') sp.set('experience', filters.experience);
  if (filters.markets && filters.markets !== 'all') sp.set('markets', filters.markets);
  if (filters.consent && filters.consent !== 'all') sp.set('consent', filters.consent);
  if (filters.status && filters.status !== 'all') sp.set('status', filters.status);
  if (filters.sort) sp.set('sort', filters.sort);
  if (filters.page) sp.set('page', String(filters.page));
  if (filters.pageSize) sp.set('pageSize', String(filters.pageSize));
  return sp;
}

async function fetchAdminJson<T>(
  accessToken: string,
  action: string,
  params: URLSearchParams = new URLSearchParams(),
  signal?: AbortSignal
): Promise<T> {
  const { url, publishableKey } = getAdminEndpointBase();
  params.set('action', action);

  const res = await fetch(`${url}?${params.toString()}`, {
    method: 'GET',
    cache: 'no-store',
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      apikey: publishableKey,
      Accept: 'application/json',
    },
  });

  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!res.ok) {
    throw new AdminApiError(
      data?.error || 'Request failed. Please try again.',
      res.status
    );
  }

  return data as T;
}

export async function signupAdminAccount(payload: {
  email: string;
  setupCode: string;
  password: string;
}): Promise<{ ok: true; email: string }> {
  const { url, publishableKey } = getAdminEndpointBase();
  const res = await fetch(`${url}?action=signup`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      apikey: publishableKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => null)) as
    | { ok?: boolean; email?: string; error?: string }
    | null;
  if (!res.ok || !data?.ok) {
    throw new AdminApiError(
      data?.error || 'Could not complete first-time setup. Please try again.',
      res.status
    );
  }

  return { ok: true, email: data.email ?? payload.email };
}

export async function verifyAdminSession(
  accessToken: string,
  signal?: AbortSignal
): Promise<{ ok: true; admin: { email: string } }> {
  return fetchAdminJson(accessToken, 'me', new URLSearchParams(), signal);
}

export async function fetchAdminOverview(
  accessToken: string,
  range: OverviewRange,
  signal?: AbortSignal
): Promise<OverviewResponse> {
  const sp = new URLSearchParams();
  sp.set('range', range);
  sp.set('tzOffset', String(new Date().getTimezoneOffset()));
  return fetchAdminJson(accessToken, 'overview', sp, signal);
}

export async function fetchAdminRegistrations(
  accessToken: string,
  filters: RegistrationsQueryParams,
  signal?: AbortSignal
): Promise<RegistrationsResponse> {
  const sp = buildFilterSearchParams(filters);
  return fetchAdminJson(accessToken, 'registrations', sp, signal);
}

export async function fetchAdminAnalytics(
  accessToken: string,
  signal?: AbortSignal
): Promise<AnalyticsResponse> {
  const sp = new URLSearchParams();
  sp.set('tzOffset', String(new Date().getTimezoneOffset()));
  return fetchAdminJson(accessToken, 'analytics', sp, signal);
}

export async function downloadFilteredRegistrationsCsv(
  accessToken: string,
  filters: RegistrationsQueryParams
): Promise<{ filename: string }> {
  const { url, publishableKey } = getAdminEndpointBase();
  const sp = buildFilterSearchParams({
    ...filters,
    page: undefined,
    pageSize: undefined,
  });
  sp.set('action', 'export');

  const res = await fetch(`${url}?${sp.toString()}`, {
    method: 'GET',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      apikey: publishableKey,
      Accept: 'text/csv',
    },
  });

  if (!res.ok) {
    const errJson = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new AdminApiError(
      errJson?.error || 'Could not generate CSV export. Please try again.',
      res.status
    );
  }

  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') ?? '';
  const match = /filename="([^"]+)"/.exec(disposition);
  const filename =
    match?.[1] ?? `candles-wicks-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;

  const blobUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(blobUrl);
  }

  return { filename };
}
