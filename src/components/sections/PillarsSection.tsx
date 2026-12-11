import React, { useCallback, useEffect, useRef, useState } from 'react';
import { pillarsCopy } from '../../content/copy';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';
import { Container } from '../layout/Container';
import { RevealHeading } from '../ui/Reveal';
import { StageFrame } from '../pillars/StageFrame';
import {
  AlgoVisual,
  EducationVisual,
  MacroVisual,
  PsychologyVisual,
} from '../pillars/StageVisuals';

const STAGE_META = [
  {
    caption: 'One event. Many reactions.',
    ariaSummary:
      'Conceptual diagram: an event node sends ripples across Rates, Currencies, Commodities, and Equities lanes.',
  },
  {
    caption: 'Rules first. Trades second.',
    ariaSummary:
      'Conceptual diagram: condition signal passes through a three-part risk check gate before order placement, with rejected signals marked not taken.',
  },
  {
    caption: 'Plan vs. impulse',
    ariaSummary:
      'Conceptual diagram: silver path drifts away from the dashed emerald plan line with hesitation, early exit, and rule change labels before returning to plan.',
  },
  {
    caption: 'A learning journey, not a pile of posts.',
    ariaSummary:
      'Conceptual diagram: five ascending steps progressing from basics to intermediate.',
  },
] as const;

function renderVisual(index: number, active: boolean) {
  switch (index) {
    case 0:
      return <MacroVisual active={active} />;
    case 1:
      return <AlgoVisual active={active} />;
    case 2:
      return <PsychologyVisual active={active} />;
    default:
      return <EducationVisual active={active} />;
  }
}

interface MobilePillarBlockProps {
  index: number;
  number: string;
  title: string;
  body: string;
}

const MobilePillarBlock: React.FC<MobilePillarBlockProps> = ({
  index,
  number,
  title,
  body,
}) => {
  const blockRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [inView40, setInView40] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const el = blockRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView40(entry.isIntersecting);
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReduced]);

  const meta = STAGE_META[index];

  return (
    <article
      ref={blockRef}
      className="border-t border-[var(--line)] pt-10 first:border-t-0 first:pt-0"
    >
      {/* Outlined serif numeral + serif title on same baseline row */}
      <div className="flex items-baseline gap-4 mb-4">
        <span
          aria-hidden="true"
          className="numeral-outlined shrink-0 text-[56px] leading-none"
          data-active="true"
        >
          {number}
        </span>
        <h3 className="font-serif text-[clamp(2.25rem,8vw,2.75rem)] leading-[1.04] tracking-[-0.022em] text-[var(--text)]">
          {title}
        </h3>
      </div>

      <p className="text-[17px] leading-[1.6] text-[var(--text-muted)] max-w-[38ch] mb-6">
        {body}
      </p>

      <StageFrame
        caption={meta.caption}
        aspectClass="aspect-[4/3] max-h-[260px]"
        showTryItLink={index === 2}
        ariaLabel={meta.ariaSummary}
      >
        {renderVisual(index, prefersReduced ? false : inView40)}
      </StageFrame>
    </article>
  );
};

