export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return 'Not recorded';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Not recorded';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(isoOrYmd: string | null | undefined): string {
  if (!isoOrYmd) return '—';
  const normalized =
    /^\d{4}-\d{2}-\d{2}$/.test(isoOrYmd) ? `${isoOrYmd}T00:00:00Z` : isoOrYmd;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return isoOrYmd;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatAxisDate(ymd: string): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return ymd;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const EXPERIENCE_MAP: Record<string, string> = {
  none: 'None',
  lt1: 'Under 1 year',
  '1to3': '1-3 years',
  '3plus': '3+ years',
};

const GOAL_MAP: Record<string, string> = {
  learn: 'Learn',
  software: 'Use the software',
  both: 'Both',
};

const INVOLVEMENT_MAP: Record<string, string> = {
  learn: 'Learn',
  share: 'Learn & share',
  shape: 'Help shape it',
};

const STATUS_MAP: Record<string, string> = {
  registered: 'Registered',
  profile_completed: 'Profile completed',
  invited: 'Invited',
  active: 'Active',
  unsubscribed: 'Cancelled',
};

export function formatExperience(val: string | null | undefined): string {
  if (!val) return 'Not provided';
  return EXPERIENCE_MAP[val] ?? val;
}

export function formatGoal(val: string | null | undefined): string {
  if (!val) return 'Not provided';
  return GOAL_MAP[val] ?? val;
}

export function formatInvolvement(val: string | null | undefined): string {
  if (!val) return 'Not provided';
  return INVOLVEMENT_MAP[val] ?? val;
}

export function formatRegistrationStatus(val: string | null | undefined): string {
  if (!val) return 'Unknown';
  return STATUS_MAP[val] ?? val;
}

export function formatWelcomeStatus(
  status: 'sent' | 'pending' | 'not_sent'
): string {
  switch (status) {
    case 'sent':
      return 'Sent';
    case 'pending':
      return 'Sending / Claimed';
    default:
      return 'Not sent';
  }
}

export function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case 'profile_completed':
    case 'active':
      return 'border-[var(--emerald-bright)]/40 bg-[var(--emerald-deep)]/35 text-[var(--emerald-bright)]';
    case 'invited':
      return 'border-[var(--silver-2)]/35 bg-[var(--surface-2)] text-[var(--silver-1)]';
    case 'unsubscribed':
      return 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--text-dim)]';
    default:
      return 'border-[var(--line-strong)] bg-[var(--bg-raised)] text-[var(--silver-2)]';
  }
}
