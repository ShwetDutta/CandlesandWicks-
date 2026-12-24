import React from 'react';
import { RefreshCw } from 'lucide-react';
import type {
  AdminRegistrationItem,
  OverviewRange,
  OverviewResponse,
} from '../../lib/adminApi';
import { TrendLineChart } from './AdminCharts';
import {
  formatDateTime,
  formatExperience,
  formatRegistrationStatus,
  getStatusBadgeClasses,
} from './AdminFormatters';

interface AdminOverviewSectionProps {
  data: OverviewResponse | null;
  loading: boolean;
  error: string;
  range: OverviewRange;
  onRangeChange: (next: OverviewRange) => void;
  onRetry: () => void;
  onSelectRegistration: (item: AdminRegistrationItem) => void;
  onViewAllRegistrations: () => void;
}

const RANGE_OPTIONS: Array<{ value: OverviewRange; label: string }> = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
];

export const AdminOverviewSection: React.FC<AdminOverviewSectionProps> = ({
  data,
  loading,
  error,
  range,
  onRangeChange,
  onRetry,
  onSelectRegistration,
  onViewAllRegistrations,
}) => {
  if (error && !data) {
    return (
      <div className="rounded-[8px] border border-[var(--line-strong)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="type-label text-[var(--emerald-bright)] mb-2">LOAD ERROR</p>
        <p className="type-body text-[var(--text)] mb-5">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-5 text-[0.875rem] text-[var(--text)] hover:border-[var(--emerald-bright)]/50 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const kpis = data?.kpis;
  const totalRegs = kpis?.totalRegistrations ?? 0;
  const cancelledRegs = kpis?.cancelledRegistrations ?? 0;
  const activeRegs = kpis?.activeRegistrations ?? Math.max(0, totalRegs - cancelledRegs);
  const kpiCards = [
    { label: 'Active waitlist', value: activeRegs },
    { label: 'Total signups', value: totalRegs },
    { label: 'Cancelled', value: cancelledRegs },
    { label: 'Marketing update opt-ins', value: kpis?.marketingOptIns ?? 0 },
    { label: 'Registrations today', value: kpis?.today ?? 0 },
    { label: 'Registrations this week', value: kpis?.thisWeek ?? 0 },
    { label: 'Registrations this month', value: kpis?.thisMonth ?? 0 },
    {
      label: 'Marketing update opt-in rate',
      value: `${kpis?.marketingOptInPercentage ?? 0}%`,
    },
  ];
  const cancellations = data?.cancellations ?? [];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5"
          >
            <p className="type-label text-[var(--text-dim)]">{card.label}</p>
            {loading && !data ? (
              <div className="mt-3 h-9 w-24 rounded bg-[var(--bg-raised)] animate-pulse" />
            ) : (
              <p className="mt-2 font-serif text-[2.25rem] leading-none text-[var(--text)] tabular-nums">
                {card.value}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Registration Trend Chart */}
      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="type-label text-[var(--emerald-bright)]">GROWTH TREND</p>
            <h2 className="mt-1 type-h2 text-[var(--text)]">Daily registrations</h2>
          </div>

          <div
            role="group"
            aria-label="Registration chart time range"
            className="flex flex-wrap gap-1.5 rounded-[6px] border border-[var(--line)] bg-[var(--bg-raised)] p-1"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = opt.value === range;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onRangeChange(opt.value)}
                  className={`min-h-[36px] rounded-[4px] px-3 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--emerald-bright)] text-[var(--on-emerald)] font-medium'
                      : 'text-[var(--silver-2)] hover:text-[var(--text)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading && !data ? (
          <div className="h-[240px] w-full rounded bg-[var(--bg-raised)] animate-pulse" />
        ) : (
          <TrendLineChart data={data?.trend ?? []} />
        )}
      </div>

      {/* Recent Registrations */}
      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="type-label text-[var(--silver-2)]">LATEST ACTIVITY</p>
            <h2 className="mt-1 type-h2 text-[var(--text)]">Recent registrations</h2>
          </div>

          <button
            type="button"
            onClick={onViewAllRegistrations}
            className="min-h-[40px] rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--silver-1)] hover:border-[var(--emerald-bright)]/50 hover:text-[var(--text)] cursor-pointer"
          >
            View all registrations →
          </button>
        </div>

        {loading && !data ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 w-full rounded bg-[var(--bg-raised)] animate-pulse" />
            ))}
          </div>
        ) : (data?.recent ?? []).length === 0 ? (
          <p className="py-6 type-small text-[var(--text-dim)]">
            No registrations recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
            {(data?.recent ?? []).map((item) => (
              <button
                key={item.email}
                type="button"
                onClick={() => onSelectRegistration(item)}
                className="w-full py-3.5 text-left flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between hover:bg-[var(--bg-raised)]/70 px-2 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[0.95rem] font-medium text-[var(--text)] truncate">
                    {item.name}
                  </p>
                  <p className="font-mono text-[0.78rem] text-[var(--text-muted)] truncate">
                    {item.email} · {item.country || 'Country n/a'} · {formatExperience(item.experience)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${getStatusBadgeClasses(
                      item.registration_status
                    )}`}
                  >
                    {formatRegistrationStatus(item.registration_status)}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-dim)] tabular-nums">
                    {formatDateTime(item.signup_timestamp)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cancellations Activity */}
      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="type-label text-[var(--silver-2)]">WAITLIST CANCELLATIONS</p>
            <h2 className="mt-1 type-h2 text-[var(--text)]">Who cancelled</h2>
          </div>
        </div>

        {loading && !data ? (
          <div className="space-y-3">
            <div className="h-14 w-full rounded bg-[var(--bg-raised)] animate-pulse" />
          </div>
        ) : cancellations.length === 0 ? (
          <p className="py-4 type-small text-[var(--text-dim)]">
            No waitlist cancellations recorded.
          </p>
        ) : (
          <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
            {cancellations.map((item) => (
              <button
                key={`cancel-${item.email}`}
                type="button"
                onClick={() => onSelectRegistration(item)}
                className="w-full py-3.5 text-left flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between hover:bg-[var(--bg-raised)]/70 px-2 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[0.95rem] font-medium text-[var(--text)] truncate">
                    {item.name} cancelled waitlist registration
                  </p>
                  <p className="font-mono text-[0.78rem] text-[var(--text-muted)] truncate">
                    {item.email} · {item.country || 'Country n/a'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${getStatusBadgeClasses(
                      item.registration_status
                    )}`}
                  >
                    {formatRegistrationStatus(item.registration_status)}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-dim)] tabular-nums">
                    {formatDateTime(item.updated_at)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