export const PillarsSection: React.FC = () => {
  const desktopWrapRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const stRef = useRef<{ start: number; end: number } | null>(null);

  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageVisible, setStageVisible] = useState(true);

  // Desktop GSAP ScrollTrigger pinning (~240vh = 60vh per pillar)
  useEffect(() => {
    if (prefersReduced || isTouch) return;
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ ScrollTrigger }) => {
      if (cancelled || !desktopWrapRef.current) return;
      if (window.innerWidth < 1024) return;

      const trigger = ScrollTrigger.create({
        trigger: desktopWrapRef.current,
        start: 'top 64px',
        end: '+=240%',
        pin: true,
        anticipatePin: 1,
        scrub: true,
        onUpdate: (self) => {
          const next = Math.min(3, Math.max(0, Math.floor(self.progress * 4)));
          setActiveIndex((prev) => (prev === next ? prev : next));
        },
      });

      stRef.current = { start: trigger.start, end: trigger.end };
      ScrollTrigger.refresh();
      cleanup = () => {
        trigger.kill();
        stRef.current = null;
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [isTouch, prefersReduced]);

  // Pause desktop stage visuals when section is scrolled out of view
  useEffect(() => {
    const el = desktopWrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setStageVisible(entries[0].isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectPillar = useCallback(
    (index: number) => {
      setActiveIndex(index);
      const st = stRef.current;
      if (st && !prefersReduced && !isTouch && window.innerWidth >= 1024) {
        const targetScroll = st.start + (st.end - st.start) * ((index + 0.12) / 4);
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
    },
    [isTouch, prefersReduced]
  );

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % pillarsCopy.items.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + pillarsCopy.items.length) % pillarsCopy.items.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = pillarsCopy.items.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      selectPillar(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const activeMeta = STAGE_META[activeIndex];

  return (
    <section
      id="pillars"
      aria-labelledby="pillars-heading"
      className="relative border-t border-[var(--line)]"
    >
      {/* DESKTOP (1024px+ & non-reduced-motion): Pinned Editorial Index + Live 7:6 Stage */}
      <div className={prefersReduced ? 'hidden' : 'hidden lg:block'}>
        <div
          ref={desktopWrapRef}
          className="py-12 xl:py-16"
        >
          <Container>
            <div className="mb-7 max-w-[42rem]">
              <p className="type-label text-[var(--emerald-bright)] mb-2">
                {pillarsCopy.eyebrow}
              </p>
              <RevealHeading id="pillars-heading" className="type-display-l text-[var(--text)]">
                {pillarsCopy.heading}
              </RevealHeading>
            </div>

            <div className="grid grid-cols-12 items-start gap-8 xl:gap-10">
              {/* Left (cols 1-5): The Index */}
              <div
                role="tablist"
                aria-orientation="vertical"
                aria-label="What we cover"
                className="col-span-5 border-t border-[var(--line)]"
              >
                {pillarsCopy.items.map((item, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <div
                      key={item.number}
                      className="group relative border-b border-[var(--line)]"
                    >
                      {/* Emerald hover/active bottom hairline indicator */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 bottom-[-1px] h-[1px] origin-left bg-[var(--emerald-bright)] transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        }`}
                      />

                      <button
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`pillar-tab-${item.number}`}
                        aria-selected={isActive}
                        aria-controls={`pillar-panel-${item.number}`}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => selectPillar(idx)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className="w-full py-4 text-left transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-[12px] cursor-pointer"
                      >
                        <div className="flex items-baseline gap-5">
                          <span
                            data-active={isActive ? 'true' : 'false'}
                            className="numeral-outlined shrink-0 text-[clamp(3.25rem,4.2vw,4.25rem)] leading-none"
                          >
                            {item.number}
                          </span>
                          <span
                            className={`font-serif text-[clamp(2.125rem,3.4vw,3.25rem)] leading-[1.04] tracking-[-0.025em] transition-opacity duration-350 ${
                              isActive
                                ? 'opacity-100 text-[var(--text)]'
                                : 'opacity-45 text-[var(--text)] group-hover:opacity-75'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>

                        {/* Animated height open for active description only */}
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isActive
                              ? 'grid-rows-[1fr] opacity-100 pt-2.5'
                              : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden pl-[calc(3.25rem+1.25rem)] xl:pl-[calc(4.25rem+1.25rem)]">
                            <p className="font-sans text-[17px] leading-[1.52] text-[var(--text-muted)] max-w-[36ch]">
                              {item.body}
                            </p>
                          </div>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Right (cols 6-12): Live 7:6 Architectural Stage */}
              <div className="col-span-7 flex justify-end">
                <div className="w-full max-w-[580px]">
                  <StageFrame
                  id={`pillar-panel-${pillarsCopy.items[activeIndex].number}`}
                  role="tabpanel"
                  ariaLabelledBy={`pillar-tab-${pillarsCopy.items[activeIndex].number}`}
                  ariaLabel={activeMeta.ariaSummary}
                  caption={activeMeta.caption}
                  showTryItLink={activeIndex === 2}
                >
                  <div className="relative h-full w-full">
                    {pillarsCopy.items.map((item, idx) => {
                      const isActive = activeIndex === idx;
                      const isBefore = idx < activeIndex;
                      return (
                        <div
                          key={item.number}
                          aria-hidden={!isActive}
                          className="absolute inset-0 transition-[clip-path,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          style={{
                            clipPath: isActive
                              ? 'inset(0% 0% 0% 0%)'
                              : isBefore
                                ? 'inset(0% 0% 100% 0%)'
                                : 'inset(100% 0% 0% 0%)',
                            opacity: isActive ? 1 : 0,
                            pointerEvents: isActive ? 'auto' : 'none',
                          }}
                        >
                          {renderVisual(idx, isActive && stageVisible)}
                        </div>
                      );
                    })}
                  </div>
                  </StageFrame>
                </div>
              </div>
            </div>
          </Container>
        </div>
      </div>

      {/* MOBILE (< 1024px) AND REDUCED MOTION (all screens): Stacked Hairline Blocks */}
      <div className={`${prefersReduced ? 'block' : 'lg:hidden'} cw-section`}>
        <Container>
          <div className="mb-12 max-w-[42rem]">
            <p className="type-label text-[var(--emerald-bright)] mb-3">
              {pillarsCopy.eyebrow}
            </p>
            <h2
              id={prefersReduced ? 'pillars-heading' : 'pillars-heading-mobile'}
              className="type-display-l text-[var(--text)]"
            >
              {pillarsCopy.heading}
            </h2>
          </div>

          <div className="flex flex-col gap-16 sm:gap-20">
            {pillarsCopy.items.map((item, idx) => (
              <MobilePillarBlock
                key={item.number}
                index={idx}
                number={item.number}
                title={item.title}
                body={item.body}
              />
            ))}
          </div>
        </Container>
      </div>
    </section>
  );
};
