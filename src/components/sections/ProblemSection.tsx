import React, { useEffect, useMemo, useRef } from 'react';
import { problemCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap, splitWords } from '../../lib/motion';
import { Container } from '../layout/Container';

export const ProblemSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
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
        gsap.fromTo(
          targets,
          { color: '#626C77' },
          {
            color: '#E6EAEE',
            stagger: 0.06,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              end: 'bottom 52%',
              scrub: 0.4,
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
  }, [prefersReduced]);

  return (
    <section
      id="problem"
      ref={sectionRef}
      aria-labelledby="problem-heading"
      className="cw-section relative"
    >
      <Container>
        <div className="max-w-[58rem]">
          <p
            id="problem-heading"
            className="type-label text-[var(--emerald-bright)] mb-5"
          >
            {problemCopy.eyebrow}
          </p>

          <p className="font-serif text-[clamp(1.625rem,3.1vw,2.65rem)] leading-[1.24] tracking-[-0.018em]">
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
