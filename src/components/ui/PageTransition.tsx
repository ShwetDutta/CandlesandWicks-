import React from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const PageTransition: React.FC<{ active: boolean }> = ({ active }) => {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[80] transition-opacity ${
        prefersReduced ? 'duration-150' : 'duration-250 ease-[cubic-bezier(0.65,0,0.35,1)]'
      } ${active ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="absolute inset-0 bg-[var(--bg)]/95" />
      {!prefersReduced && (
        <div
          className={`absolute left-0 right-0 top-1/2 h-[1px] bg-gradient-to-r from-transparent via-[var(--emerald-bright)] to-transparent transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${
            active ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
      )}
    </div>
  );
};
