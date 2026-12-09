import React from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useIsTouch } from '../../hooks/useIsTouch';

export const AmbientBackground: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const isTouch = useIsTouch();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Radial emerald ambient blooms (6-9% opacity, static under reduced motion) */}
      <div
        className={`absolute -top-[18%] -right-[10%] w-[70vw] max-w-[900px] aspect-square rounded-full ${
          prefersReduced || isTouch ? '' : 'ambient-drift'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.085) 0%, rgba(11, 59, 46, 0.03) 45%, transparent 72%)',
        }}
      />
      <div
        className={`absolute top-[42%] -left-[18%] w-[60vw] max-w-[760px] aspect-square rounded-full ${
          prefersReduced || isTouch ? '' : 'ambient-drift'
        }`}
        style={{
          animationDelay: '-22s',
          background:
            'radial-gradient(circle, rgba(44, 245, 168, 0.055) 0%, rgba(11, 59, 46, 0.02) 48%, transparent 72%)',
        }}
      />

      {/* Pre-rendered static grain overlay (4% desktop, lighter 2.5% mobile) */}
      <div
        className={`absolute inset-0 bg-repeat ${
          isTouch ? 'opacity-[0.025]' : 'opacity-[0.04]'
        }`}
        style={{
          backgroundImage: 'url("/noise.png")',
          backgroundSize: '128px 128px',
        }}
      />
    </div>
  );
};
