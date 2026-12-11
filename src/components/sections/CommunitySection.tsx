import React, { useCallback, useEffect, useRef, useState } from 'react';
import { communityCopy, siteMeta } from '../../content/copy';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';
import { buildEarlyAccessHref } from '../../lib/navigation';
import { Container } from '../layout/Container';
import { CommunityAmbient } from '../community/CommunityAmbient';
import {
  BanterScene,
  KnowledgeScene,
  NewsroomScene,
  TechnicalScene,
  ToolsScene,
} from '../community/StageScenes';
import { Button } from '../ui/Button';
import { Pill } from '../ui/Pill';

function renderScene(index: number, active: boolean) {
  switch (index) {
    case 0:
      return <NewsroomScene active={active} />;
    case 1:
      return <KnowledgeScene active={active} />;
    case 2:
      return <TechnicalScene active={active} />;
    case 3:
      return <ToolsScene active={active} />;
    default:
      return <BanterScene active={active} />;
  }
}

interface MobileStationBlockProps {
  index: number;
  number: string;
  name: string;
  description: string;
  caption: string;
}

const MobileStationBlock: React.FC<MobileStationBlockProps> = ({
  index,
  number,
  name,
  description,
  caption,
}) => {
  const blockRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [sceneInView, setSceneInView] = useState(false);
  const [nodeLit, setNodeLit] = useState(false);

  // 40% threshold for scene animation playback; 50% threshold for vertical path node fill
  useEffect(() => {
    if (prefersReduced) return;
    const el = blockRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const sceneObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setSceneInView(entries[0].isIntersecting);
      },
      { threshold: 0.4 }
    );
    const nodeObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setNodeLit(true);
      },
      { threshold: 0.5 }
    );

    sceneObserver.observe(el);
    nodeObserver.observe(el);
    return () => {
      sceneObserver.disconnect();
      nodeObserver.disconnect();
    };
  }, [prefersReduced]);

  const isLit = prefersReduced || nodeLit;

  return (
    <article
      ref={blockRef}
      className="relative flex items-start gap-4 sm:gap-5 border-t border-[var(--line)] pt-8 first:border-t-0 first:pt-0"
    >
      {/* Left vertical path node aligned to the rail line */}
      <span
        aria-hidden="true"
        className={`relative z-10 mt-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
          isLit
            ? 'border-[var(--emerald-bright)] bg-[var(--emerald-deep)] shadow-[0_0_14px_rgba(44,245,168,0.45)]'
            : 'border-[var(--line-strong)] bg-[var(--bg)]'
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full transition-colors duration-300 ${
            isLit ? 'bg-[var(--emerald-bright)]' : 'bg-[var(--text-dim)]'
          }`}
        />
      </span>

      <div className="min-w-0 flex-1">
        {/* Mono number + Serif channel name on one row */}
        <div className="flex items-baseline gap-3 mb-2">
          <span className="type-label text-[var(--emerald-bright)]">{number}</span>
          <h3 className="type-h2 text-[var(--text)]">{name}</h3>
        </div>

        <p className="text-[16px] sm:text-[17px] leading-[1.58] text-[var(--text-muted)] mb-5 max-w-[42ch]">
          {description}
        </p>

        {/* 4:3 (max-height 240px) architectural stage frame — visible by default */}
        <div className="flex flex-col">
          <div className="relative aspect-[4/3] max-h-[240px] w-full overflow-hidden rounded-[4px] border border-[rgba(212,216,220,0.12)] bg-[var(--bg)]/85 cw-stage-grid">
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
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.08) 0%, transparent 70%)',
              }}
            />
            <div className="relative z-10 h-full w-full">
              {renderScene(index, prefersReduced ? false : sceneInView)}
            </div>
          </div>
          <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-dim)]">
            {caption}
          </p>
        </div>
      </div>
    </article>
  );
};

