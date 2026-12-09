export const EASINGS = {
  revealCss: 'cubic-bezier(0.22, 1, 0.36, 1)',
  revealGsap: 'power3.out',
  transitionGsap: 'power3.inOut',
} as const;

export const DURATIONS = {
  micro: 0.24,
  reveal: 0.9,
  routeTransitionMs: 500,
  stagger: 0.07,
} as const;
