import React from 'react';
import { approachCopy } from '../../content/copy';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Container } from '../layout/Container';
import { FadeUp, RevealHeading } from '../ui/Reveal';

export const ApproachSection: React.FC = () => {
  const { ref: splitRef, inView } = useInView<HTMLDivElement>({ threshold: 0.08 });
  const prefersReduced = useReducedMotion();

  const whyCard = approachCopy.cards[0];
  const disciplineCard = approachCopy.cards[1];

  return (
    <section
      id="approach"
      aria-labelledby="approach-heading"
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="mb-12 sm:mb-16 max-w-[46rem]">
          <p className="type-label text-[var(--emerald-bright)] mb-3">
            {approachCopy.eyebrow}
          </p>
          <RevealHeading id="approach-heading" className="type-display-l text-[var(--text)]">
            {approachCopy.heading}
          </RevealHeading>
        </div>

        {/* Split editorial composition: no boxes, no icon tiles, divided by vertical emerald wick line */}
        <div
          ref={splitRef}
          className="relative grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-0 border-t border-[var(--line)] pt-10 sm:pt-14"
        >
          {/* Left: Giant serif "The Why" */}
          <div className="lg:col-span-5 lg:pr-10">
            <p className="type-label text-[var(--text-dim)] mb-4">
              {whyCard.label}
            </p>
            <h3 className="font-serif text-[clamp(2.5rem,4.8vw,4.1rem)] leading-[1.0] tracking-[-0.025em] mb-5">
              <span className="text-silver-gradient">{whyCard.title}</span>
            </h3>
            <FadeUp delayMs={80}>
              <p className="type-body text-[var(--text-muted)]">{whyCard.body}</p>
            </FadeUp>
          </div>

          {/* Center: Vertical emerald wick divider (desktop) / Horizontal emerald wick (mobile) */}
          <div
            aria-hidden="true"
            className="hidden lg:flex lg:col-span-2 items-stretch justify-center py-1"
          >
            <div className="relative flex flex-col items-center">
              <span
                className="block w-[1px] flex-1 origin-top bg-gradient-to-b from-[var(--silver-2)]/40 via-[var(--emerald-bright)] to-[var(--silver-2)]/20"
                style={
                  prefersReduced
                    ? undefined
                    : {
                        transform: inView ? 'scaleY(1)' : 'scaleY(0)',
                        transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }
                }
              />
              <span
                className="absolute top-1/2 -translate-y-1/2 h-2.5 w-2.5 rotate-45 bg-[var(--emerald-bright)] shadow-[0_0_12px_rgba(44,245,168,0.65)]"
                style={
                  prefersReduced
                    ? undefined
                    : {
                        opacity: inView ? 1 : 0,
                        transition: 'opacity 500ms ease 400ms',
                      }
                }
              />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="lg:hidden h-[1px] w-full bg-gradient-to-r from-[var(--emerald-bright)]/60 via-[var(--line)] to-transparent"
          />

          {/* Right: Giant serif "The Discipline" */}
          <div className="lg:col-span-5 lg:pl-10">
            <p className="type-label text-[var(--text-dim)] mb-4">
              {disciplineCard.label}
            </p>
            <h3 className="font-serif italic text-[clamp(2.5rem,4.8vw,4.1rem)] leading-[1.0] tracking-[-0.025em] text-[var(--emerald-bright)] mb-5">
              {disciplineCard.title}
            </h3>
            <FadeUp delayMs={140}>
              <p className="type-body text-[var(--text-muted)]">{disciplineCard.body}</p>
            </FadeUp>
          </div>
        </div>
      </Container>
    </section>
  );
};