export const CommunitySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopPinRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const stRef = useRef<{ start: number; end: number } | null>(null);

  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [stageInView, setStageInView] = useState(true);
  const [forceVisible, setForceVisible] = useState(false);

  // 3-second failsafe ensuring content is never stuck hidden if animation init is blocked
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setForceVisible(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  // Desktop GSAP ScrollTrigger pinning (~300vh) on fine-pointer desktops when motion allowed
  useEffect(() => {
    if (prefersReduced || isTouch) return;
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    loadGsap().then(({ ScrollTrigger }) => {
      if (cancelled || !desktopPinRef.current) return;
      if (window.innerWidth < 1024) return;

      const trigger = ScrollTrigger.create({
        trigger: desktopPinRef.current,
        start: 'top 56px',
        end: '+=300%',
        pin: true,
        anticipatePin: 1,
        scrub: true,
        onUpdate: (self) => {
          const next = Math.min(4, Math.max(0, Math.floor(self.progress * 5)));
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

  // Pause desktop scene animations when scrolled off-screen
  useEffect(() => {
    const el = desktopPinRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setStageInView(entries[0].isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectStation = useCallback(
    (idx: number) => {
      setActiveIndex(idx);
      const st = stRef.current;
      if (st && !prefersReduced && !isTouch && window.innerWidth >= 1024) {
        const targetScroll = st.start + (st.end - st.start) * ((idx + 0.1) / 5);
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
    },
    [isTouch, prefersReduced]
  );

  const handleStationKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    const count = communityCopy.channels.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % count;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + count) % count;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = count - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      selectStation(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  // Pointer parallax (±8px) over the desktop stage
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || isTouch || !parallaxRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    parallaxRef.current.style.transform = `translate3d(${(nx * 8).toFixed(1)}px, ${(
      ny * 8
    ).toFixed(1)}px, 0)`;
  };

  const handleStageMouseLeave = () => {
    if (parallaxRef.current) {
      parallaxRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  const activeChannel = communityCopy.channels[activeIndex];
  const progressRatio = activeIndex / (communityCopy.channels.length - 1);

  return (
    <section
      id="community"
      ref={sectionRef}
      aria-labelledby="community-heading"
      className="relative border-t border-[var(--line)] overflow-x-clip"
      style={forceVisible ? { opacity: 1 } : undefined}
    >
      {/* Ambient layer behind everything */}
      <CommunityAmbient sectionRef={sectionRef} />

      {/* ====================================================================
          DESKTOP (1024px+ and motion allowed): Pinned Journey Stage & Rail
          Always mounted inside outer wrapper so GSAP pin-spacer never collides
          with React unmount when prefers-reduced-motion changes dynamically.
         ==================================================================== */}
      <div className={prefersReduced ? 'hidden' : 'hidden lg:block'}>
        <div
          ref={desktopPinRef}
          className="relative z-10 py-6 xl:py-8"
        >
          <Container>
            {/* Top header: Left label/heading/subhead, right-aligned chip on subhead row */}
            <div className="mb-4">
              <p className="type-label text-[var(--emerald-bright)] mb-1.5">
                {communityCopy.eyebrow}
              </p>
              <h2
                id="community-heading"
                className="type-display-l text-[var(--text)] mb-2"
              >
                {communityCopy.heading}
              </h2>
              <div className="flex items-end justify-between gap-6">
                <p className="type-body text-[var(--text-muted)] max-w-[46rem]">
                  {communityCopy.subhead}
                </p>
                <div className="shrink-0">
                  <Pill accent>{communityCopy.previewChip}</Pill>
                </div>
              </div>
            </div>

            {/* Middle: Full container width STAGE (~21:9, min-height 420px) */}
            <div
              id={`community-panel-${activeChannel.id}`}
              role="tabpanel"
              aria-labelledby={`community-tab-${activeChannel.id}`}
              aria-label={`${activeChannel.name}: ${activeChannel.description}`}
              data-cursor-label="Explore"
              onMouseMove={handleStageMouseMove}
              onMouseLeave={handleStageMouseLeave}
              className="relative aspect-[21/9] min-h-[420px] max-h-[420px] w-full overflow-hidden rounded-[4px] border border-[rgba(212,216,220,0.12)] bg-[var(--bg)]/85 cw-stage-grid"
            >
              {/* Silver corner crop marks (30%) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-2.5 z-20 h-3 w-3 border-l border-t border-[rgba(212,216,220,0.30)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-2.5 z-20 h-3 w-3 border-r border-t border-[rgba(212,216,220,0.30)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 h-3 w-3 border-b border-l border-[rgba(212,216,220,0.30)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 h-3 w-3 border-b border-r border-[rgba(212,216,220,0.30)]"
              />

              {/* Soft emerald radial glow behind active scene */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.09) 0%, transparent 66%)',
                }}
              />

              {/* Pointer parallax layer + 700ms expo-out scene wipe transitions */}
              <div
                ref={parallaxRef}
                className="relative z-10 h-full w-full transition-transform duration-300 ease-out will-change-transform"
              >
                {communityCopy.channels.map((channel, idx) => {
                  const isActive = idx === activeIndex;
                  const isBefore = idx < activeIndex;
                  return (
                    <div
                      key={channel.id}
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
                      {renderScene(idx, isActive && stageInView)}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Under stage: illustrative note + active stage caption */}
            <div className="mt-2.5 flex items-center justify-between gap-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
                {communityCopy.illustrativeNote}
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--emerald-bright)]">
                {activeChannel.caption}
              </p>
            </div>

            {/* JOURNEY RAIL: Horizontal hairline path + 5 stations */}
            <div className="relative mt-4">
              {/* Connecting path across station centers (10% to 90% of 5-col grid) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[10%] right-[10%] top-[10px] h-[1px] bg-[var(--line-strong)]"
              >
                {/* Completed emerald segments */}
                <div
                  className="h-full w-full origin-left bg-[var(--emerald-bright)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `scaleX(${progressRatio})` }}
                />
                {/* Travelling emerald pulse along path */}
                <span
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[var(--emerald-bright)] shadow-[0_0_12px_rgba(44,245,168,0.8)] transition-[left] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ left: `${progressRatio * 100}%` }}
                />
              </div>

              <div
                role="tablist"
                aria-label="Community stations"
                className="grid grid-cols-5 gap-2"
              >
                {communityCopy.channels.map((channel, idx) => {
                  const isActive = idx === activeIndex;
                  const isDone = idx <= activeIndex;
                  return (
                    <button
                      key={channel.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`community-tab-${channel.id}`}
                      aria-selected={isActive}
                      aria-controls={`community-panel-${channel.id}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectStation(idx)}
                      onKeyDown={(e) => handleStationKeyDown(e, idx)}
                      className={`group relative z-10 flex min-h-[48px] flex-col items-center gap-1.5 pt-0 pb-1 text-center transition-opacity duration-300 cursor-pointer ${
                        isActive ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                      }`}
                    >
                      {/* Station node */}
                      <span className="relative flex h-5 w-5 items-center justify-center">
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full border border-[var(--emerald-bright)]/60 animate-ping"
                          />
                        )}
                        <span
                          className={`relative h-3 w-3 rounded-full border transition-colors duration-300 ${
                            isActive
                              ? 'border-[var(--emerald-bright)] bg-[var(--emerald-bright)] shadow-[0_0_12px_rgba(44,245,168,0.65)]'
                              : isDone
                                ? 'border-[var(--emerald-bright)] bg-[var(--emerald-deep)]'
                                : 'border-[var(--silver-2)]/60 bg-[var(--bg)]'
                          }`}
                        />
                      </span>

                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--emerald-bright)]">
                        {channel.number}
                      </span>
                      <span className="font-serif text-[1.0625rem] xl:text-[1.2rem] leading-[1.12] text-[var(--text)]">
                        {channel.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active station description centered below rail */}
              <p className="mt-2.5 text-center font-sans text-[16px] leading-[1.45] text-[var(--text-muted)]">
                {activeChannel.description}
              </p>
            </div>

            {/* CTA */}
            <div className="mt-4 flex flex-col items-center gap-1.5">
              <Button to={buildEarlyAccessHref()} location="community_journey" size="md">
                {communityCopy.cta}
              </Button>
              <p className="font-mono text-[12px] text-[var(--text-dim)]">
                {siteMeta.noPaymentMicrocopy}
              </p>
            </div>
          </Container>
        </div>
      </div>

      {/* ====================================================================
          MOBILE (< 1024px) AND REDUCED MOTION (all screens): Vertical 5-Block Stack
         ==================================================================== */}
      <div className={`relative z-10 ${prefersReduced ? 'block' : 'lg:hidden'} cw-section`}>
        <Container>
          <div className="mb-8 flex flex-col gap-4 max-w-[44rem]">
            <p className="type-label text-[var(--emerald-bright)]">
              {communityCopy.eyebrow}
            </p>
            <h2
              id={prefersReduced ? 'community-heading' : 'community-heading-mobile'}
              className="type-display-l text-[var(--text)]"
            >
              {communityCopy.heading}
            </h2>
            <p className="type-body text-[var(--text-muted)]">{communityCopy.subhead}</p>
            <div className="pt-1">
              <Pill accent>{communityCopy.previewChip}</Pill>
            </div>
          </div>

          {/* Vertical path along left edge + 5 stacked blocks */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 left-[11.5px] top-4 w-[1px] bg-[var(--line-strong)]"
            />
            <div className="flex flex-col gap-10">
              {communityCopy.channels.map((channel, idx) => (
                <MobileStationBlock
                  key={channel.id}
                  index={idx}
                  number={channel.number}
                  name={channel.name}
                  description={channel.description}
                  caption={channel.caption}
                />
              ))}
            </div>
          </div>

          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-dim)]">
            {communityCopy.illustrativeNote}
          </p>

          <div className="mt-6 flex flex-col items-stretch sm:items-start gap-2.5">
            <Button
              to={buildEarlyAccessHref()}
              location="community_mobile"
              size="md"
              className="w-full sm:w-auto min-h-[52px]"
            >
              {communityCopy.cta}
            </Button>
            <p className="font-mono text-[12px] text-[var(--text-dim)] text-center sm:text-left">
              {siteMeta.noPaymentMicrocopy}
            </p>
          </div>
        </Container>
      </div>
    </section>
  );
};
