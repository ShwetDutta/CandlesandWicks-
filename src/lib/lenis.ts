import type Lenis from 'lenis';

export interface LenisController {
  destroy: () => void;
  scrollTo: (target: number | HTMLElement | string, immediate?: boolean) => void;
}

/**
 * Initializes Lenis smooth scrolling strictly on non-touch desktop environments
 * when reduced motion is not requested.
 */
export async function initDesktopLenis(
  onScrollCallback?: () => void
): Promise<LenisController | null> {
  if (typeof window === 'undefined') return null;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch =
    window.matchMedia('(hover: none), (pointer: coarse)').matches ||
    navigator.maxTouchPoints > 0;

  if (prefersReduced || isTouch) {
    return null;
  }

  const { default: LenisCtor } = await import('lenis');
  const lenis: Lenis = new LenisCtor({
    duration: 1.05,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1,
  });

  let rafId = 0;
  let active = !document.hidden;

  if (onScrollCallback) {
    lenis.on('scroll', onScrollCallback);
  }

  const raf = (time: number) => {
    if (!active) return;
    lenis.raf(time);
    rafId = window.requestAnimationFrame(raf);
  };

  const handleVisibility = () => {
    if (document.hidden) {
      active = false;
      window.cancelAnimationFrame(rafId);
    } else {
      active = true;
      rafId = window.requestAnimationFrame(raf);
    }
  };

  document.addEventListener('visibilitychange', handleVisibility);
  if (active) {
    rafId = window.requestAnimationFrame(raf);
  }

  return {
    destroy: () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      lenis.destroy();
    },
    scrollTo: (target, immediate = false) => {
      lenis.scrollTo(target, { immediate, offset: -88 });
    },
  };
}
