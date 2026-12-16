import React, { useEffect, useRef, useState } from 'react';
import { earlyAccessCopy } from '../content/copy';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { trackEvent } from '../lib/analytics';
import { useEarlyAccessStatus } from '../lib/earlyAccessState';
import { loadGsap } from '../lib/motion';
import { Container } from '../components/layout/Container';
import { CandleProgressMotif } from '../components/ui/CandleProgressMotif';
import { EarlyAccessClosedPanel } from '../components/ui/EarlyAccessClosedPanel';
import { EarlyAccessForm, type FormStage } from '../components/ui/EarlyAccessForm';

export const WaitlistPage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const trackedRef = useRef(false);

  const earlyAccessStatus = useEarlyAccessStatus();
  const [formStage, setFormStage] = useState<FormStage>('step1');
  const [forceVisible, setForceVisible] = useState(false);

  useEffect(() => {
    if (earlyAccessStatus === 'checking') return;
    if (!trackedRef.current) {
      trackedRef.current = true;
      if (earlyAccessStatus === 'closed') {
        trackEvent('early_access_closed_view', { state: 'closed' });
      } else {
        trackEvent('early_access_view', { state: earlyAccessStatus });
      }
    }
  }, [earlyAccessStatus]);

  // CSS-visible-by-default GSAP reveals with a 3-second failsafe
  useEffect(() => {
    const failsafeTimer = window.setTimeout(() => {
      setForceVisible(true);
    }, 3000);

    if (prefersReduced) {
      return () => window.clearTimeout(failsafeTimer);
    }

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !rootRef.current) return;
      ctx = gsap.context(() => {
        const headingLines = gsap.utils.toArray<HTMLElement>(
          rootRef.current!.querySelectorAll('[data-ea-mask]')
        );
        const fadeItems = gsap.utils.toArray<HTMLElement>(
          rootRef.current!.querySelectorAll('[data-ea-fade]')
        );
        const listItems = gsap.utils.toArray<HTMLElement>(
          rootRef.current!.querySelectorAll('[data-ea-list-item]')
        );

        if (headingLines.length > 0) {
          gsap.from(headingLines, {
            yPercent: 108,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform',
          });
        }

        if (fadeItems.length > 0) {
          gsap.from(fadeItems, {
            y: 18,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }

        if (listItems.length > 0) {
          gsap.from(listItems, {
            y: 14,
            opacity: 0,
            duration: 0.6,
            stagger: 0.07,
            delay: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }
      }, rootRef);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      ctx?.revert();
    };
  }, [prefersReduced]);

  const motifStage =
    earlyAccessStatus === 'closed' || earlyAccessStatus === 'checking'
      ? 'closed'
      : formStage;

  return (
    <section
      ref={rootRef}
      aria-labelledby="early-access-heading"
      className="relative min-h-[calc(100dvh-140px)] overflow-x-clip pt-[92px] pb-[var(--section-pad)] lg:pt-[118px]"
      style={forceVisible ? { opacity: 1 } : undefined}
    >
      {/* Subtle emerald ambient radial glow (static under reduced motion) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-20 right-[-10%] h-[520px] w-[520px] rounded-full opacity-70 ${
          prefersReduced ? '' : 'ambient-drift'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.09) 0%, transparent 65%)',
        }}
      />

      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:gap-y-10">
          {/* Block A: Header (col 1-6 row 1 on desktop, first on mobile) */}
          <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1">
            <p
              data-ea-fade
              className="type-label text-[var(--emerald-bright)] mb-3"
              style={forceVisible ? { opacity: 1, transform: 'none' } : undefined}
            >
              {earlyAccessCopy.eyebrow}
            </p>

            <div className="overflow-hidden mb-3 lg:mb-5">
              <h1
                id="early-access-heading"
                data-ea-mask
                className="type-display-l text-[var(--text)]"
                style={forceVisible ? { transform: 'none' } : undefined}
              >
                Request <span className="italic text-[var(--emerald-bright)]">early access.</span>
              </h1>
            </div>

            {/* Concise 1-line subhead on mobile so Step 1 sits above the fold at 390x844 */}
            <p
              data-ea-fade
              className="type-body text-[var(--text-muted)] lg:hidden"
              style={forceVisible ? { opacity: 1, transform: 'none' } : undefined}
            >
              {earlyAccessCopy.mobileSubhead}
            </p>

            {/* Full editorial subhead on desktop */}
            <p
              data-ea-fade
              className="hidden lg:block type-body text-[var(--text-muted)]"
              style={forceVisible ? { opacity: 1, transform: 'none' } : undefined}
            >
              {earlyAccessCopy.desktopSubhead}
            </p>
          </div>

          {/* Block B: Right Column Frame + Candle Progress Motif (cols 7-12 on desktop, second on mobile) */}
          <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2">
            <div className="relative flex items-stretch gap-4 sm:gap-5">
              {/* Slow radial glow behind frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 -z-10"
                style={{
                  background:
                    'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.09) 0%, transparent 70%)',
                }}
              />

              {/* Architectural frame: hairline border, max 4px radius, corner ticks, 5% grid, neutral charcoal */}
              <div
                data-ea-fade
                className="relative flex-1 min-w-0 rounded-[4px] border border-[rgba(212,216,220,0.12)] bg-[var(--bg)]/85 cw-stage-grid p-5 sm:p-8 lg:p-9"
                style={forceVisible ? { opacity: 1, transform: 'none' } : undefined}
              >
                {/* Silver corner crop-mark ticks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-[rgba(212,216,220,0.30)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-2.5 h-3 w-3 border-r border-t border-[rgba(212,216,220,0.30)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[rgba(212,216,220,0.30)]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[rgba(212,216,220,0.30)]"
                />

                {earlyAccessStatus === 'checking' ? (
                  <div
                    aria-busy="true"
                    aria-label="Checking availability"
                    className="space-y-6 py-4"
                  >
                    <div className="h-3 w-28 rounded bg-[var(--surface)] animate-pulse" />
                    <div className="h-9 w-3/4 rounded bg-[var(--surface)] animate-pulse" />
                    <div className="h-4 w-full rounded bg-[var(--surface)] animate-pulse" />
                    <div className="h-12 w-full rounded bg-[var(--surface)] animate-pulse" />
                  </div>
                ) : earlyAccessStatus === 'closed' ? (
                  <EarlyAccessClosedPanel />
                ) : (
                  <EarlyAccessForm
                    state={earlyAccessStatus}
                    stage={formStage}
                    onStageChange={setFormStage}
                  />
                )}
              </div>

              {/* Tall thin candle motif beside the form acting as visual & progress indicator */}
              <CandleProgressMotif
                stage={motifStage}
                className="hidden sm:flex w-10 shrink-0 self-stretch py-6"
              />
            </div>
          </div>

          {/* Block C: Ruled "What you get" list + "What this isn't" (col 1-6 row 2 on desktop, below form on mobile) */}
          <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 pt-2 lg:pt-0">
            <h2
              data-ea-fade
              className="type-label text-[var(--silver-2)] mb-4"
              style={forceVisible ? { opacity: 1, transform: 'none' } : undefined}
            >
              {earlyAccessCopy.whatYouGetTitle}
            </h2>

            <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {earlyAccessCopy.whatYouGet.map((item) => (
                <li
                  key={item}
                  data-ea-list-item
                  className="flex items-start gap-3.5 py-4"
                  style={forceVisible ? { opacity: 1, transform: 'none' } : undefined}
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-[var(--emerald-bright)]"
                  />
                  <span className="type-body text-[var(--text-muted)]">{item}</span>
                </li>
              ))}
            </ul>

            <p
              data-ea-fade
              className="mt-5 type-small text-[var(--text-dim)]"
              style={forceVisible ? { opacity: 1, transform: 'none' } : undefined}
            >
              {earlyAccessCopy.whatThisIsnt}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default WaitlistPage;
