import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { loadGsap } from '../../lib/motion';

export interface SceneProps {
  active: boolean;
}

type TimelineHandle = {
  pause: () => void;
  restart: () => void;
  kill: () => void;
};

/* ============================================================================
   1. Newsroom ("WHY IT MOVED")
   ============================================================================ */
export const NewsroomScene: React.FC<SceneProps> = ({ active }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<TimelineHandle | null>(null);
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
      if (cancelled || !svgRef.current) return;

      initialized.current = true;
      const svg = svgRef.current;
      const strips = svg.querySelectorAll<SVGGElement>('[data-news-strip]');
      const tags = svg.querySelectorAll<SVGTextElement>('[data-news-why]');
      const scan = svg.querySelector<SVGRectElement>('[data-news-scan]');
      const stamp = svg.querySelector<SVGGElement>('[data-news-stamp]');

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.8,
        paused: !active || document.hidden,
      });

      tl.set(strips, { x: 34, opacity: 0 }, 0)
        .set(tags, { opacity: 0 }, 0);
      if (stamp) tl.set(stamp, { scale: 0.85, opacity: 0, transformOrigin: 'center center' }, 0);
      if (scan) tl.set(scan, { x: -120, opacity: 0 }, 0);

      strips.forEach((strip, idx) => {
        const at = 0.08 + idx * 0.24;
        tl.to(strip, { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, at);
        if (tags[idx]) {
          tl.to(tags[idx], { opacity: 1, duration: 0.4, ease: 'power2.out' }, at + 0.38);
        }
      });

      if (scan) {
        tl.to(scan, { opacity: 0.85, duration: 0.2 }, 0.95)
          .to(scan, { x: 760, duration: 1.35, ease: 'power1.inOut' }, 0.95)
          .to(scan, { opacity: 0, duration: 0.2 }, 2.15);
      }

      if (stamp) {
        tl.to(
          stamp,
          { scale: 1.04, opacity: 1, duration: 0.36, ease: 'power2.out' },
          1.35
        ).to(stamp, { scale: 1, duration: 0.22, ease: 'power2.out' }, 1.71);
      }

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

  const strips = [
    { y: 48, bar1: 210, bar2: 145 },
    { y: 122, bar1: 250, bar2: 170 },
    { y: 196, bar1: 185, bar2: 220 },
  ];

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 840 360"
      className="h-full w-full p-3 sm:p-6"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="newsScanGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(44,245,168,0)" />
          <stop offset="50%" stopColor="rgba(44,245,168,0.22)" />
          <stop offset="100%" stopColor="rgba(44,245,168,0)" />
        </linearGradient>
        <clipPath id="newsScanClip">
          <rect x="88" y="42" width="664" height="222" rx="4" />
        </clipPath>
      </defs>

      {strips.map((s) => (
        <g key={s.y} data-news-strip>
          <rect
            x="92"
            y={s.y}
            width="656"
            height="58"
            rx="3"
            fill="var(--surface)"
            fillOpacity="0.65"
            stroke="var(--silver-2)"
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          {/* EVENT tag */}
          <rect
            x="110"
            y={s.y + 16}
            width="62"
            height="24"
            rx="2"
            fill="var(--emerald-deep)"
            fillOpacity="0.7"
            stroke="var(--emerald-bright)"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text
            x="141"
            y={s.y + 31.5}
            textAnchor="middle"
            fill="var(--emerald-bright)"
            fontSize="9.5"
            fontFamily="var(--font-code)"
            letterSpacing="0.12em"
          >
            EVENT
          </text>

          {/* Abstract hairline skeleton bars */}
          <rect
            x="194"
            y={s.y + 18}
            width={s.bar1}
            height="7"
            rx="2"
            fill="var(--silver-1)"
            fillOpacity="0.32"
          />
          <rect
            x="194"
            y={s.y + 33}
            width={s.bar2}
            height="6"
            rx="2"
            fill="var(--silver-2)"
            fillOpacity="0.18"
          />

          {/* WHY IT MATTERED mono tag */}
          <text
            data-news-why
            x="728"
            y={s.y + 32}
            textAnchor="end"
            fill="var(--silver-1)"
            fontSize="9.5"
            fontFamily="var(--font-code)"
            letterSpacing="0.14em"
          >
            WHY IT MATTERED
          </text>
        </g>
      ))}

      {/* Soft scan sweep */}
      <g clipPath="url(#newsScanClip)">
        <rect
          data-news-scan
          x="88"
          y="42"
          width="110"
          height="222"
          fill="url(#newsScanGrad)"
          opacity="0"
        />
      </g>

      {/* Bottom interpretation stamp */}
      <g data-news-stamp>
        <rect
          x="270"
          y="286"
          width="300"
          height="34"
          rx="3"
          fill="var(--bg-raised)"
          stroke="var(--emerald-bright)"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <text
          x="420"
          y="306.5"
          textAnchor="middle"
          fill="var(--emerald-bright)"
          fontSize="10"
          fontFamily="var(--font-code)"
          letterSpacing="0.14em"
        >
          INTERPRETATION · NO ENTRY CALLS
        </text>
      </g>
    </svg>
  );
};

