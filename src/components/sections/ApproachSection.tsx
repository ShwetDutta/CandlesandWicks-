import React, { useEffect, useRef } from 'react';
import { approachCopy } from '../../content/copy';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';
import { Container } from '../layout/Container';
import { Card } from '../ui/Card';
import { CandleBodyIcon, WickIcon } from '../ui/Icons';
import { ClipReveal, FadeUp, RevealHeading } from '../ui/Reveal';

export const ApproachSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { ref: iconsRef, inView: iconsVisible } = useInView<HTMLDivElement>({
    threshold: 0.2,
  });
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !iconsVisible || !iconsRef.current) return;

    let cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled || !iconsRef.current) return;
      const paths = iconsRef.current.querySelectorAll<SVGGeometryElement>(
        '[data-draw-path]'
      );
      paths.forEach((p, idx) => {
        const len = p.getTotalLength ? p.getTotalLength() : 60;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(p, {
          strokeDashoffset: 0,
          duration: 0.85,
          delay: idx * 0.08,
          ease: 'power3.out',
        });
      });
    });

    return () => {
      cancelled = true;
    };
  }, [iconsVisible, prefersReduced, iconsRef]);

  return (
    <section
      id="approach"
      ref={sectionRef}
      aria-labelledby="approach-heading"
      className="below-fold relative border-t border-[var(--line)] py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="mb-14 sm:mb-20 max-w-[46rem]">
          <p className="type-label text-[var(--emerald-bright)] mb-4">
            {approachCopy.eyebrow}
          </p>
          <RevealHeading id="approach-heading" className="type-display-l text-[var(--text)]">
            {approachCopy.heading}
          </RevealHeading>
        </div>

        <div ref={iconsRef} className="relative grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-12">
          {/* Desktop thin emerald "wick" line connecting the two cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute left-1/2 top-1/2 z-0 h-[1px] w-12 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-[var(--emerald)]/40 via-[var(--emerald-bright)] to-[var(--emerald)]/40"
          >
            <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[var(--emerald-bright)] shadow-[0_0_12px_rgba(44,245,168,0.65)]" />
          </div>

          {approachCopy.cards.map((card, index) => (
            <ClipReveal key={card.id} delayMs={index * 110}>
              <Card className="h-full p-8 sm:p-11">
                <div className="flex h-full flex-col justify-between gap-10">
                  <div className="flex items-center justify-between gap-4">
                    <span className="type-label text-[var(--text-muted)]">
                      {card.label}
                    </span>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)]">
                      {card.id === 'why' ? (
                        <WickIcon className="w-8 h-8" />
                      ) : (
                        <CandleBodyIcon className="w-8 h-8" />
                      )}
                    </div>
                  </div>

                  <FadeUp delayMs={120 + index * 90}>
                    <h3 className="type-h2 text-[var(--text)] mb-4">
                      <span className={card.id === 'why' ? 'text-silver-gradient' : 'italic text-[var(--emerald-bright)]'}>
                        {card.title}
                      </span>
                    </h3>
                    <p className="type-body text-[var(--text-muted)]">{card.body}</p>
                  </FadeUp>
                </div>
              </Card>
            </ClipReveal>
          ))}
        </div>
      </Container>
    </section>
  );
};
