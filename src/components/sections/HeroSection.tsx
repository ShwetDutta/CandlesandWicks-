import React, { useEffect, useRef } from 'react';
import { heroCopy, siteMeta } from '../../content/copy';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { buildEarlyAccessHref, scrollToAnchor } from '../../lib/navigation';
import { loadGsap } from '../../lib/motion';
import { Container } from '../layout/Container';
import { Button } from '../ui/Button';
import { Pill } from '../ui/Pill';

const RULER_TICKS = Array.from({ length: 15 }, (_, i) => i);

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visualWrapRef = useRef<HTMLDivElement>(null);
  const candleGroupRef = useRef<HTMLDivElement>(null);
  const candleBodyRef = useRef<HTMLDivElement>(null);
  const gridOffsetRef = useRef({ x: 0, y: 0 });

  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = heroRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mobile = window.innerWidth < 768 || isTouch;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    const particleCount = mobile ? 16 : 32;

    let width = 0;
    let height = 0;
    let gridPhase = 0;
    let rafId = 0;
    let isVisible = true;
    let isTabActive = !document.hidden;

    interface DustParticle {
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      alpha: number;
    }

    const particles: DustParticle[] = [];

    const seedParticles = (w: number, h: number) => {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.7 + Math.random() * 1.3,
          vy: 0.16 + Math.random() * 0.3,
          vx: (Math.random() - 0.5) * 0.12,
          alpha: 0.14 + Math.random() * 0.32,
        });
      }
    };

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        seedParticles(width, height);
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const horizonY = height * 0.72;
      const floorH = height - horizonY;
      const vanishX = width * (mobile ? 0.5 : 0.72) + gridOffsetRef.current.x;
      const vanishY = horizonY + gridOffsetRef.current.y * 0.35;

      ctx.save();
      ctx.strokeStyle = 'rgba(44, 245, 168, 0.08)';
      ctx.lineWidth = 1;

      const rays = mobile ? 9 : 14;
      const spread = width * 1.3;
      for (let i = -rays; i <= rays; i++) {
        const bottomX = vanishX + (i / rays) * spread;
        ctx.beginPath();
        ctx.moveTo(vanishX, vanishY);
        ctx.lineTo(bottomX, height + 20);
        ctx.stroke();
      }

      const hLines = 8;
      for (let j = 0; j < hLines; j++) {
        const raw = (j / hLines + gridPhase) % 1;
        const eased = raw * raw;
        const y = horizonY + eased * floorH;
        const lineAlpha = 0.02 + eased * 0.075;
        ctx.strokeStyle = `rgba(44, 245, 168, ${lineAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      for (const p of particles) {
        ctx.fillStyle = `rgba(228, 232, 236, ${p.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        if (!prefersReduced) {
          p.y -= p.vy;
          p.x += p.vx;
          if (p.y < -8) {
            p.y = height + 8;
            p.x = Math.random() * width;
          }
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }
      }

      if (!prefersReduced) {
        gridPhase = (gridPhase + 0.0011) % 1;
      }
    };

    const tick = () => {
      if (!isVisible || !isTabActive || prefersReduced) return;
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    drawFrame();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && isTabActive && !prefersReduced && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        } else if (!isVisible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(section);

    const handleVisibility = () => {
      isTabActive = !document.hidden;
      if (isVisible && isTabActive && !prefersReduced && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!isTabActive && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    if (!prefersReduced && isVisible && isTabActive) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isTouch, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;

    const handlePointerMove = (e: MouseEvent) => {
      if (isTouch) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      if (visualWrapRef.current) {
        visualWrapRef.current.style.transform = `translate3d(${(nx * 12).toFixed(
          1
        )}px, ${(ny * 12).toFixed(1)}px, 0)`;
      }
      gridOffsetRef.current = { x: nx * 20, y: ny * 20 };
    };

    if (!isTouch) {
      window.addEventListener('mousemove', handlePointerMove, { passive: true });
    }

    let stCleanup: (() => void) | undefined;
    let cancelled = false;

    const idleHandle = window.setTimeout(() => {
      loadGsap().then(({ gsap, ScrollTrigger }) => {
        if (cancelled || !heroRef.current) return;

        const ctx = gsap.context(() => {
          if (candleGroupRef.current) {
            gsap.to(candleGroupRef.current, {
              y: isTouch ? 24 : 72,
              ease: 'none',
              scrollTrigger: {
                trigger: heroRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }

          if (!isTouch && candleBodyRef.current) {
            gsap.to(candleBodyRef.current, {
              scaleY: 1.4,
              scaleX: 0.7,
              opacity: 0.3,
              ease: 'none',
              scrollTrigger: {
                trigger: heroRef.current,
                start: '25% top',
                end: 'bottom top',
                scrub: true,
              },
            });
          }
        }, heroRef);

        ScrollTrigger.refresh();
        stCleanup = () => ctx.revert();
      });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(idleHandle);
      window.removeEventListener('mousemove', handlePointerMove);
      stCleanup?.();
    };
  }, [isTouch, prefersReduced]);

  const handleSecondaryClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    scrollToAnchor('#approach', prefersReduced);
  };

  return (
    <>
      <section
        id="hero"
        ref={heroRef}
        className="relative flex min-h-[min(100svh,760px)] lg:min-h-[min(92svh,780px)] w-full flex-col justify-end lg:justify-center overflow-hidden pt-[96px] pb-12 lg:pt-[112px] lg:pb-16"
      >
        {/* Canvas for perspective emerald floor grid + silver dust particles */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Mobile upper candle background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[56px] flex h-[40svh] items-center justify-center opacity-35 lg:hidden"
        >
          <div className="relative flex h-full w-full items-center justify-center">
            <div
              className="absolute h-[140px] w-[100px] rounded-full blur-[38px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(44, 245, 168, 0.42) 0%, transparent 72%)',
              }}
            />
            <div className="relative flex h-[78%] w-[48px] items-center justify-center">
              <div className="h-full w-[1.5px] bg-gradient-to-b from-transparent via-[var(--silver-2)] to-transparent" />
              <div
                className="absolute h-[44%] w-[36px] rounded-[10px] border border-[var(--emerald-bright)]/45"
                style={{
                  background:
                    'linear-gradient(180deg, var(--emerald-bright) 0%, var(--emerald) 52%, var(--emerald-deep) 100%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Mobile bottom gradient scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[66svh] bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/88 to-transparent lg:hidden"
        />

        {/* 12-column Grid Container: Text left (cols 1-7), Candle Visual right (cols 8-12) */}
        <Container className="relative z-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Copy Block */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <p
                data-hero-animate
                className="type-label text-[var(--emerald-bright)]"
                style={
                  prefersReduced
                    ? undefined
                    : {
                        opacity: 0,
                        animation: 'cw-fade-in 420ms ease 0ms forwards',
                      }
                }
              >
                {heroCopy.eyebrow}
              </p>

              <h1 className="type-display-xl text-[var(--text)]">
                <span className="block overflow-hidden pb-1">
                  <span
                    data-hero-animate
                    className="block will-change-transform"
                    style={
                      prefersReduced
                        ? undefined
                        : {
                            animation:
                              'cw-line-mask 680ms cubic-bezier(0.22, 1, 0.36, 1) both',
                          }
                    }
                  >
                    {heroCopy.headlineLine1Prefix}
                    <em className="italic text-[var(--emerald-bright)]">
                      {heroCopy.headlineLine1Emphasis}
                    </em>
                  </span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span
                    data-hero-animate
                    className="block will-change-transform"
                    style={
                      prefersReduced
                        ? undefined
                        : {
                            animation:
                              'cw-line-mask 680ms cubic-bezier(0.22, 1, 0.36, 1) 80ms both',
                          }
                    }
                  >
                    {heroCopy.headlineLine2Prefix}
                    <em className="italic text-[var(--emerald-bright)]">
                      {heroCopy.headlineLine2Emphasis}
                    </em>
                  </span>
                </span>
              </h1>

              <p
                data-hero-animate
                className="type-body max-w-[48ch] text-[var(--text-muted)]"
                style={
                  prefersReduced
                    ? undefined
                    : {
                        animation:
                          'cw-fade-in 550ms cubic-bezier(0.22, 1, 0.36, 1) 160ms both',
                      }
                }
              >
                {heroCopy.subhead}
              </p>

              {/* CTAs */}
              <div
                data-hero-animate
                className="flex flex-col items-start gap-2.5 pt-1"
                style={
                  prefersReduced
                    ? undefined
                    : {
                        animation:
                          'cw-fade-in 550ms cubic-bezier(0.22, 1, 0.36, 1) 240ms both',
                      }
                }
              >
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <Button to={buildEarlyAccessHref()} location="hero_primary" size="lg">
                    {heroCopy.primaryCta}
                  </Button>
                  <Button
                    to="#approach"
                    onClick={handleSecondaryClick}
                    variant="ghost"
                    size="lg"
                    showArrow={false}
                  >
                    {heroCopy.secondaryCta}
                  </Button>
                </div>
                <p className="font-mono text-[12px] text-[var(--text-dim)]">
                  {siteMeta.noPaymentMicrocopy}
                </p>
              </div>

              {/* Trust Chips */}
              <ul
                data-hero-animate
                className="flex flex-wrap gap-2 pt-1"
                aria-label="Core commitments"
                style={
                  prefersReduced
                    ? undefined
                    : {
                        animation:
                          'cw-fade-in 550ms cubic-bezier(0.22, 1, 0.36, 1) 320ms both',
                      }
                }
              >
                {heroCopy.trustChips.map((chip) => (
                  <li key={chip}>
                    <Pill>{chip}</Pill>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column Desktop Candle & Wick Visual (strictly inside 12-col grid) */}
            <div
              ref={visualWrapRef}
              aria-hidden="true"
              className="hidden lg:flex lg:col-span-5 h-[440px] xl:h-[490px] items-center justify-center relative will-change-transform transition-transform duration-300 ease-out"
            >
              <div
                ref={candleGroupRef}
                className="relative flex h-full w-full items-center justify-center"
              >
                {/* Faint tick ruler on left (no numbers) */}
                <div
                  data-hero-animate
                  className="absolute left-[18%] top-[14%] bottom-[14%] flex flex-col justify-between opacity-0"
                  style={
                    prefersReduced
                      ? { opacity: 0.45 }
                      : { animation: 'cw-fade-in 650ms ease 220ms forwards' }
                  }
                >
                  {RULER_TICKS.map((tick) => (
                    <span
                      key={tick}
                      className={`block h-[1px] bg-[var(--silver-2)]/35 ${
                        tick % 4 === 0 ? 'w-4' : 'w-2'
                      }`}
                    />
                  ))}
                </div>

                {/* Soft emerald glow behind candle body */}
                <div
                  data-hero-animate
                  className="absolute h-[230px] w-[150px] rounded-full blur-[44px]"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(44, 245, 168, 0.42) 0%, rgba(16, 185, 129, 0.14) 55%, transparent 78%)',
                    opacity: prefersReduced ? 0.55 : 0,
                    animation: prefersReduced
                      ? undefined
                      : 'cw-glow-pulse 800ms cubic-bezier(0.22, 1, 0.36, 1) 180ms forwards',
                  }}
                />

                {/* The Wick — 1.5px silver gradient line, ~80% of container height */}
                <div className="relative flex h-[86%] w-[64px] items-center justify-center">
                  <svg
                    className="h-full w-[4px] overflow-visible"
                    viewBox="0 0 4 100"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="cwWickGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(228,232,236,0)" />
                        <stop offset="16%" stopColor="rgba(228,232,236,0.9)" />
                        <stop offset="84%" stopColor="rgba(201,206,214,0.85)" />
                        <stop offset="100%" stopColor="rgba(124,134,145,0)" />
                      </linearGradient>
                    </defs>
                    <line
                      x1="2"
                      y1="0"
                      x2="2"
                      y2="100"
                      pathLength={1}
                      stroke="url(#cwWickGrad)"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                      style={
                        prefersReduced
                          ? undefined
                          : {
                              strokeDasharray: 1,
                              strokeDashoffset: 1,
                              animation:
                                'cw-wick-draw 700ms cubic-bezier(0.22, 1, 0.36, 1) 0ms forwards',
                            }
                      }
                    />
                  </svg>

                  {/* Travelling shimmer along the wick every 8s */}
                  {!prefersReduced && (
                    <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 overflow-hidden">
                      <div
                        className="h-16 w-full bg-gradient-to-b from-transparent via-[var(--emerald-bright)] to-transparent opacity-0"
                        style={{
                          animation: 'cw-wick-shimmer 8s ease-in-out 1.2s infinite',
                        }}
                      />
                    </div>
                  )}

                  {/* The Body — rounded emerald rectangle */}
                  <div
                    ref={candleBodyRef}
                    data-hero-animate
                    className="absolute h-[44%] w-[52px] rounded-[12px] border border-[var(--emerald-bright)]/45 shadow-[0_0_40px_rgba(44,245,168,0.22)] will-change-transform"
                    style={{
                      background:
                        'linear-gradient(180deg, var(--emerald-bright) 0%, var(--emerald) 52%, var(--emerald-deep) 100%)',
                      opacity: prefersReduced ? 1 : 0,
                      animation: prefersReduced
                        ? undefined
                        : 'cw-body-scale 600ms cubic-bezier(0.22, 1, 0.36, 1) 180ms forwards, cw-body-breathe 6s ease-in-out 1.1s infinite',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>

        {/* Scroll cue — clean bottom center on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-1.5"
        >
          <span className="type-label text-[10px] text-[var(--text-dim)]">
            {heroCopy.scrollCue}
          </span>
          <span className="relative block h-7 w-[1px] overflow-hidden bg-[var(--line)]">
            <span
              className="absolute inset-0 bg-[var(--emerald-bright)]"
              style={
                prefersReduced
                  ? undefined
                  : { animation: 'cw-scroll-cue 2.4s ease-in-out infinite' }
              }
            />
          </span>
        </div>
      </section>

      {/* Two-row counter-moving marquee directly under Hero */}
      <div
        aria-label="Research topics covered"
        className="marquee-wrapper relative z-10 border-y border-[var(--line)] bg-[var(--bg-raised)]/85 py-3.5 overflow-hidden select-none"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
        }}
      >
        <div className="flex flex-col gap-2">
          <div className="flex w-max marquee-track-left">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex items-center gap-6 pr-6"
              >
                {heroCopy.marqueeTopics.map((topic) => (
                  <span
                    key={`${dup}-${topic}`}
                    className="inline-flex items-center gap-6 type-label text-[var(--silver-2)] whitespace-nowrap"
                  >
                    <span>{topic}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 rotate-45 bg-[var(--emerald-bright)]"
                    />
                  </span>
                ))}
              </div>
            ))}
          </div>

          <div className="flex w-max marquee-track-right">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                aria-hidden={dup === 1}
                className="flex items-center gap-6 pr-6"
              >
                {[...heroCopy.marqueeTopics].reverse().map((topic) => (
                  <span
                    key={`${dup}-rev-${topic}`}
                    className="inline-flex items-center gap-6 type-label text-[var(--text-muted)] whitespace-nowrap"
                  >
                    <span>{topic}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 rotate-45 bg-[var(--emerald)]/80"
                    />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