/* ============================================================================
   2. Knowledge sharing ("A JOURNEY, NOT A PILE")
   ============================================================================ */
const HEX_NODES = [
  { x: 245, y: 215 },
  { x: 365, y: 120 },
  { x: 485, y: 225 },
  { x: 605, y: 125 },
  { x: 725, y: 180 },
];

function hexPoints(cx: number, cy: number, r = 18): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

export const KnowledgeScene: React.FC<SceneProps> = ({ active }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<TimelineHandle | null>(null);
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
      if (cancelled || !svgRef.current) return;

      initialized.current = true;
      const svg = svgRef.current;
      const path = svg.querySelector<SVGPathElement>('[data-journey-path]');
      const hexFills = svg.querySelectorAll<SVGPolygonElement>('[data-hex-fill]');
      const hexChecks = svg.querySelectorAll<SVGPathElement>('[data-hex-check]');
      const frags = svg.querySelectorAll<SVGRectElement>('[data-pile-frag]');
      const nextLabel = svg.querySelector<SVGTextElement>('[data-next-label]');

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.8,
        paused: !active || document.hidden,
      });

      const len = path?.getTotalLength ? path.getTotalLength() : 620;
      if (path) {
        tl.set(path, { strokeDasharray: len, strokeDashoffset: len }, 0);
      }
      tl.set(hexFills, { opacity: 0 }, 0)
        .set(hexChecks, { opacity: 0 }, 0)
        .set(frags, { x: 0, y: 0, opacity: 0.75 }, 0);

      // Loose pile fragments snap toward ordered path
      frags.forEach((frag, idx) => {
        tl.to(
          frag,
          {
            x: 78 - idx * 6,
            y: (2 - idx) * 8,
            opacity: 0.18,
            duration: 0.7,
            ease: 'power2.out',
          },
          idx * 0.1
        );
      });

      // Draw winding journey path
      if (path) {
        tl.to(path, { strokeDashoffset: 0, duration: 2.3, ease: 'power1.inOut' }, 0.25);
      }

      // Complete 5 hexagons sequentially + move NEXT label
      HEX_NODES.forEach((_, idx) => {
        const at = 0.35 + idx * 0.45;
        if (hexFills[idx]) {
          tl.to(hexFills[idx], { opacity: 1, duration: 0.25 }, at);
        }
        if (hexChecks[idx]) {
          tl.to(hexChecks[idx], { opacity: 1, duration: 0.25 }, at + 0.08);
        }
        if (nextLabel && idx < HEX_NODES.length - 1) {
          const nextNode = HEX_NODES[idx + 1];
          tl.to(
            nextLabel,
            {
              x: nextNode.x - HEX_NODES[1].x,
              y: nextNode.y - HEX_NODES[1].y,
              opacity: 1,
              duration: 0.28,
              ease: 'power2.out',
            },
            at + 0.1
          );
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

  const pathD =
    'M 245 215 C 300 215, 315 120, 365 120 C 415 120, 435 225, 485 225 C 535 225, 555 125, 605 125 C 655 125, 680 180, 725 180';

  const fragments = [
    { x: 64, y: 112, w: 58, r: -11 },
    { x: 92, y: 150, w: 48, r: 7 },
    { x: 58, y: 184, w: 66, r: -5 },
    { x: 86, y: 218, w: 52, r: 12 },
    { x: 68, y: 248, w: 60, r: -8 },
  ];

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 840 360"
      className="h-full w-full p-3 sm:p-6"
      aria-hidden="true"
    >
      {/* Loose scattered fragments on left */}
      <g>
        {fragments.map((f, idx) => (
          <rect
            key={idx}
            data-pile-frag
            x={f.x}
            y={f.y}
            width={f.w}
            height="14"
            rx="2"
            transform={`rotate(${f.r} ${f.x + f.w / 2} ${f.y + 7})`}
            fill="var(--silver-2)"
            fillOpacity="0.16"
            stroke="var(--silver-2)"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        ))}
      </g>

      {/* Base winding hairline + animated emerald journey path */}
      <path
        d={pathD}
        fill="none"
        stroke="var(--silver-2)"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <path
        data-journey-path
        d={pathD}
        fill="none"
        stroke="var(--emerald-bright)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Five Hexagon Markers */}
      {HEX_NODES.map((node) => (
        <g key={`${node.x}-${node.y}`}>
          <polygon
            points={hexPoints(node.x, node.y, 18)}
            fill="var(--bg-raised)"
            stroke="var(--silver-2)"
            strokeOpacity="0.45"
            strokeWidth="1.25"
          />
          <polygon
            data-hex-fill
            points={hexPoints(node.x, node.y, 18)}
            fill="var(--emerald-deep)"
            stroke="var(--emerald-bright)"
            strokeWidth="1.5"
          />
          <path
            data-hex-check
            d={`M ${node.x - 6} ${node.y + 0.5} L ${node.x - 1.5} ${node.y + 5} L ${
              node.x + 7
            } ${node.y - 4.5}`}
            fill="none"
            stroke="var(--emerald-bright)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* START HERE label */}
      <text
        x={HEX_NODES[0].x}
        y={HEX_NODES[0].y + 40}
        textAnchor="middle"
        fill="var(--emerald-bright)"
        fontSize="9.5"
        fontFamily="var(--font-code)"
        letterSpacing="0.13em"
      >
        START HERE
      </text>

      {/* NEXT label */}
      <text
        data-next-label
        x={HEX_NODES[1].x}
        y={HEX_NODES[1].y - 30}
        textAnchor="middle"
        fill="var(--silver-1)"
        fontSize="9.5"
        fontFamily="var(--font-code)"
        letterSpacing="0.13em"
      >
        NEXT
      </text>
    </svg>
  );
};

/* ============================================================================
   3. Technical discussions ("BUILT IN THE OPEN")
   ============================================================================ */
export const TechnicalScene: React.FC<SceneProps> = ({ active }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<TimelineHandle | null>(null);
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
      if (cancelled || !svgRef.current) return;

      initialized.current = true;
      const svg = svgRef.current;
      const codeLines = svg.querySelectorAll<SVGRectElement>('[data-code-line]');
      const cursor = svg.querySelector<SVGRectElement>('[data-code-cursor]');
      const nodes = svg.querySelectorAll<SVGGElement>('[data-tech-node]');
      const pulse = svg.querySelector<SVGCircleElement>('[data-tech-pulse]');

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.6,
        paused: !active || document.hidden,
      });

      tl.set(codeLines, { scaleX: 0, transformOrigin: 'left center' }, 0)
        .set(nodes, { opacity: 0.35 }, 0);
      if (pulse) tl.set(pulse, { x: 0, opacity: 0 }, 0);

      codeLines.forEach((line, idx) => {
        const at = 0.08 + idx * 0.2;
        tl.to(line, { scaleX: 1, duration: 0.42, ease: 'power2.out' }, at);
        if (cursor) {
          tl.to(cursor, { y: idx * 24, duration: 0.14 }, at);
        }
      });

      if (cursor) {
        tl.to(cursor, { opacity: 0.15, duration: 0.25, yoyo: true, repeat: 5 }, 1.25);
      }

      nodes.forEach((node, idx) => {
        tl.to(node, { opacity: 1, duration: 0.3 }, 0.35 + idx * 0.3);
      });

      if (pulse) {
        tl.to(pulse, { opacity: 1, duration: 0.15 }, 1.1)
          .to(pulse, { x: 266, duration: 1.35, ease: 'power1.inOut' }, 1.15)
          .to(pulse, { opacity: 0, duration: 0.2 }, 2.45);
      }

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

  const codeRows = [
    { indent: 0, w: 145, emerald: true },
    { indent: 20, w: 195, emerald: false },
    { indent: 20, w: 165, emerald: false },
    { indent: 40, w: 155, emerald: true },
    { indent: 20, w: 120, emerald: false },
    { indent: 0, w: 96, emerald: false },
  ];

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 840 360"
      className="h-full w-full p-3 sm:p-6"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="techSettingsHatch"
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
            strokeOpacity="0.24"
            strokeWidth="1.5"
          />
        </pattern>
      </defs>

      {/* Left Code Skeleton Container */}
      <rect
        x="52"
        y="46"
        width="342"
        height="194"
        rx="4"
        fill="var(--surface)"
        fillOpacity="0.55"
        stroke="var(--silver-2)"
        strokeOpacity="0.2"
        strokeWidth="1"
      />

      {codeRows.map((row, idx) => (
        <rect
          key={idx}
          data-code-line
          x={74 + row.indent}
          y={74 + idx * 24}
          width={row.w}
          height="8"
          rx="2"
          fill={row.emerald ? 'var(--emerald-bright)' : 'var(--silver-1)'}
          fillOpacity={row.emerald ? 0.55 : 0.28}
        />
      ))}

      <rect
        data-code-cursor
        x="74"
        y="72"
        width="3"
        height="13"
        rx="1"
        fill="var(--emerald-bright)"
      />

      {/* Redacted Hatch Row under code lines */}
      <g transform="translate(52, 264)">
        <text
          x="0"
          y="0"
          fill="var(--text-dim)"
          fontSize="9"
          fontFamily="var(--font-code)"
          letterSpacing="0.14em"
        >
          SETTINGS HIDDEN
        </text>
        {[
          { x: 0, w: 96 },
          { x: 108, w: 120 },
          { x: 240, w: 102 },
        ].map((bar, i) => (
          <g key={i}>
            <rect
              x={bar.x}
              y="12"
              width={bar.w}
              height="18"
              rx="2"
              fill="rgba(201, 206, 214, 0.12)"
            />
            <rect
              x={bar.x}
              y="12"
              width={bar.w}
              height="18"
              rx="2"
              fill="url(#techSettingsHatch)"
            />
          </g>
        ))}
      </g>

      {/* Right Node Flow: CONDITION > RISK CHECK > ORDER */}
      <line
        x1="478"
        y1="176"
        x2="744"
        y2="176"
        stroke="var(--silver-2)"
        strokeOpacity="0.32"
        strokeWidth="1.25"
      />

      <circle
        data-tech-pulse
        cx="478"
        cy="176"
        r="5.5"
        fill="var(--emerald-bright)"
        opacity={0}
      />

      {[
        { x: 428, label: 'CONDITION', accent: false },
        { x: 560, label: 'RISK CHECK', accent: true },
        { x: 692, label: 'ORDER', accent: false },
      ].map((n) => (
        <g key={n.label} data-tech-node>
          <rect
            x={n.x}
            y="148"
            width="102"
            height="56"
            rx="3"
            fill="var(--bg-raised)"
            stroke={n.accent ? 'var(--emerald-bright)' : 'var(--silver-2)'}
            strokeOpacity={n.accent ? 0.6 : 0.35}
            strokeWidth="1.2"
          />
          <text
            x={n.x + 51}
            y="179"
            textAnchor="middle"
            fill={n.accent ? 'var(--emerald-bright)' : 'var(--text)'}
            fontSize="9"
            fontFamily="var(--font-code)"
            letterSpacing="0.11em"
          >
            {n.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

/* ============================================================================
   4. Tools ("THE TOOLKIT")
   ============================================================================ */
export const ToolsScene: React.FC<SceneProps> = ({ active }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<TimelineHandle | null>(null);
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
      if (cancelled || !svgRef.current) return;

      initialized.current = true;
      const svg = svgRef.current;
      const tiles = svg.querySelectorAll<SVGGElement>('[data-tool-tile]');
      const glows = svg.querySelectorAll<SVGRectElement>('[data-tool-glow]');

      const tl = gsap.timeline({
        repeat: -1,
        paused: !active || document.hidden,
      });

      tl.set(glows, { opacity: 0 }, 0);
      tl.fromTo(
        tiles,
        { scale: 0.9, opacity: 0.4, transformOrigin: 'center center' },
        {
          scale: 1,
          opacity: 1,
          duration: 0.45,
          stagger: 0.05,
          ease: 'power2.out',
        },
        0
      );

      glows.forEach((glow, idx) => {
        const at = 0.65 + idx * 0.42;
        tl.to(glow, { opacity: 1, duration: 0.22 }, at).to(
          glow,
          { opacity: 0, duration: 0.3 },
          at + 0.32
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

  const glyphs = [
    // 0: Ruler
    (cx: number, cy: number) => (
      <>
        <rect x={cx - 18} y={cy - 8} width="36" height="16" rx="1.5" />
        <line x1={cx - 10} y1={cy - 8} x2={cx - 10} y2={cy - 1} />
        <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 2} />
        <line x1={cx + 10} y1={cy - 8} x2={cx + 10} y2={cy - 1} />
      </>
    ),
    // 1: Gauge
    (cx: number, cy: number) => (
      <>
        <path d={`M ${cx - 16} ${cy + 8} A 16 16 0 1 1 ${cx + 16} ${cy + 8}`} />
        <line x1={cx} y1={cy + 8} x2={cx + 9} y2={cy - 5} />
      </>
    ),
    // 2: Grid
    (cx: number, cy: number) => (
      <>
        <rect x={cx - 14} y={cy - 14} width="11" height="11" rx="1" />
        <rect x={cx + 3} y={cy - 14} width="11" height="11" rx="1" />
        <rect x={cx - 14} y={cy + 3} width="11" height="11" rx="1" />
        <rect x={cx + 3} y={cy + 3} width="11" height="11" rx="1" />
      </>
    ),
    // 3: Node Graph
    (cx: number, cy: number) => (
      <>
        <line x1={cx - 12} y1={cy + 8} x2={cx} y2={cy - 10} />
        <line x1={cx} y1={cy - 10} x2={cx + 12} y2={cy + 6} />
        <circle cx={cx - 12} cy={cy + 8} r="3.5" />
        <circle cx={cx} cy={cy - 10} r="3.5" />
        <circle cx={cx + 12} cy={cy + 6} r="3.5" />
      </>
    ),
    // 4: Layers
    (cx: number, cy: number) => (
      <>
        <polygon points={`${cx},${cy - 14} ${cx + 16},${cy - 6} ${cx},${cy + 2} ${cx - 16},${cy - 6}`} />
        <polyline points={`${cx - 16},${cy + 2} ${cx},${cy + 10} ${cx + 16},${cy + 2}`} />
        <polyline points={`${cx - 16},${cy + 8} ${cx},${cy + 16} ${cx + 16},${cy + 8}`} />
      </>
    ),
    // 5: Crosshair
    (cx: number, cy: number) => (
      <>
        <circle cx={cx} cy={cy} r="12" />
        <line x1={cx} y1={cy - 17} x2={cx} y2={cy - 8} />
        <line x1={cx} y1={cy + 8} x2={cx} y2={cy + 17} />
        <line x1={cx - 17} y1={cy} x2={cx - 8} y2={cy} />
        <line x1={cx + 8} y1={cy} x2={cx + 17} y2={cy} />
      </>
    ),
    // 6: Prism
    (cx: number, cy: number) => (
      <>
        <polygon points={`${cx},${cy - 15} ${cx + 15},${cy + 12} ${cx - 15},${cy + 12}`} />
        <line x1={cx} y1={cy - 15} x2={cx} y2={cy + 12} />
      </>
    ),
    // 7: Waveform
    (cx: number, cy: number) => (
      <polyline
        points={`${cx - 16},${cy} ${cx - 9},${cy - 10} ${cx - 2},${cy + 10} ${cx + 6},${cy - 6} ${cx + 16},${cy}`}
      />
    ),
    // 8: Compass / Dial
    (cx: number, cy: number) => (
      <>
        <circle cx={cx} cy={cy} r="14" />
        <polygon points={`${cx - 4},${cy + 4} ${cx + 7},${cy - 7} ${cx + 4},${cy + 4}`} />
      </>
    ),
  ];

  const tileSize = 78;
  const gap = 16;
  const startX = 420 - (tileSize * 3 + gap * 2) / 2;
  const startY = 180 - (tileSize * 3 + gap * 2) / 2;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 840 360"
      className="h-full w-full p-3 sm:p-5"
      aria-hidden="true"
    >
      {glyphs.map((renderGlyph, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = startX + col * (tileSize + gap);
        const y = startY + row * (tileSize + gap);
        const cx = x + tileSize / 2;
        const cy = y + tileSize / 2;

        return (
          <g key={idx} data-tool-tile>
            <rect
              x={x}
              y={y}
              width={tileSize}
              height={tileSize}
              rx="3"
              fill="var(--surface)"
              fillOpacity="0.65"
              stroke="var(--silver-2)"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <rect
              data-tool-glow
              x={x}
              y={y}
              width={tileSize}
              height={tileSize}
              rx="3"
              fill="var(--emerald-deep)"
              fillOpacity="0.45"
              stroke="var(--emerald-bright)"
              strokeWidth="1.5"
              opacity={prefersReduced && idx === 4 ? 1 : 0}
            />
            <g
              fill="none"
              stroke={
                prefersReduced && idx === 4
                  ? 'var(--emerald-bright)'
                  : 'var(--silver-1)'
              }
              strokeOpacity="0.72"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {renderGlyph(cx, cy)}
            </g>
          </g>
        );
      })}
    </svg>
  );
};

/* ============================================================================
   5. Banter ("REAL CONVERSATION")
   ============================================================================ */
export const BanterScene: React.FC<SceneProps> = ({ active }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<TimelineHandle | null>(null);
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
      if (cancelled || !svgRef.current) return;

      initialized.current = true;
      const svg = svgRef.current;
      const bubbles = svg.querySelectorAll<SVGGElement>('[data-banter-bubble]');

      const tl = gsap.timeline({
        repeat: -1,
        paused: !active || document.hidden,
      });

      bubbles.forEach((bubble, idx) => {
        const dots = bubble.querySelectorAll<SVGCircleElement>('[data-banter-dot]');
        const start = idx * 0.45;

        tl.to(
          bubble,
          {
            y: idx % 2 === 0 ? -5 : 5,
            duration: 1.5,
            yoyo: true,
            repeat: 1,
            ease: 'sine.inOut',
          },
          start
        );

        dots.forEach((dot, dIdx) => {
          tl.to(
            dot,
            { opacity: 1, scale: 1.25, duration: 0.22, transformOrigin: 'center center' },
            start + dIdx * 0.14
          ).to(
            dot,
            { opacity: 0.3, scale: 1, duration: 0.25 },
            start + 0.45 + dIdx * 0.14
          );
        });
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

  const bubbles = [
    { x: 112, y: 46, w: 190, h: 46, emerald: true },
    { x: 520, y: 74, w: 210, h: 48, emerald: false },
    { x: 146, y: 126, w: 230, h: 52, emerald: false },
    { x: 472, y: 162, w: 185, h: 46, emerald: true },
    { x: 122, y: 218, w: 175, h: 46, emerald: false },
    { x: 498, y: 248, w: 220, h: 50, emerald: false },
  ];

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 840 360"
      className="h-full w-full p-3 sm:p-6"
      aria-hidden="true"
    >
      {bubbles.map((b, idx) => (
        <g key={idx} data-banter-bubble>
          <rect
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            rx="16"
            fill="var(--surface)"
            fillOpacity="0.6"
            stroke={b.emerald ? 'var(--emerald-bright)' : 'var(--silver-2)'}
            strokeOpacity={b.emerald ? 0.55 : 0.32}
            strokeWidth="1.25"
          />
          {[-14, 0, 14].map((dx) => (
            <circle
              key={dx}
              data-banter-dot
              cx={b.x + b.w / 2 + dx}
              cy={b.y + b.h / 2}
              r="3.2"
              fill={b.emerald ? 'var(--emerald-bright)' : 'var(--silver-1)'}
              opacity={0.4}
            />
          ))}
        </g>
      ))}
    </svg>
  );
};
