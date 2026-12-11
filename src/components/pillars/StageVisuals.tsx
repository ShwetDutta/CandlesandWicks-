import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';
import { PlanImpulseGraphic } from '../ui/PlanImpulseGraphic';

interface VisualProps {
  active: boolean;
}

const MACRO_LANES = [
  { label: 'RATES', y: 74, delay: 0.55 },
  { label: 'CURRENCIES', y: 128, delay: 0.9 },
  { label: 'COMMODITIES', y: 182, delay: 1.25 },
  { label: 'EQUITIES', y: 236, delay: 1.6 },
];

/**
 * 01 Macro explained:
 * Emerald EVENT node expanding concentric arcs across 4 lanes (RATES, CURRENCIES, COMMODITIES, EQUITIES),
 * causing a gentle staggered ripple displacement per lane. Loops every 6s.
 */
export const MacroVisual: React.FC<VisualProps> = ({ active }) => {
  const rootRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<{ pause: () => void; restart: () => void; kill: () => void } | null>(null);
  const initialized = useRef(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    if (!active && !initialized.current) return;

    let cancelled = false;

    const setup = async () => {
      if (initialized.current) {
        if (active && !document.hidden) {
          tlRef.current?.restart();
        } else {
          tlRef.current?.pause();
        }
        return;
      }

      const { gsap } = await loadGsap();
      if (cancelled || !rootRef.current) return;

      initialized.current = true;
      const svg = rootRef.current;
      const arcs = svg.querySelectorAll<SVGCircleElement>('[data-arc]');
      const ripples = svg.querySelectorAll<SVGPathElement>('[data-ripple]');
      const corePulse = svg.querySelector<SVGCircleElement>('[data-event-pulse]');

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.4,
        paused: !active || document.hidden,
      });

      if (corePulse) {
        tl.fromTo(
          corePulse,
          { scale: 0.8, opacity: 0.85, transformOrigin: 'center center' },
          { scale: 2.2, opacity: 0, duration: 1.1, ease: 'power2.out' },
          0
        );
      }

      arcs.forEach((arc, i) => {
        tl.fromTo(
          arc,
          { scale: 0.15, opacity: 0.72, transformOrigin: '64px 155px' },
          { scale: 1.35, opacity: 0, duration: 3.1, ease: 'power1.out' },
          i * 0.45
        );
      });

      ripples.forEach((line, idx) => {
        const laneDelay = MACRO_LANES[idx]?.delay ?? 0.6;
        tl.to(
          line,
          {
            y: -5,
            duration: 0.28,
            ease: 'sine.inOut',
          },
          laneDelay
        )
          .to(
            line,
            {
              y: 5,
              duration: 0.34,
              ease: 'sine.inOut',
            },
            laneDelay + 0.28
          )
          .to(
            line,
            {
              y: 0,
              duration: 0.48,
              ease: 'sine.out',
            },
            laneDelay + 0.62
          );
      });

      tlRef.current = tl;
    };

    setup();

    const handleVisibility = () => {
      if (!tlRef.current) return;
      if (document.hidden || !active) {
        tlRef.current.pause();
      } else {
        tlRef.current.restart();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active, prefersReduced]);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
      initialized.current = false;
    };
  }, []);

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 420 310"
      className="h-full w-full p-4 sm:p-6"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="macroArcBounds">
          <rect x="64" y="20" width="340" height="270" />
        </clipPath>
      </defs>

      {/* Concentric expanding arcs from EVENT */}
      <g clipPath="url(#macroArcBounds)">
        {[120, 195, 270].map((r, i) => (
          <circle
            key={r}
            data-arc
            cx="64"
            cy="155"
            r={r}
            fill="none"
            stroke="var(--emerald-bright)"
            strokeOpacity={prefersReduced ? 0.24 - i * 0.06 : 0}
            strokeWidth="1"
          />
        ))}
      </g>

      {/* Four thin horizontal lanes */}
      {MACRO_LANES.map((lane) => (
        <g key={lane.label}>
          <text
            x="388"
            y={lane.y - 10}
            textAnchor="end"
            fill="var(--text-muted)"
            fontSize="9.5"
            fontFamily="var(--font-code)"
            letterSpacing="0.14em"
          >
            {lane.label}
          </text>
          <path
            data-ripple
            d={`M 96 ${lane.y} Q 185 ${lane.y} 245 ${lane.y} T 388 ${lane.y}`}
            fill="none"
            stroke="var(--silver-2)"
            strokeOpacity="0.45"
            strokeWidth="1.15"
          />
        </g>
      ))}

      {/* EVENT Node */}
      <circle
        data-event-pulse
        cx="64"
        cy="155"
        r="12"
        fill="none"
        stroke="var(--emerald-bright)"
        strokeWidth="1.25"
        opacity={prefersReduced ? 0.35 : 0}
      />
      <circle cx="64" cy="155" r="5" fill="var(--emerald-bright)" />
      <text
        x="64"
        y="182"
        textAnchor="middle"
        fill="var(--emerald-bright)"
        fontSize="9.5"
        fontFamily="var(--font-code)"
        letterSpacing="0.14em"
      >
        EVENT
      </text>
    </svg>
  );
};

