import React from 'react';
import { RefreshCw } from 'lucide-react';
import type { AnalyticsResponse } from '../../lib/adminApi';
import {
  DistributionCard,
  PeriodBarChart,
  TrendLineChart,
} from './AdminCharts';
import { formatShortDate } from './AdminFormatters';

interface AdminAnalyticsSectionProps {
  data: AnalyticsResponse | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
}

export const AdminAnalyticsSection: React.FC<AdminAnalyticsSectionProps> = ({
  data,
  loading,
  error,
  onRetry,
}) => {
  if (error && !data) {
    return (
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
    );
  }

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-64 rounded-[8px] bg-[var(--surface)] animate-pulse" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-52 rounded-[8px] bg-[var(--surface)] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const summaryItems = [
    { label: 'Today', value: data.totals.today },
    { label: 'This week', value: data.totals.thisWeek },
    { label: 'This month', value: data.totals.thisMonth },
    { label: 'Marketing consent', value: `${data.totals.marketingOptInPercentage}%` },
  ];

  return (
    <div className="space-y-8">
      {/* Period totals strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryItems.map((card) => (
          <div
            key={card.label}
            className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5"
          >
            <p className="type-label text-[var(--text-dim)]">{card.label}</p>
            <p className="mt-2 font-serif text-[2rem] leading-none text-[var(--text)] tabular-nums">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* 30-day growth */}
      <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
        <div className="mb-5">
          <p className="type-label text-[var(--emerald-bright)]">GROWTH TRAJECTORY</p>
          <h2 className="mt-1 type-h2 text-[var(--text)]">
            Registration growth (last 30 days)
          </h2>
        </div>
        <TrendLineChart data={data.dailySeries} />
      </div>

      {/* Weekly & Monthly breakdowns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
          <h3 className="type-h3 text-[var(--text)] mb-4">Weekly signup totals</h3>
          <PeriodBarChart
            items={data.weeklyTotals.map((w) => ({
              label: `Week of ${formatShortDate(w.weekStart)}`,
              count: w.count,
            }))}
            emptyMessage="No weekly data available yet."
          />
        </div>

        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
          <h3 className="type-h3 text-[var(--text)] mb-4">Monthly signup totals</h3>
          <PeriodBarChart
            items={data.monthlyTotals.map((m) => ({
              label: m.month,
              count: m.count,
            }))}
            emptyMessage="No monthly data available yet."
          />
        </div>
      </div>

      {/* Demographic & source distributions (actual records only) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DistributionCard title="Country distribution" group={data.distributions.countries} />
        <DistributionCard
          title="Experience-level distribution"
          group={data.distributions.experiences}
        />
        <DistributionCard
          title="Markets of interest"
          group={data.distributions.markets}
        />
        <DistributionCard
          title="Registration source"
          group={data.distributions.sources}
        />
      </div>
    </div>
  );
};
