import React, { useEffect, useRef, useState } from 'react';
import { psychologyCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';
import { Container } from '../layout/Container';
import { Card } from '../ui/Card';
import { FadeUp, RevealHeading } from '../ui/Reveal';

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

export const PsychologySection: React.FC = () => {
  const [mode, setMode] = useState<'follow' | 'break'>('follow');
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

  return (
    <section
      id="psychology"
      aria-labelledby="psychology-heading"
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="type-label text-[var(--emerald-bright)] mb-3">
              {psychologyCopy.eyebrow}
            </p>
            <RevealHeading id="psychology-heading" className="type-display-l text-[var(--text)]">
              {psychologyCopy.heading}
            </RevealHeading>
          </div>

          <div
            role="group"
            aria-label="Execution mode toggle"
            className="grid w-full grid-cols-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] p-1 lg:w-auto lg:shrink-0 lg:inline-grid"
          >
            <button
              type="button"
              aria-pressed={mode === 'follow'}
              onClick={() => setMode('follow')}
              className={`min-h-[48px] rounded-full px-4 sm:px-6 text-[0.875rem] font-medium whitespace-nowrap transition-colors duration-250 cursor-pointer ${
                mode === 'follow'
                  ? 'bg-[var(--emerald-bright)] text-[var(--on-emerald)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {psychologyCopy.toggleFollow}
            </button>
            <button
              type="button"
              aria-pressed={mode === 'break'}
              onClick={() => setMode('break')}
              className={`min-h-[48px] rounded-full px-4 sm:px-6 text-[0.875rem] font-medium whitespace-nowrap transition-colors duration-250 cursor-pointer ${
                mode === 'break'
                  ? 'bg-[var(--silver-2)] text-[var(--on-emerald)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {psychologyCopy.toggleBreak}
            </button>
          </div>
        </div>

        <Card spotlight={false} className="p-5 sm:p-8">
          <div className="relative w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg-raised)] px-3 py-4 sm:px-6">
            <svg
              viewBox="0 0 720 230"
              className="h-auto max-h-[250px] w-full"
              role="img"
              aria-label={
                mode === 'follow'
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
                  {psychologyCopy.deviations[0]}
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
                  {psychologyCopy.deviations[1]}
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
                  {psychologyCopy.deviations[2]}
                </text>
              </g>
            </svg>
          </div>

          <FadeUp className="mt-5 flex flex-col gap-2">
            <p className="type-label text-[11px] text-[var(--text-dim)]">
              {psychologyCopy.microDisclaimer}
            </p>
            <p className="font-serif text-[clamp(1.25rem,2.2vw,1.75rem)] leading-[1.25] text-[var(--text)] max-w-[46ch]">
              {psychologyCopy.caption}
            </p>
          </FadeUp>
        </Card>
      </Container>
    </section>
  );
};

export default PsychologySection;