/**
 * 02 Behind the algo:
 * Horizontal flow CONDITION -> RISK CHECK -> ORDER.
 * RISK CHECK lights MAX DRAWDOWN, MAX LOT SIZE, SESSION FILTER sequentially.
 * Pulses 1 & 2 pass through; every 3rd pulse stops at gate, fades, shows NOT TAKEN.
 * Redacted hatch bars labelled PARAMETERS: CONFIDENTIAL below.
 */
export const AlgoVisual: React.FC<VisualProps> = ({ active }) => {
  const rootRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<{ pause: () => void; restart: () => void; kill: () => void } | null>(null);
  const initialized = useRef(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    if (!active && !initialized.current) return;

    let cancelled = false;

    const setup = async () => {
      if (initialized.current) {
        if (active && !document.hidden) {
          tlRef.current?.restart();
        } else {
          tlRef.current?.pause();
        }
        return;
      }

      const { gsap } = await loadGsap();
      if (cancelled || !rootRef.current) return;

      initialized.current = true;
      const svg = rootRef.current;
      const pulse = svg.querySelector<SVGCircleElement>('[data-flow-pulse]');
      const tags = svg.querySelectorAll<SVGRectElement>('[data-gate-tag]');
      const tagTexts = svg.querySelectorAll<SVGTextElement>('[data-gate-text]');
      const notTaken = svg.querySelector<SVGGElement>('[data-not-taken]');
      const orderNode = svg.querySelector<SVGRectElement>('[data-order-box]');

      if (!pulse) return;

      const tl = gsap.timeline({
        repeat: -1,
        paused: !active || document.hidden,
      });

      // Helper: one pulse cycle; pass=true continues to ORDER, pass=false stops at gate
      const addCycle = (startAt: number, pass: boolean) => {
        tl.set(pulse, { x: 0, opacity: 0 }, startAt);
        if (notTaken) tl.set(notTaken, { opacity: 0 }, startAt);
        tags.forEach((rect, i) => {
          tl.set(rect, { strokeOpacity: 0.22 }, startAt);
          if (tagTexts[i]) tl.set(tagTexts[i], { opacity: 0.55 }, startAt);
        });

        // Travel from CONDITION (x=68) into RISK CHECK (x=210, dx=142)
        tl.to(pulse, { opacity: 1, duration: 0.15 }, startAt)
          .to(pulse, { x: 142, duration: 0.75, ease: 'power1.inOut' }, startAt + 0.1);

        // Sequential illumination of the 3 risk checks
        tags.forEach((rect, i) => {
          const t = startAt + 0.82 + i * 0.22;
          tl.to(rect, { strokeOpacity: 0.95, duration: 0.16 }, t);
          if (tagTexts[i]) {
            tl.to(tagTexts[i], { opacity: 1, duration: 0.16 }, t);
          }
        });

        if (pass) {
          // Pulse passes gate -> ORDER (x=352, dx=284)
          tl.to(
            pulse,
            { x: 284, duration: 0.72, ease: 'power2.out' },
            startAt + 1.5
          );
          if (orderNode) {
            tl.to(orderNode, { strokeOpacity: 0.95, duration: 0.2 }, startAt + 2.15)
              .to(orderNode, { strokeOpacity: 0.35, duration: 0.4 }, startAt + 2.45);
          }
          tl.to(pulse, { opacity: 0, duration: 0.25 }, startAt + 2.2);
        } else {
          // 3rd pulse stops at gate, fades, shows NOT TAKEN
          tl.to(pulse, { opacity: 0, duration: 0.3 }, startAt + 1.48);
          if (notTaken) {
            tl.to(notTaken, { opacity: 1, duration: 0.22 }, startAt + 1.55)
              .to(notTaken, { opacity: 0, duration: 0.35 }, startAt + 2.55);
          }
        }
      };

      addCycle(0, true);
      addCycle(2.9, true);
      addCycle(5.8, false);

      tlRef.current = tl;
    };

    setup();

    const handleVisibility = () => {
      if (!tlRef.current) return;
      if (document.hidden || !active) {
        tlRef.current.pause();
      } else {
        tlRef.current.restart();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active, prefersReduced]);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
      initialized.current = false;
    };
  }, []);

  const gateChecks = [
    { label: 'MAX DRAWDOWN', y: 84 },
    { label: 'MAX LOT SIZE', y: 112 },
    { label: 'SESSION FILTER', y: 140 },
  ];

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 420 310"
      className="h-full w-full p-4 sm:p-6"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="algoRedactedHatch"
          width="8"
          height="8"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="var(--silver-2)"
            strokeOpacity="0.25"
            strokeWidth="1.5"
          />
        </pattern>
      </defs>

      {/* Connecting flow line + travelling pulse (rendered behind node boxes so text stays crisp) */}
      <line
        x1="96"
        y1="116"
        x2="324"
        y2="116"
        stroke="var(--silver-2)"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />
      <circle
        data-flow-pulse
        cx="68"
        cy="116"
        r="5"
        fill="var(--emerald-bright)"
        opacity={prefersReduced ? 0 : 0}
      />

      {/* CONDITION Node */}
      <rect
        x="24"
        y="94"
        width="88"
        height="44"
        rx="3"
        fill="var(--bg)"
        stroke="var(--silver-2)"
        strokeOpacity="0.4"
        strokeWidth="1.15"
      />
      <text
        x="68"
        y="120"
        textAnchor="middle"
        fill="var(--text)"
        fontSize="9"
        fontFamily="var(--font-code)"
        letterSpacing="0.11em"
      >
        CONDITION
      </text>

      {/* RISK CHECK Gate */}
      <rect
        x="150"
        y="52"
        width="120"
        height="122"
        rx="3"
        fill="var(--bg)"
        stroke="var(--emerald-bright)"
        strokeOpacity="0.42"
        strokeWidth="1.15"
      />
      <text
        x="210"
        y="70"
        textAnchor="middle"
        fill="var(--emerald-bright)"
        fontSize="8.5"
        fontFamily="var(--font-code)"
        letterSpacing="0.14em"
      >
        RISK CHECK
      </text>

      {gateChecks.map((check) => (
        <g key={check.label}>
          <rect
            data-gate-tag
            x="162"
            y={check.y}
            width="96"
            height="20"
            rx="2"
            fill="var(--surface)"
            stroke="var(--emerald-bright)"
            strokeOpacity={prefersReduced ? 0.8 : 0.22}
            strokeWidth="1"
          />
          <text
            data-gate-text
            x="210"
            y={check.y + 13}
            textAnchor="middle"
            fill="var(--text)"
            opacity={prefersReduced ? 1 : 0.55}
            fontSize="7.8"
            fontFamily="var(--font-code)"
            letterSpacing="0.09em"
          >
            {check.label}
          </text>
        </g>
      ))}

      {/* ORDER Node */}
      <rect
        data-order-box
        x="308"
        y="94"
        width="88"
        height="44"
        rx="3"
        fill="var(--bg)"
        stroke="var(--silver-2)"
        strokeOpacity={prefersReduced ? 0.65 : 0.35}
        strokeWidth="1.15"
      />
      <text
        x="352"
        y="120"
        textAnchor="middle"
        fill="var(--text)"
        fontSize="9"
        fontFamily="var(--font-code)"
        letterSpacing="0.11em"
      >
        ORDER
      </text>

      {/* NOT TAKEN tag shown on every 3rd pulse */}
      <g data-not-taken opacity={0}>
        <rect
          x="174"
          y="182"
          width="72"
          height="18"
          rx="2"
          fill="var(--surface)"
          stroke="var(--silver-2)"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <text
          x="210"
          y="194"
          textAnchor="middle"
          fill="var(--silver-1)"
          fontSize="7.8"
          fontFamily="var(--font-code)"
          letterSpacing="0.1em"
        >
          NOT TAKEN
        </text>
      </g>

      {/* Redacted parameters row */}
      <g transform="translate(24, 224)">
        <text
          x="0"
          y="0"
          fill="var(--text-dim)"
          fontSize="8.5"
          fontFamily="var(--font-code)"
          letterSpacing="0.13em"
        >
          PARAMETERS: CONFIDENTIAL
        </text>
        {[
          { x: 0, w: 96 },
          { x: 108, w: 126 },
          { x: 246, w: 126 },
        ].map((bar, idx) => (
          <g key={idx}>
            <rect
              x={bar.x}
              y="12"
              width={bar.w}
              height="18"
              rx="2"
              fill="rgba(201, 206, 214, 0.15)"
            />
            <rect
              x={bar.x}
              y="12"
              width={bar.w}
              height="18"
              rx="2"
              fill="url(#algoRedactedHatch)"
            />
          </g>
        ))}
      </g>
    </svg>
  );
};

