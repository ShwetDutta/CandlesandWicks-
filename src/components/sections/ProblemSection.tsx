import React, { useEffect, useMemo, useRef } from 'react';
import { problemCopy } from '../../content/copy';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap, splitWords } from '../../lib/motion';
import { Container } from '../layout/Container';

export const ProblemSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();

  const words = useMemo(() => splitWords(problemCopy.statement), []);

  useEffect(() => {
    if (prefersReduced) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !sectionRef.current) return;

      const targets = wordRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );
      if (targets.length === 0) return;

      const ctx = gsap.context(() => {
        const shouldPin = !isTouch && window.innerWidth >= 1024;

        gsap.fromTo(
          targets,
          { color: '#626C77' },
          {
            color: '#E6EAEE',
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: shouldPin ? 'top 15%' : 'top 72%',
              end: shouldPin ? '+=75%' : 'bottom 62%',
              scrub: 0.5,
              pin: shouldPin,
              anticipatePin: shouldPin ? 1 : 0,
            },
          }
        );
      }, sectionRef);

      ScrollTrigger.refresh();
      cleanup = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [isTouch, prefersReduced]);

  return (
    <section
      id="problem"
      ref={sectionRef}
      aria-labelledby="problem-heading"
      className="relative py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="max-w-[66rem]">
          <p
            id="problem-heading"
            className="type-label text-[var(--emerald-bright)] mb-8"
          >
            {problemCopy.eyebrow}
          </p>

          <p className="font-serif text-[clamp(1.85rem,4.4vw,3.85rem)] leading-[1.16] tracking-[-0.018em]">
            {words.map((word, index) => (
              <React.Fragment key={`${word}-${index}`}>
                <span
                  ref={(el) => {
                    wordRefs.current[index] = el;
                  }}
                  style={{ color: prefersReduced ? 'var(--text)' : 'var(--text-dim)' }}
                >
                  {word}
                </span>
                {index < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </p>
        </div>
      </Container>
    </section>
  );
};
