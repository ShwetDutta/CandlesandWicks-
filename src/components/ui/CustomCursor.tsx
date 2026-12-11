import React, { useEffect, useRef, useState } from 'react';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const CustomCursor: React.FC = () => {
  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  const enabled = !isTouch && !prefersReduced;

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let running = !document.hidden;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 5}px, ${mouseY - 5}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], input, summary')
      );
      setHoveringInteractive(interactive);

      const labelHost = target?.closest<HTMLElement>('[data-cursor-label]');
      const nextLabel = labelHost?.dataset.cursorLabel ?? null;
      setCursorLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const handleLeave = () => {
      setVisible(false);
      setCursorLabel(null);
    };

    const tick = () => {
      if (!running) return;
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (ringRef.current) {
        const half = cursorLabel ? 36 : 18;
        const scale = cursorLabel ? 1 : hoveringInteractive ? 1.45 : 1;
        ringRef.current.style.transform = `translate3d(${ringX - half}px, ${
          ringY - half
        }px, 0) scale(${scale})`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(rafId);
      } else {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('visibilitychange', handleVisibility);
    if (running) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled, hoveringInteractive, cursorLabel]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-[10px] h-[10px] rounded-full bg-[var(--emerald-bright)] shadow-[0_0_12px_rgba(44,245,168,0.65)] will-change-transform transition-opacity duration-150 ${
          cursorLabel ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full border will-change-transform transition-[width,height,border-color,background-color] duration-200 ${
          cursorLabel
            ? 'w-[72px] h-[72px] border-[var(--emerald-bright)]/75 bg-[var(--bg)]/85 backdrop-blur-xs'
            : hoveringInteractive
              ? 'w-[36px] h-[36px] border-[var(--emerald-bright)]/80 bg-[var(--emerald-bright)]/8'
              : 'w-[36px] h-[36px] border-[var(--silver-2)]/40 bg-transparent'
        }`}
      >
        {cursorLabel && (
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--emerald-bright)]">
            {cursorLabel}
          </span>
        )}
      </div>
    </div>
  );
};
