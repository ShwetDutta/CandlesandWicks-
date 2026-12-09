import React, { useEffect, useRef, useState } from 'react';
import { processCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';
import { Container } from '../layout/Container';
import { FadeUp, RevealHeading } from '../ui/Reveal';

export const ProcessSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number>(
    prefersReduced ? processCopy.steps.length - 1 : -1
  );

  useEffect(() => {
    if (prefersReduced) {
      return;
    }

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !timelineRef.current || !lineRef.current) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timelineRef.current,
              start: 'top 70%',
              end: 'bottom 68%',
              scrub: 0.4,
            },
          }
        );

        stepRefs.current.forEach((el, idx) => {
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 68%',
            onEnter: () => setActiveIndex((prev) => Math.max(prev, idx)),
            onLeaveBack: () => setActiveIndex((prev) => Math.min(prev, idx - 1)),
          });
        });
      }, timelineRef);

      ScrollTrigger.refresh();
      cleanup = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [prefersReduced]);

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="below-fold relative border-t border-[var(--line)] py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <p className="type-label text-[var(--emerald-bright)] mb-4">
              {processCopy.eyebrow}
            </p>
            <RevealHeading id="process-heading" className="type-display-l text-[var(--text)] mb-6">
              {processCopy.heading}
            </RevealHeading>
            <FadeUp>
              <p className="type-body text-[var(--text-muted)]">
                {processCopy.closingLine}
              </p>
            </FadeUp>
          </div>

          <div ref={timelineRef} className="relative lg:col-span-6 lg:col-start-7 pl-9 sm:pl-12">
            {/* Static track */}
            <div
              aria-hidden="true"
              className="absolute bottom-3 left-[11px] top-3 w-[1px] bg-[var(--line)]"
            />
            {/* Scroll-drawn emerald progress line */}
            <div
              ref={lineRef}
              aria-hidden="true"
              className="absolute bottom-3 left-[11px] top-3 w-[1px] origin-top bg-gradient-to-b from-[var(--emerald-bright)] via-[var(--emerald)] to-[var(--emerald-bright)] will-change-transform"
              style={prefersReduced ? { transform: 'scaleY(1)' } : { transform: 'scaleY(0)' }}
            />

            <ol className="flex flex-col gap-10 sm:gap-12">
              {processCopy.steps.map((item, idx) => {
                const isLit = prefersReduced || activeIndex >= idx;
                return (
                  <li
                    key={item.step}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    className="relative"
                  >
                    {/* Node indicator */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-9 sm:-left-12 top-1.5 flex h-[23px] w-[23px] items-center justify-center rounded-full border transition-all duration-300 ${
                        isLit
                          ? 'border-[var(--emerald-bright)] bg-[var(--emerald-deep)] shadow-[0_0_16px_rgba(44,245,168,0.45)]'
                          : 'border-[var(--line-strong)] bg-[var(--bg)]'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                          isLit ? 'bg-[var(--emerald-bright)]' : 'bg-[var(--text-dim)]'
                        }`}
                      />
                    </span>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-baseline gap-3">
                        <span
                          className={`type-label transition-colors duration-300 ${
                            isLit ? 'text-[var(--emerald-bright)]' : 'text-[var(--text-dim)]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <h3 className="type-h3 text-[var(--text)]">{item.title}</h3>
                      </div>
                      <p className="type-body text-[var(--text-muted)]">{item.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
};
