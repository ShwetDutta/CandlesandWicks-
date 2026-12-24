import React from 'react';
import { Download, RefreshCw, Search } from 'lucide-react';
import type {
  AdminRegistrationItem,
  RegistrationsQueryParams,
  RegistrationsResponse,
} from '../../lib/adminApi';
import {
  formatDateTime,
  formatExperience,
  getStatusBadgeClasses,
} from './AdminFormatters';

interface AdminCancellationsSectionProps {
  searchInput: string;
  onSearchInputChange: (val: string) => void;
  filters: RegistrationsQueryParams;
  onUpdateFilters: (patch: Partial<RegistrationsQueryParams>, resetPage?: boolean) => void;
  data: RegistrationsResponse | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onSelectRegistration: (item: AdminRegistrationItem) => void;
  onExportCsv: () => Promise<void>;
  exportingCsv: boolean;
  exportFeedback: { type: 'success' | 'error'; message: string } | null;
}

export const AdminCancellationsSection: React.FC<AdminCancellationsSectionProps> = ({
  searchInput,
  onSearchInputChange,
  filters,
  onUpdateFilters,
  data,
  loading,
  error,
  onRetry,
  onSelectRegistration,
  onExportCsv,
  exportingCsv,
  exportFeedback,
}) => {
  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-5">
      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="type-label text-[var(--silver-2)]">WAITLIST ARCHIVE (RETAINED)</p>
            <h2 className="mt-1 type-h3 text-[var(--text)]">
              Registered &amp; later cancelled
            </h2>
            <p className="mt-1 type-small text-[var(--text-muted)]">
              Records are retained here for reference and excluded from active waitlist counts.
            </p>
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={exportingCsv || loading}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-5 text-[0.875rem] text-[var(--silver-1)] hover:border-[var(--emerald-bright)]/50 hover:text-[var(--text)] disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{exportingCsv ? 'Exporting CSV…' : 'Export Cancelled CSV'}</span>
          </button>
        </div>

        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-dim)]"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Search cancelled registrations by name or email…"
            aria-label="Search cancelled registrations by name or email"
            className="h-11 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] pl-10 pr-4 text-[0.9375rem] text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--emerald-bright)] focus:outline-none"
          />
        </div>

        {exportFeedback ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3.5 py-2 font-mono text-[12px] text-[var(--silver-1)]"
          >
            {exportFeedback.message}
          </div>
        ) : null}

        <div className="border-t border-[var(--line)] pt-3">
          <p className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
            Showing <strong className="text-[var(--text)]">{totalCount}</strong> cancelled record
            {totalCount === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {error && !data ? (
        <div className="rounded-[8px] border border-[var(--line-strong)] bg-[var(--surface)] p-6">
          <p className="type-body text-[var(--text)] mb-4">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-5 text-[0.875rem] text-[var(--text)] cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      ) : loading && items.length === 0 ? (
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 w-full rounded bg-[var(--bg-raised)] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-10 text-center space-y-2">
          <p className="type-h3 text-[var(--text)]">No cancelled registrations</p>
          <p className="type-small text-[var(--text-muted)]">
            Anyone who registers and later cancels their waitlist spot will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-[8px] border border-[var(--line)] bg-[var(--surface)]">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--line-strong)] bg-[var(--bg-raised)]">
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Name
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Email
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Registered
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Cancelled
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Country
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Markets
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {items.map((item) => (
                  <tr
                    key={item.email}
                    onClick={() => onSelectRegistration(item)}
                    className="transition-colors hover:bg-[var(--bg-raised)]/80 cursor-pointer"
                  >
                    <td className="px-4 py-3.5 text-[0.9375rem] font-medium text-[var(--text)]">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[0.8rem] text-[var(--text-muted)]">
                      {item.email}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[0.78rem] text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                      {formatDateTime(item.signup_timestamp)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[0.78rem] text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                      {formatDateTime(item.updated_at)}
                    </td>
                    <td className="px-4 py-3.5 text-[0.875rem] text-[var(--silver-2)]">
                      {item.country || <span className="text-[var(--text-dim)]">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-[0.875rem] text-[var(--silver-2)] max-w-[180px] truncate">
                      {item.markets || <span className="text-[var(--text-dim)]">—</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] whitespace-nowrap ${getStatusBadgeClasses(
                          item.registration_status
                        )}`}
                      >
                        Registered → Cancelled
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {items.map((item) => (
              <button
                key={item.email}
                type="button"
                onClick={() => onSelectRegistration(item)}
                className="w-full rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-4 text-left space-y-2.5 active:bg-[var(--bg-raised)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[0.95rem] font-medium text-[var(--text)] truncate">
                      {item.name}
                    </p>
                    <p className="font-mono text-[0.76rem] text-[var(--text-muted)] truncate">
                      {item.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${getStatusBadgeClasses(
                      item.registration_status
                    )}`}
                  >
                    Registered → Cancelled
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[var(--line)] pt-2.5 font-mono text-[11px] text-[var(--text-dim)]">
                  <span>Country: {item.country || '—'}</span>
                  <span>Exp: {item.experience ? formatExperience(item.experience) : '—'}</span>
                </div>

                <p className="font-mono text-[10px] text-[var(--text-dim)] tabular-nums">
                  Registered {formatDateTime(item.signup_timestamp)} · Cancelled{' '}
                  {formatDateTime(item.updated_at)}
                </p>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5">
            <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              Page {filters.page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={filters.page <= 1 || loading}
                onClick={() => onUpdateFilters({ page: filters.page - 1 }, false)}
                className="min-h-[40px] rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--silver-1)] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={filters.page >= totalPages || loading}
                onClick={() => onUpdateFilters({ page: filters.page + 1 }, false)}
                className="min-h-[40px] rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--silver-1)] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
