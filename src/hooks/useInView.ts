import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

interface UseInViewOptions {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}

export function useInView<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewOptions = {}
) {
  const { threshold = 0.15, rootMargin = '0px 0px -48px 0px', once = true } = options;
  const ref = useRef<T | null>(null);
  const prefersReduced = useReducedMotion();
  const [observed, setObserved] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setObserved(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setObserved(false);
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReduced, threshold, rootMargin, once]);

  return {
    ref,
    inView: prefersReduced || observed,
  };
}
