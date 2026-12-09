import { useSyncExternalStore } from 'react';

const COARSE_POINTER_QUERY = '(hover: none), (pointer: coarse)';

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  const media = window.matchMedia(COARSE_POINTER_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(COARSE_POINTER_QUERY).matches || navigator.maxTouchPoints > 0;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useIsTouch(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