/**
 * 03 Trader psychology:
 * Reuses PlanImpulseGraphic in compact auto-loop mode (follows -> drifts with
 * HESITATION, EARLY EXIT, RULE CHANGE -> eases back onto plan line).
 */
export const PsychologyVisual: React.FC<VisualProps> = ({ active }) => {
  const prefersReduced = useReducedMotion();
  const [loopMode, setLoopMode] = useState<'follow' | 'break'>(
    prefersReduced ? 'break' : 'follow'
  );

  useEffect(() => {
    if (prefersReduced || !active) return;

    const initialTimer = window.setTimeout(() => {
      setLoopMode('break');
    }, 550);

    const interval = window.setInterval(() => {
      if (document.hidden) return;
      setLoopMode((prev) => (prev === 'follow' ? 'break' : 'follow'));
    }, 2600);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [active, prefersReduced]);

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-6">
      <PlanImpulseGraphic
        mode={prefersReduced ? 'break' : loopMode}
        uppercaseLabels
        ariaHidden
        className="h-auto w-full"
      />
    </div>
  );
};

const EDUCATION_STEPS = [
  { x: 46, y: 230, w: 60 },
  { x: 112, y: 194, w: 60 },
  { x: 178, y: 158, w: 60 },
  { x: 244, y: 122, w: 60 },
  { x: 310, y: 86, w: 60 },
];

