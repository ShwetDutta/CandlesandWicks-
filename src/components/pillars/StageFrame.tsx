import React from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { scrollToAnchor } from '../../lib/navigation';

interface StageFrameProps {
  caption: string;
  aspectClass?: string;
  showTryItLink?: boolean;
  ariaLabel?: string;
  role?: string;
  id?: string;
  ariaLabelledBy?: string;
  children: React.ReactNode;
}

export const StageFrame: React.FC<StageFrameProps> = ({
  caption,
  aspectClass = 'aspect-[7/6]',
  showTryItLink = false,
  ariaLabel,
  role,
  id,
  ariaLabelledBy,
  children,
}) => {
  const prefersReduced = useReducedMotion();

  const handleTryIt = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToAnchor('#psychology', prefersReduced);
  };

  return (
    <div
      id={id}
      role={role}
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      className="flex flex-col"
    >
      {/* Transparent 7:6 / 4:3 frame with 4px radius, 5% grid, 12% hairline border, 30% corner crop marks */}
      <div
        className={`relative w-full overflow-hidden rounded-[4px] border border-[rgba(212,216,220,0.12)] cw-stage-grid ${aspectClass}`}
      >
        {/* Corner crop marks (silver at 30%) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2 top-2 z-20 h-3 w-3 border-l border-t border-[rgba(212,216,220,0.30)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-2 z-20 h-3 w-3 border-r border-t border-[rgba(212,216,220,0.30)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2 z-20 h-3 w-3 border-b border-l border-[rgba(212,216,220,0.30)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 z-20 h-3 w-3 border-b border-r border-[rgba(212,216,220,0.30)]"
        />

        {children}
      </div>

      {/* Caption + optional "Try it yourself" anchor */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-dim)]">
          {caption}
        </p>

        {showTryItLink && (
          <a
            href="#psychology"
            onClick={handleTryIt}
            className="inline-flex min-h-[48px] items-center font-mono text-[11px] uppercase tracking-[0.13em] text-[var(--emerald-bright)] underline-offset-4 hover:underline"
          >
            Try it yourself →
          </a>
        )}
      </div>
    </div>
  );
};
