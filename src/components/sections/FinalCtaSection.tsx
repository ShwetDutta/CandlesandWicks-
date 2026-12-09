import React from 'react';
import { finalCtaCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { buildWaitlistHref } from '../../lib/navigation';
import { Container } from '../layout/Container';
import { Button } from '../ui/Button';
import { FadeUp, RevealHeading } from '../ui/Reveal';

export const FinalCtaSection: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="final-cta"
      aria-labelledby="final-cta-heading"
      className="below-fold relative overflow-hidden border-t border-[var(--line)] py-[clamp(112px,16vw,220px)]"
    >
      {/* Slow emerald gradient bloom */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full ${
          prefersReduced ? '' : 'ambient-drift'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(44, 245, 168, 0.12) 0%, rgba(11, 59, 46, 0.08) 45%, transparent 72%)',
        }}
      />

      <Container className="relative z-10">
        <div className="mx-auto flex max-w-[54rem] flex-col items-center text-center">
          {/* Small candle motif */}
          <div aria-hidden="true" className="mb-8 flex flex-col items-center">
            <span className="block h-8 w-[1.5px] bg-gradient-to-b from-transparent to-[var(--silver-2)]" />
            <span
              className="block h-10 w-4 rounded-[4px] border border-[var(--emerald-bright)]/50 shadow-[0_0_24px_rgba(44,245,168,0.3)]"
              style={{
                background:
                  'linear-gradient(180deg, var(--emerald-bright) 0%, var(--emerald) 55%, var(--emerald-deep) 100%)',
              }}
            />
            <span className="block h-6 w-[1.5px] bg-gradient-to-b from-[var(--silver-2)] to-transparent" />
          </div>

          <RevealHeading id="final-cta-heading" className="type-display-xl text-[var(--text)]">
            {finalCtaCopy.headlinePrefix}
            <em className="italic text-[var(--emerald-bright)]">
              {finalCtaCopy.headlineEmphasis}
            </em>
          </RevealHeading>

          <FadeUp delayMs={100} className="mt-6">
            <p className="type-body text-[var(--text-muted)]">{finalCtaCopy.subtext}</p>
          </FadeUp>

          <FadeUp delayMs={180} className="mt-9">
            <Button to={buildWaitlistHref()} location="final_cta" size="lg">
              {finalCtaCopy.cta}
            </Button>
          </FadeUp>
        </div>
      </Container>
    </section>
  );
};
