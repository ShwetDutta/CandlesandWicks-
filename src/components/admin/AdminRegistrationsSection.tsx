import React, { useState } from 'react';
import { Download, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import type {
  AdminRegistrationItem,
  ConsentFilter,
  ExperienceFilter,
  RegistrationSort,
  RegistrationsQueryParams,
  RegistrationsResponse,
  StatusFilter,
} from '../../lib/adminApi';
import {
  formatDateTime,
  formatExperience,
  formatRegistrationStatus,
  getStatusBadgeClasses,
} from './AdminFormatters';

interface AdminRegistrationsSectionProps {
  searchInput: string;
  onSearchInputChange: (val: string) => void;
  filters: RegistrationsQueryParams;
  onUpdateFilters: (patch: Partial<RegistrationsQueryParams>, resetPage?: boolean) => void;
  onResetFilters: () => void;
  data: RegistrationsResponse | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onSelectRegistration: (item: AdminRegistrationItem) => void;
  onExportCsv: () => Promise<void>;
  exportingCsv: boolean;
  exportFeedback: { type: 'success' | 'error'; message: string } | null;
}

export const AdminRegistrationsSection: React.FC<AdminRegistrationsSectionProps> = ({
  searchInput,
  onSearchInputChange,
  filters,
  onUpdateFilters,
  onResetFilters,
  data,
  loading,
  error,
  onRetry,
  onSelectRegistration,
  onExportCsv,
  exportingCsv,
  exportFeedback,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(true);

  const hasActiveFilters =
    searchInput.trim().length > 0 ||
    filters.dateFrom.length > 0 ||
    filters.dateTo.length > 0 ||
    filters.country !== 'all' ||
    filters.experience !== 'all' ||
    filters.markets !== 'all' ||
    filters.consent !== 'all' ||
    filters.status !== 'all' ||
    filters.sort !== 'newest';

  const countries = data?.filterOptions.countries ?? [];
  const markets = data?.filterOptions.markets ?? [];
  const items = data?.items ?? [];
  const cancelledItems = data?.cancelledItems ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-5">
      {/* Toolbar: Search, Toggle Filters, Sort, CSV Export */}
      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 min-w-0">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-dim)]"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              placeholder="Search all registrations by name or email…"
              aria-label="Search registrations by name or email"
              className="h-11 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] pl-10 pr-4 text-[0.9375rem] text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--emerald-bright)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 text-[0.875rem] text-[var(--silver-1)] hover:border-[var(--emerald-bright)]/50 cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{filtersOpen ? 'Hide filters' : 'Filters'}</span>
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              disabled={exportingCsv || loading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--emerald-bright)] px-5 text-[0.875rem] font-medium text-[var(--on-emerald)] hover:bg-[#53F8B9] disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{exportingCsv ? 'Exporting CSV…' : 'Export CSV'}</span>
            </button>
          </div>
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

        {filtersOpen ? (
          <div className="grid grid-cols-1 gap-3 border-t border-[var(--line)] pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                From date
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => onUpdateFilters({ dateFrom: e.target.value })}
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                To date
              </label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => onUpdateFilters({ dateTo: e.target.value })}
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                Country
              </label>
              <select
                value={filters.country}
                onChange={(e) => onUpdateFilters({ country: e.target.value })}
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              >
                <option value="all">All countries</option>
                <option value="unspecified">Not provided</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                Experience
              </label>
              <select
                value={filters.experience}
                onChange={(e) =>
                  onUpdateFilters({ experience: e.target.value as ExperienceFilter })
                }
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              >
                <option value="all">All experience levels</option>
                <option value="none">None</option>
                <option value="lt1">Under 1 year</option>
                <option value="1to3">1-3 years</option>
                <option value="3plus">3+ years</option>
                <option value="unspecified">Not provided</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                Markets of interest
              </label>
              <select
                value={filters.markets}
                onChange={(e) => onUpdateFilters({ markets: e.target.value })}
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              >
                <option value="all">All markets</option>
                <option value="unspecified">Not provided</option>
                {markets.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                Marketing consent
              </label>
              <select
                value={filters.consent}
                onChange={(e) =>
                  onUpdateFilters({ consent: e.target.value as ConsentFilter })
                }
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              >
                <option value="all">All</option>
                <option value="yes">Opted in</option>
                <option value="no">Not opted in</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) =>
                  onUpdateFilters({ status: e.target.value as StatusFilter })
                }
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              >
                <option value="all">All statuses</option>
                <option value="registered">Registered</option>
                <option value="profile_completed">Profile completed</option>
                <option value="invited">Invited</option>
                <option value="active">Active</option>
                <option value="unsubscribed">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                Sort by
              </label>
              <select
                value={filters.sort}
                onChange={(e) =>
                  onUpdateFilters({ sort: e.target.value as RegistrationSort })
                }
                className="h-10 w-full rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 text-[0.875rem] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name_asc">Alphabetical (Name)</option>
              </select>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
          <p className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
            Showing <strong className="text-[var(--text)]">{totalCount}</strong>{' '}
            {filters.status === 'all' ? 'active ' : ''}matching record
            {totalCount === 1 ? '' : 's'}
            {filters.status === 'all' && cancelledItems.length > 0
              ? ` · ${cancelledItems.length} registered & then cancelled below`
              : ''}
          </p>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--emerald-bright)] hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear filters</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Error / Loading / Empty / Data */}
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
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 w-full rounded bg-[var(--bg-raised)] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-10 text-center space-y-3">
          <p className="type-h3 text-[var(--text)]">
            {filters.status === 'all' ? 'No active registrations' : 'No matching registrations'}
          </p>
          <p className="type-small text-[var(--text-muted)]">
            {filters.status === 'all' && cancelledItems.length > 0
              ? 'Any cancelled registrations are listed in the Registered & then cancelled section below.'
              : 'Try clearing one or more filters or broadening your search query.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-2 inline-flex min-h-[44px] items-center rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-5 text-[0.875rem] text-[var(--text)] cursor-pointer"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* Desktop / Tablet horizontally scrollable table */}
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
                    Country
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Experience
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Markets
                  </th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--text-dim)]">
                    Marketing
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
                    <td className="px-4 py-3.5 text-[0.875rem] text-[var(--silver-2)]">
                      {item.country || <span className="text-[var(--text-dim)]">—</span>}
                    </td>
                    <td className="px-4 py-3.5 text-[0.875rem] text-[var(--silver-2)] whitespace-nowrap">
                      {item.experience ? (
                        formatExperience(item.experience)
                      ) : (
                        <span className="text-[var(--text-dim)]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[0.875rem] text-[var(--silver-2)] max-w-[180px] truncate">
                      {item.markets || <span className="text-[var(--text-dim)]">—</span>}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.08em]">
                      <span
                        className={
                          item.marketing_consent
                            ? 'text-[var(--emerald-bright)]'
                            : 'text-[var(--text-dim)]'
                        }
                      >
                        {item.marketing_consent ? 'Opted in' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] whitespace-nowrap ${getStatusBadgeClasses(
                          item.registration_status
                        )}`}
                      >
                        {formatRegistrationStatus(item.registration_status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile compact cards (zero page overflow) */}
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
                    {formatRegistrationStatus(item.registration_status)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[var(--line)] pt-2.5 font-mono text-[11px] text-[var(--text-dim)]">
                  <span>Country: {item.country || '—'}</span>
                  <span>Exp: {item.experience ? formatExperience(item.experience) : '—'}</span>
                  <span>Markets: {item.markets || '—'}</span>
                  <span>Marketing: {item.marketing_consent ? 'Opted in' : 'No'}</span>
                </div>

                <p className="font-mono text-[10px] text-[var(--text-dim)] tabular-nums">
                  {formatDateTime(item.signup_timestamp)}
                </p>
              </button>
            ))}
          </div>

          {/* Server-side Pagination Controls */}
          <div className="flex flex-col gap-3 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <label
                htmlFor="admin-page-size"
                className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--text-dim)]"
              >
                Rows per page
              </label>
              <select
                id="admin-page-size"
                value={filters.pageSize}
                onChange={(e) =>
                  onUpdateFilters({
                    pageSize: Number(e.target.value) as 10 | 25 | 50,
                  })
                }
                className="h-9 rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-2.5 font-mono text-[12px] text-[var(--text)] focus:border-[var(--emerald-bright)] focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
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
          </div>
        </>
      )}

      {/* Separate Registered & then cancelled section */}
      {filters.status === 'all' && cancelledItems.length > 0 ? (
        <section
          aria-labelledby="registered-then-cancelled-heading"
          className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="type-label text-[var(--silver-2)]">WAITLIST CANCELLATIONS</p>
              <h2 id="registered-then-cancelled-heading" className="mt-1 type-h2 text-[var(--text)]">
                Registered &amp; then cancelled
              </h2>
            </div>
            <span className="font-mono text-[12px] text-[var(--text-muted)] tabular-nums">
              {cancelledItems.length} record{cancelledItems.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
            {cancelledItems.map((item) => (
              <button
                key={`cancelled-row-${item.email}`}
                type="button"
                onClick={() => onSelectRegistration(item)}
                className="w-full py-3.5 text-left flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between hover:bg-[var(--bg-raised)]/70 px-2 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[0.95rem] font-medium text-[var(--text)] truncate">
                    {item.name} · <span className="font-mono text-[0.82rem] text-[var(--text-muted)]">{item.email}</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[0.76rem] text-[var(--text-dim)] truncate">
                    Registered {formatDateTime(item.signup_timestamp)} → Cancelled{' '}
                    {formatDateTime(item.updated_at)}
                    {item.country ? ` · ${item.country}` : ''}
                    {item.markets ? ` · ${item.markets}` : ''}
                  </p>
                </div>

                <span
                  className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${getStatusBadgeClasses(
                    item.registration_status
                  )}`}
                >
                  Registered → Cancelled
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};
