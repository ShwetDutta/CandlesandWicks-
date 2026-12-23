import React, { useId, useState } from 'react';
import type { DailyTrendPoint, DistributionGroup } from '../../lib/adminApi';
import { formatAxisDate } from './AdminFormatters';

interface TrendLineChartProps {
  data: DailyTrendPoint[];
  height?: number;
  emptyMessage?: string;
}

export const TrendLineChart: React.FC<TrendLineChartProps> = ({
  data,
  height = 240,
  emptyMessage = 'No registration activity in this window yet.',
}) => {
  const gradId = useId();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center rounded-[6px] border border-[var(--line)] bg-[var(--bg-raised)] px-4 text-center">
        <p className="type-small text-[var(--text-dim)]">{emptyMessage}</p>
      </div>
    );
  }

  const width = 760;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxCount = Math.max(1, ...data.map((d) => d.count));
  const yTicks = maxCount <= 2 ? [0, 1, 2] : [0, Math.ceil(maxCount / 2), maxCount];

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? padLeft + innerW / 2
        : padLeft + (i / (data.length - 1)) * innerW;
    const y = padTop + innerH - (d.count / maxCount) * innerH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const tickIndices =
    data.length <= 5
      ? data.map((_, i) => i)
      : [0, Math.floor((data.length - 1) / 2), data.length - 1];

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Daily registration trend chart"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2CF5A8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2CF5A8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((val) => {
          const y = padTop + innerH - (val / Math.max(1, yTicks[yTicks.length - 1])) * innerH;
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(212,216,220,0.08)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fill="#7C8691"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {val}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#2CF5A8"
            strokeWidth="1.75"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {activePoint && (
          <line
            x1={activePoint.x}
            y1={padTop}
            x2={activePoint.x}
            y2={padTop + innerH}
            stroke="rgba(44,245,168,0.35)"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        )}

        {points.map((pt, idx) => {
          const isActive = hoveredIdx === idx;
          return (
            <g key={pt.date}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 4.5 : pt.count > 0 || data.length <= 14 ? 2.5 : 0}
                fill="#2CF5A8"
                stroke="#0A0C0E"
                strokeWidth="1.5"
              />
              <rect
                x={pt.x - Math.max(6, innerW / Math.max(data.length, 1) / 2)}
                y={padTop}
                width={Math.max(12, innerW / Math.max(data.length, 1))}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                tabIndex={0}
                aria-label={`${formatAxisDate(pt.date)}: ${pt.count} signup${pt.count === 1 ? '' : 's'}`}
              />
            </g>
          );
        })}

        {tickIndices.map((idx) => {
          const pt = points[idx];
          if (!pt) return null;
          const anchor =
            idx === 0 ? 'start' : idx === points.length - 1 ? 'end' : 'middle';
          return (
            <text
              key={pt.date}
              x={pt.x}
              y={height - 8}
              textAnchor={anchor}
              fill="#7C8691"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              {formatAxisDate(pt.date)}
            </text>
          );
        })}
      </svg>

      {activePoint ? (
        <div
          aria-live="polite"
          className="mt-2 inline-flex items-center gap-3 rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 py-1.5 font-mono text-[12px] text-[var(--text)]"
        >
          <span className="text-[var(--text-muted)]">{formatAxisDate(activePoint.date)}</span>
          <span className="text-[var(--emerald-bright)] tabular-nums">
            {activePoint.count} signup{activePoint.count === 1 ? '' : 's'}
          </span>
        </div>
      ) : (
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--text-dim)]">
          Hover or focus points for daily totals
        </p>
      )}
    </div>
  );
};

interface PeriodBarChartProps {
  items: Array<{ label: string; count: number }>;
  emptyMessage: string;
}

export const PeriodBarChart: React.FC<PeriodBarChartProps> = ({
  items,
  emptyMessage,
}) => {
  if (items.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-[6px] border border-[var(--line)] bg-[var(--bg-raised)] px-4 text-center">
        <p className="type-small text-[var(--text-dim)]">{emptyMessage}</p>
      </div>
    );
  }

  const maxCount = Math.max(1, ...items.map((item) => item.count));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(item.count > 0 ? 4 : 0, Math.round((item.count / maxCount) * 100));
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-[0.875rem]">
              <span className="font-mono text-[0.78rem] text-[var(--silver-2)]">
                {item.label}
              </span>
              <span className="font-mono text-[0.8rem] text-[var(--text)] tabular-nums">
                {item.count}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-raised)] border border-[var(--line)]">
              <div
                className="h-full rounded-full bg-[var(--emerald-bright)]/85 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface DistributionCardProps {
  title: string;
  group: DistributionGroup;
  maxVisible?: number;
}

export const DistributionCard: React.FC<DistributionCardProps> = ({
  title,
  group,
  maxVisible = 8,
}) => {
  const visible = group.buckets.slice(0, maxVisible);

  return (
    <div className="rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 flex flex-col justify-between gap-5">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] pb-3 mb-4">
          <h3 className="type-h3 text-[var(--text)]">{title}</h3>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--text-dim)] tabular-nums">
            {group.specifiedCount} specified · {group.unspecifiedCount} unavailable
          </span>
        </div>

        {group.specifiedCount === 0 ? (
          <p className="type-small text-[var(--text-dim)] py-6">
            No {title.toLowerCase()} data recorded across existing registrations yet.
          </p>
        ) : (
          <div className="space-y-3.5">
            {visible.map((bucket) => (
              <div key={bucket.label} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-[0.875rem]">
                  <span className="truncate text-[var(--silver-1)]">{bucket.label}</span>
                  <span className="shrink-0 font-mono text-[0.78rem] text-[var(--text-muted)] tabular-nums">
                    {bucket.count} ({bucket.percentageOfSpecified}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                  <div
                    className="h-full rounded-full bg-[var(--emerald-bright)]/80"
                    style={{ width: `${Math.max(3, bucket.percentageOfSpecified)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {group.unspecifiedCount > 0 ? (
        <p className="border-t border-[var(--line)] pt-3 font-mono text-[11px] text-[var(--text-dim)] tabular-nums">
          Not provided / skipped Step 2: {group.unspecifiedCount} of {group.total} records
        </p>
      ) : null}
    </div>
  );
};
