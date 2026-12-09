import React, { useEffect, useRef } from 'react';
import { psychologyCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';

const FOLLOW_POINTS: Array<[number, number]> = [
  [30, 120],
  [90, 119],
  [150, 121],
  [210, 119],
  [270, 120],
  [330, 121],
  [390, 119],
  [450, 120],
  [510, 120],
  [570, 120],
  [630, 120],
  [690, 120],
];

const BREAK_POINTS: Array<[number, number]> = [
  [30, 120],
  [90, 115],
  [150, 78],
  [210, 68],
  [270, 108],
  [330, 174],
  [390, 188],
  [450, 138],
  [510, 72],
  [570, 58],
  [630, 100],
  [690, 166],
];

function toPointsString(pts: Array<[number, number]>): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

interface PlanImpulseGraphicProps {
  mode: 'follow' | 'break';
  uppercaseLabels?: boolean;
  ariaHidden?: boolean;
  className?: string;
}

export const PlanImpulseGraphic: React.FC<PlanImpulseGraphicProps> = ({
  mode,
  uppercaseLabels = false,
  ariaHidden = false,
  className = 'h-auto w-full',
}) => {
  const polylineRef = useRef<SVGPolylineElement>(null);
  const currentPts = useRef<Array<[number, number]>>(
    FOLLOW_POINTS.map(([x, y]) => [x, y])
  );
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const target = mode === 'follow' ? FOLLOW_POINTS : BREAK_POINTS;
    const poly = polylineRef.current;
    if (!poly) return;

    if (prefersReduced) {
      currentPts.current = target.map(([x, y]) => [x, y]);
      poly.setAttribute('points', toPointsString(target));
      return;
    }

    const startPts = currentPts.current.map(([x, y]) => [x, y] as [number, number]);
    const state = { t: 0 };
    let cancelled = false;
    let tweenKill: (() => void) | undefined;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !polylineRef.current) return;
      const tween = gsap.to(state, {
        t: 1,
        duration: 0.72,
        ease: 'power3.inOut',
        onUpdate: () => {
          const interpolated: Array<[number, number]> = startPts.map(
            ([sx, sy], idx) => {
              const [tx, ty] = target[idx];
              return [sx + (tx - sx) * state.t, sy + (ty - sy) * state.t];
            }
          );
          currentPts.current = interpolated;
          polylineRef.current?.setAttribute('points', toPointsString(interpolated));
        },
      });
      tweenKill = () => tween.kill();
    });

    return () => {
      cancelled = true;
      tweenKill?.();
    };
  }, [mode, prefersReduced]);

  const formatLabel = (text: string) => (uppercaseLabels ? text.toUpperCase() : text);

  return (
    <svg
      viewBox="0 0 720 230"
      className={className}
      role={ariaHidden ? undefined : 'img'}
      aria-hidden={ariaHidden || undefined}
      aria-label={
        ariaHidden
          ? undefined
          : mode === 'follow'
            ? 'Conceptual schematic showing disciplined execution staying aligned with the written plan'
            : 'Conceptual schematic showing impulsive deviations from the written plan: hesitation, early exit, and rule change'
      }
    >
      <line
        x1="30"
        y1="120"
        x2="690"
        y2="120"
        stroke="var(--emerald-bright)"
        strokeOpacity="0.65"
        strokeWidth="1.75"
        strokeDasharray="6 6"
      />

      <polyline
        ref={polylineRef}
        fill="none"
        stroke="var(--silver-1)"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={toPointsString(FOLLOW_POINTS)}
      />

      <g
        className="transition-opacity duration-400"
        style={{ opacity: mode === 'break' ? 1 : 0 }}
        aria-hidden={mode !== 'break'}
      >
        <circle cx="180" cy="72" r="4" fill="var(--silver-1)" />
        <text
          x="180"
          y="52"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-code)"
          letterSpacing="0.08em"
        >
          {formatLabel(psychologyCopy.deviations[0])}
        </text>

        <circle cx="375" cy="184" r="4" fill="var(--silver-1)" />
        <text
          x="375"
          y="210"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-code)"
          letterSpacing="0.08em"
        >
          {formatLabel(psychologyCopy.deviations[1])}
        </text>

        <circle cx="570" cy="58" r="4" fill="var(--silver-1)" />
        <text
          x="570"
          y="38"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-code)"
          letterSpacing="0.08em"
        >
          {formatLabel(psychologyCopy.deviations[2])}
        </text>
      </g>
    </svg>
  );
};
