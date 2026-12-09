import React, { useEffect, useRef, useState } from 'react';
import { psychologyCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';
import { Container } from '../layout/Container';
import { Card } from '../ui/Card';
import { FadeUp, RevealHeading } from '../ui/Reveal';

const FOLLOW_POINTS: Array<[number, number]> = [
  [30, 150],
  [90, 149],
  [150, 151],
  [210, 149],
  [270, 150],
  [330, 151],
  [390, 149],
  [450, 150],
  [510, 150],
  [570, 150],
  [630, 150],
  [690, 150],
];

const BREAK_POINTS: Array<[number, number]> = [
  [30, 150],
  [90, 144],
  [150, 102],
  [210, 88],
  [270, 134],
  [330, 206],
  [390, 224],
  [450, 168],
  [510, 94],
  [570, 76],
  [630, 126],
  [690, 198],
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
      className="below-fold relative border-t border-[var(--line)] py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-12">
          <div>
            <p className="type-label text-[var(--emerald-bright)] mb-4">
              {psychologyCopy.eyebrow}
            </p>
            <RevealHeading id="psychology-heading" className="type-display-l text-[var(--text)]">
              {psychologyCopy.heading}
            </RevealHeading>
          </div>

          {/* Toggle Pills (full width on mobile) */}
          <div
            role="group"
            aria-label="Execution mode toggle"
            className="grid w-full grid-cols-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] p-1 lg:w-auto lg:inline-grid"
          >
            <button
              type="button"
              aria-pressed={mode === 'follow'}
              onClick={() => setMode('follow')}
              className={`min-h-[48px] rounded-full px-4 sm:px-6 text-[0.875rem] font-medium transition-colors duration-250 cursor-pointer ${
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
              className={`min-h-[48px] rounded-full px-4 sm:px-6 text-[0.875rem] font-medium transition-colors duration-250 cursor-pointer ${
                mode === 'break'
                  ? 'bg-[var(--silver-2)] text-[var(--on-emerald)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {psychologyCopy.toggleBreak}
            </button>
          </div>
        </div>

        <Card spotlight={false} className="p-6 sm:p-10">
          {/* SVG Schematic — no axes, no numbers, no price data */}
          <div className="relative w-full overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-raised)] p-4 sm:p-6">
            <svg
              viewBox="0 0 720 280"
              className="h-auto w-full"
              role="img"
              aria-label={
                mode === 'follow'
                  ? 'Conceptual schematic showing disciplined execution staying aligned with the written plan'
                  : 'Conceptual schematic showing impulsive deviations from the written plan: hesitation, early exit, and rule change'
              }
            >
              {/* Dashed emerald guideline (the plan) */}
              <line
                x1="30"
                y1="150"
                x2="690"
                y2="150"
                stroke="var(--emerald-bright)"
                strokeOpacity="0.65"
                strokeWidth="1.75"
                strokeDasharray="6 6"
              />

              {/* Silver execution path */}
              <polyline
                ref={polylineRef}
                fill="none"
                stroke="var(--silver-1)"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={toPointsString(FOLLOW_POINTS)}
              />

              {/* Deviation callouts visible when "Break the plan" is active */}
              <g
                className="transition-opacity duration-400"
                style={{ opacity: mode === 'break' ? 1 : 0 }}
                aria-hidden={mode !== 'break'}
              >
                <circle cx="180" cy="92" r="4" fill="var(--silver-1)" />
                <text
                  x="180"
                  y="72"
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  letterSpacing="0.08em"
                >
                  {psychologyCopy.deviations[0]}
                </text>

                <circle cx="375" cy="220" r="4" fill="var(--silver-1)" />
                <text
                  x="375"
                  y="246"
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  letterSpacing="0.08em"
                >
                  {psychologyCopy.deviations[1]}
                </text>

                <circle cx="570" cy="76" r="4" fill="var(--silver-1)" />
                <text
                  x="570"
                  y="56"
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  letterSpacing="0.08em"
                >
                  {psychologyCopy.deviations[2]}
                </text>
              </g>
            </svg>
          </div>

          <FadeUp className="mt-6 flex flex-col gap-3">
            <p className="type-label text-[11px] text-[var(--text-dim)]">
              {psychologyCopy.microDisclaimer}
            </p>
            <p className="font-serif text-[clamp(1.35rem,2.5vw,2rem)] leading-[1.2] text-[var(--text)] max-w-[44ch]">
              {psychologyCopy.caption}
            </p>
          </FadeUp>
        </Card>
      </Container>
    </section>
  );
};

export default PsychologySection;
