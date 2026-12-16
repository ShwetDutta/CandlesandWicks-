import React, { useEffect, useRef, useState } from 'react';
import {
  earlyAccessCopy,
  footerCopy,
  siteMeta,
  thankYouCopy,
} from '../content/copy';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { trackEvent } from '../lib/analytics';
import { useEarlyAccessStatus } from '../lib/earlyAccessState';
import { loadGsap } from '../lib/motion';
import { buildHrefWithQuery } from '../lib/navigation';
import { useRouter } from '../lib/routerContext';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { CandleProgressMotif } from '../components/ui/CandleProgressMotif';
import { InstagramIcon, LinkedInIcon, XIcon } from '../components/ui/Icons';

const renderSocialIcon = (label: string) => {
  switch (label) {
    case 'X':
      return <XIcon className="h-4 w-4 shrink-0" />;
    case 'Instagram':
      return <InstagramIcon className="h-4 w-4 shrink-0" />;
    default:
      return <LinkedInIcon className="h-4 w-4 shrink-0" />;
  }
};

export const ThankYouPage: React.FC = () => {
  const { navigate, routeState } = useRouter();
  const prefersReduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const trackedRef = useRef(false);

  const earlyAccessStatus = useEarlyAccessStatus();
  const [forceVisible, setForceVisible] = useState(false);

  const isPreview = earlyAccessStatus === 'preview';
  const arrivedFromSubmit = routeState?.earlyAccessSubmitted === true;

  // In production: redirect to /waitlist unless state is live AND user arrived from a successful submission.
  const shouldRedirect =
    earlyAccessStatus === 'closed' || (!isPreview && !arrivedFromSubmit);

  useEffect(() => {
    if (shouldRedirect) {
      navigate('/waitlist', { replace: true });
      return;
    }

    if (earlyAccessStatus === 'checking') {
      return;
    }

    if (!trackedRef.current) {
      trackedRef.current = true;
      trackEvent('thank_you_view', { state: earlyAccessStatus });
    }

    headingRef.current?.focus();
  }, [earlyAccessStatus, navigate, shouldRedirect]);

  useEffect(() => {
    const failsafeTimer = window.setTimeout(() => {
      setForceVisible(true);
    }, 3000);

    if (prefersReduced || shouldRedirect || earlyAccessStatus === 'checking') {
      return () => window.clearTimeout(failsafeTimer);
    }

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !rootRef.current) return;
      ctx = gsap.context(() => {
        const els = gsap.utils.toArray<HTMLElement>(
          rootRef.current!.querySelectorAll('[data-ty-fade]')
        );
        if (els.length > 0) {
          gsap.from(els, {
            y: 18,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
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
  }, [earlyAccessStatus, prefersReduced, shouldRedirect]);

  if (shouldRedirect) {
    return null;
  }

  if (earlyAccessStatus === 'checking') {
    return (
      <section
        aria-busy="true"
        className="relative flex min-h-[calc(100dvh-140px)] items-center pt-[96px] pb-[var(--section-pad)]"
      >
        <Container>
          <div className="mx-auto max-w-[46rem] rounded-[4px] border border-[rgba(212,216,220,0.12)] bg-[var(--bg)]/85 p-10">
            <div className="h-6 w-40 rounded bg-[var(--surface)] animate-pulse" />
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section
      ref={rootRef}
      aria-labelledby="thank-you-heading"
      className="relative flex min-h-[calc(100dvh-140px)] items-center overflow-x-clip pt-[96px] pb-[var(--section-pad)] lg:pt-[120px]"
      style={forceVisible ? { opacity: 1 } : undefined}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.09) 0%, transparent 62%)',
        }}
      />

      <Container>
        <div className="mx-auto max-w-[46rem]">
          <div className="relative flex items-stretch gap-5">
            <div
              data-ty-fade
              className="relative flex-1 min-w-0 rounded-[4px] border border-[rgba(212,216,220,0.12)] bg-[var(--bg)]/85 cw-stage-grid p-6 sm:p-10 lg:p-12"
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

              {isPreview ? (
                <div
                  role="note"
                  className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--emerald-bright)]/45 bg-[var(--emerald-deep)]/25 px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-[var(--emerald-bright)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emerald-bright)]"
                  />
                  <span>{earlyAccessCopy.previewBanner}</span>
                </div>
              ) : null}

              <p className="type-label text-[var(--emerald-bright)] mb-3">
                {thankYouCopy.eyebrow}
              </p>

              <h1
                id="thank-you-heading"
                ref={headingRef}
                tabIndex={-1}
                className="type-display-l text-[var(--text)] mb-5 focus:outline-none"
              >
                {thankYouCopy.heading}
              </h1>

              <p className="type-body text-[var(--text-muted)] mb-8">
                {isPreview ? (
                  <>
                    <span className="font-mono text-[0.875rem] text-[var(--emerald-bright)]">
                      {thankYouCopy.previewSentence}
                    </span>{' '}
                    {thankYouCopy.followUpSentence}
                  </>
                ) : (
                  `${thankYouCopy.welcomeSentence} ${thankYouCopy.followUpSentence}`
                )}
              </p>

              {/* While you wait social links */}
              <div className="border-t border-[var(--line)] pt-6 pb-6">
                <p className="type-label text-[var(--text-dim)] mb-4">
                  {thankYouCopy.whileYouWaitTitle}
                </p>

                <div className="flex flex-wrap gap-3">
                  {footerCopy.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} (${social.handle}, opens in a new tab)`}
                      className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)]/85 px-5 py-2.5 text-[0.9375rem] font-medium text-[var(--silver-1)] transition-colors duration-200 hover:border-[var(--emerald-bright)]/50 hover:text-[var(--text)]"
                    >
                      {renderSocialIcon(social.label)}
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--line)] pt-5 flex flex-wrap items-center justify-between gap-4">
                <Button
                  to={buildHrefWithQuery('/')}
                  location="thank_you_back"
                  variant="ghost"
                  size="sm"
                  showArrow={false}
                >
                  {thankYouCopy.backLabel}
                </Button>

                <p className="type-small text-[var(--text-dim)]">
                  {siteMeta.shortDisclaimer}
                </p>
              </div>
            </div>

            <CandleProgressMotif
              stage="success"
              className="hidden sm:flex w-10 shrink-0 self-stretch py-6"
            />
          </div>
        </div>
      </Container>
    </section>
  );
};

export default ThankYouPage;
