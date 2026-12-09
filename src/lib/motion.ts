import type { gsap as GsapType } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';

interface GsapBundle {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
}

let gsapBundlePromise: Promise<GsapBundle> | null = null;

/**
 * Lazily loads GSAP and ScrollTrigger once after first paint
 * so initial JS remains compact and non-blocking.
 */
export function loadGsap(): Promise<GsapBundle> {
  if (!gsapBundlePromise) {
    gsapBundlePromise = Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]).then(([gsapMod, stMod]) => {
      const gsapInstance = gsapMod.gsap;
      const ScrollTriggerPlugin = stMod.ScrollTrigger;
      gsapInstance.registerPlugin(ScrollTriggerPlugin);
      return {
        gsap: gsapInstance,
        ScrollTrigger: ScrollTriggerPlugin,
      };
    });
  }
  return gsapBundlePromise;
}

/**
 * Splits text into word tokens while preserving spaces cleanly for
 * line-mask or word-highlight reveals.
 */
export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/);
}
