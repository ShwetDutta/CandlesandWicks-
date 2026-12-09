import React, { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../../lib/analytics';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const ScrollProgress: React.FC<{ isHome: boolean }> = ({ isHome }) => {
  const prefersReduced = useReducedMotion();
  const topBarRef = useRef<HTMLDivElement>(null);
  const sideFillRef = useRef<HTMLDivElement>(null);
  const [showSideRail, setShowSideRail] = useState(false);
  const trackedDepths = useRef(new Set<25 | 50 | 75 | 100>());

  useEffect(() => {
    trackedDepths.current.clear();
  }, [isHome]);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (topBarRef.current) {
        topBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (sideFillRef.current) {
        sideFillRef.current.style.transform = `scaleY(${progress})`;
      }

      if (isHome) {
        const hero = document.getElementById('hero');
        const pastHero = hero ? hero.getBoundingClientRect().bottom < 120 : scrollTop > 500;
        setShowSideRail(pastHero);

        const pct = Math.round(progress * 100);
        const thresholds: Array<25 | 50 | 75 | 100> = [25, 50, 75, 100];
        for (const t of thresholds) {
          if (pct >= t && !trackedDepths.current.has(t)) {
            trackedDepths.current.add(t);
            trackEvent('scroll_depth', { depth: t });
          }
        }
      } else {
        setShowSideRail(false);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isHome]);

  return (
    <>
      {/* 2px top emerald progress bar below safe-area inset */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 z-[70] h-[2px] bg-transparent"
        style={{ top: 'env(safe-area-inset-top, 0px)' }}
      >
        <div
          ref={topBarRef}
          className="h-full w-full origin-left bg-[var(--emerald-bright)] shadow-[0_0_8px_rgba(44,245,168,0.5)] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Desktop left-edge continuous candle-wick rail after scrolling out of hero */}
      {isHome && !prefersReduced && (
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden lg:flex fixed left-5 top-[120px] bottom-[120px] z-30 flex-col items-center transition-opacity duration-500 ${
            showSideRail ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="w-[1px] h-full bg-[var(--line)] relative overflow-hidden">
            <div
              ref={sideFillRef}
              className="w-full h-full origin-top bg-gradient-to-b from-[var(--silver-2)] via-[var(--emerald)] to-[var(--emerald-bright)] will-change-transform"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>
          <span className="mt-2 w-1.5 h-3 rounded-sm bg-[var(--emerald-bright)]/80" />
        </div>
      )}
    </>
  );
};