/**
 * 04 Education:
 * Five ascending hairline steps drawn left to right. A marker climbs them,
 * lighting each step emerald as reached. Only first step ("BASICS") and last ("INTERMEDIATE") labelled.
 */
export const EducationVisual: React.FC<VisualProps> = ({ active }) => {
  const rootRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<{ pause: () => void; restart: () => void; kill: () => void } | null>(null);
  const initialized = useRef(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    if (!active && !initialized.current) return;

    let cancelled = false;

    const setup = async () => {
      if (initialized.current) {
        if (active && !document.hidden) {
          tlRef.current?.restart();
        } else {
          tlRef.current?.pause();
        }
        return;
      }

      const { gsap } = await loadGsap();
      if (cancelled || !rootRef.current) return;

      initialized.current = true;
      const svg = rootRef.current;
      const stepLines = svg.querySelectorAll<SVGLineElement>('[data-edu-step]');
      const stepFills = svg.querySelectorAll<SVGRectElement>('[data-edu-fill]');
      const marker = svg.querySelector<SVGCircleElement>('[data-edu-marker]');

      if (!marker) return;

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.5,
        paused: !active || document.hidden,
      });

      // Reset all steps
      tl.set(stepFills, { opacity: 0 }, 0)
        .set(stepLines, { strokeOpacity: 0.35 }, 0)
        .set(marker, { x: 0, y: 0, opacity: 1 }, 0);

      // Climb left-to-right across the 5 ascending steps
      EDUCATION_STEPS.forEach((step, idx) => {
        const dx = step.x + step.w / 2 - (EDUCATION_STEPS[0].x + EDUCATION_STEPS[0].w / 2);
        const dy = step.y - EDUCATION_STEPS[0].y;
        const at = 0.25 + idx * 0.72;

        tl.to(
          marker,
          { x: dx, y: dy, duration: idx === 0 ? 0.2 : 0.45, ease: 'power2.out' },
          at
        );
        if (stepFills[idx]) {
          tl.to(stepFills[idx], { opacity: 0.22, duration: 0.28 }, at + 0.12);
        }
        if (stepLines[idx]) {
          tl.to(stepLines[idx], { strokeOpacity: 1, duration: 0.28 }, at + 0.12);
        }
      });

      tlRef.current = tl;
    };

    setup();

    const handleVisibility = () => {
      if (!tlRef.current) return;
      if (document.hidden || !active) {
        tlRef.current.pause();
      } else {
        tlRef.current.restart();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active, prefersReduced]);

  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
      initialized.current = false;
    };
  }, []);

  return (
    <svg
      ref={rootRef}
      viewBox="0 0 420 310"
      className="h-full w-full p-4 sm:p-6"
      aria-hidden="true"
    >
      {/* Vertical hairline risers connecting the 5 steps */}
      {EDUCATION_STEPS.slice(0, -1).map((step, i) => (
        <line
          key={`riser-${i}`}
          x1={step.x + step.w}
          y1={step.y}
          x2={EDUCATION_STEPS[i + 1].x}
          y2={EDUCATION_STEPS[i + 1].y}
          stroke="var(--silver-2)"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}

      {EDUCATION_STEPS.map((step) => (
        <g key={step.x}>
          {/* Subtle step fill when reached */}
          <rect
            data-edu-fill
            x={step.x}
            y={step.y}
            width={step.w}
            height="14"
            rx="2"
            fill="var(--emerald-bright)"
            opacity={prefersReduced ? 0.22 : 0}
          />
          {/* Step hairline */}
          <line
            data-edu-step
            x1={step.x}
            y1={step.y}
            x2={step.x + step.w}
            y2={step.y}
            stroke="var(--emerald-bright)"
            strokeOpacity={prefersReduced ? 1 : 0.35}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Labels only on first (BASICS) and last (INTERMEDIATE) step */}
      <text
        x={EDUCATION_STEPS[0].x + EDUCATION_STEPS[0].w / 2}
        y={EDUCATION_STEPS[0].y + 34}
        textAnchor="middle"
        fill="var(--text-muted)"
        fontSize="9"
        fontFamily="var(--font-code)"
        letterSpacing="0.13em"
      >
        BASICS
      </text>
      <text
        x={EDUCATION_STEPS[4].x + EDUCATION_STEPS[4].w / 2}
        y={EDUCATION_STEPS[4].y - 20}
        textAnchor="middle"
        fill="var(--emerald-bright)"
        fontSize="9"
        fontFamily="var(--font-code)"
        letterSpacing="0.13em"
      >
        INTERMEDIATE
      </text>

      {/* Climbing marker */}
      <circle
        data-edu-marker
        cx={
          prefersReduced
            ? EDUCATION_STEPS[4].x + EDUCATION_STEPS[4].w / 2
            : EDUCATION_STEPS[0].x + EDUCATION_STEPS[0].w / 2
        }
        cy={prefersReduced ? EDUCATION_STEPS[4].y - 8 : EDUCATION_STEPS[0].y - 8}
        r="5"
        fill="var(--emerald-bright)"
      />
    </svg>
  );
};
