import React from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type CandleProgressStage = 'closed' | 'step1' | 'step2' | 'success';

interface CandleProgressMotifProps {
  stage: CandleProgressStage;
  className?: string;
}

/**
 * Abstract vertical "Candle & Wick" indicator tied to the early-access progression:
 * - closed: calm breathing wick & outline
 * - step1: wick drawn, candle body waiting
 * - step2: candle body half-filled emerald
 * - success: candle body 100% filled with single emerald glow pulse
 */
export const CandleProgressMotif: React.FC<CandleProgressMotifProps> = ({
  stage,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  const fillScale =
    stage === 'success' ? 1 : stage === 'step2' ? 0.5 : 0;

  return (
    <div
      aria-hidden="true"
      className={`relative flex flex-col items-center justify-center select-none ${className}`}
    >
      <svg
        viewBox="0 0 64 320"
        className="h-full w-10 sm:w-12 overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="ea-wick-grad" x1="32" y1="8" x2="32" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C8691" stopOpacity="0" />
            <stop offset="35%" stopColor="#C9CED6" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#E4E8EC" stopOpacity="1" />
          </linearGradient>

          <linearGradient id="ea-wick-bottom-grad" x1="32" y1="256" x2="32" y2="312" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C9CED6" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#7C8691" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="ea-candle-fill" x1="32" y1="112" x2="32" y2="256" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2CF5A8" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#0B3B2E" />
          </linearGradient>

          <clipPath id="ea-body-clip">
            <rect x="20" y="112" width="24" height="144" rx="4" />
          </clipPath>
        </defs>

        {/* Subtle tick marks along left rail */}
        <g stroke="rgba(212,216,220,0.18)" strokeWidth="1">
          <line x1="8" y1="112" x2="13" y2="112" />
          <line x1="8" y1="148" x2="12" y2="148" />
          <line x1="8" y1="184" x2="14" y2="184" />
          <line x1="8" y1="220" x2="12" y2="220" />
          <line x1="8" y1="256" x2="13" y2="256" />
        </g>

        {/* Success emerald radial pulse halo */}
        <circle
          cx="32"
          cy="184"
          r="30"
          fill="rgba(44, 245, 168, 0.22)"
          style={{
            transformOrigin: '32px 184px',
            transform: stage === 'success' ? 'scale(1.25)' : 'scale(0.8)',
            opacity: stage === 'success' ? (prefersReduced ? 0.35 : 0.75) : 0,
            transition: prefersReduced
              ? 'opacity 180ms ease'
              : 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* Top wick (The Why) */}
        <line
          x1="32"
          y1="8"
          x2="32"
          y2="112"
          stroke="url(#ea-wick-grad)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Idle wick pulse node */}
        {!prefersReduced && (stage === 'closed' || stage === 'step1') && (
          <circle
            cx="32"
            cy="64"
            r="2"
            fill="#2CF5A8"
            style={{
              animation: 'cw-wick-shimmer 4.5s ease-in-out infinite',
              opacity: 0.7,
            }}
          />
        )}

        {/* Bottom stub wick */}
        <line
          x1="32"
          y1="256"
          x2="32"
          y2="312"
          stroke="url(#ea-wick-bottom-grad)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Candle Body Background Frame (neutral charcoal) */}
        <rect
          x="20"
          y="112"
          width="24"
          height="144"
          rx="4"
          fill="#0E1114"
          stroke={
            stage === 'success' || stage === 'step2'
              ? 'rgba(44, 245, 168, 0.55)'
              : 'rgba(212, 216, 220, 0.28)'
          }
          strokeWidth="1.25"
        />

        {/* Closed ambient breathing indicator inside hollow body */}
        {stage === 'closed' && (
          <g clipPath="url(#ea-body-clip)">
            <rect
              x="20"
              y="112"
              width="24"
              height="144"
              fill="url(#ea-candle-fill)"
              style={{
                transformOrigin: '32px 256px',
                transform: 'scaleY(0.22)',
                opacity: 0.35,
                animation: prefersReduced ? 'none' : 'cw-body-breathe 5.5s ease-in-out infinite',
              }}
            />
          </g>
        )}

        {/* Progressive emerald body fill (Step 1 = 0, Step 2 = 0.5, Success = 1.0) */}
        {stage !== 'closed' && (
          <g clipPath="url(#ea-body-clip)">
            <rect
              x="20"
              y="112"
              width="24"
              height="144"
              fill="url(#ea-candle-fill)"
              style={{
                transformOrigin: '32px 256px',
                transform: `scaleY(${fillScale})`,
                opacity: fillScale > 0 ? 0.94 : 0,
                transition: prefersReduced
                  ? 'opacity 180ms ease'
                  : 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease',
              }}
            />
          </g>
        )}

        {/* Center threshold hairline at 50% */}
        <line
          x1="23"
          y1="184"
          x2="41"
          y2="184"
          stroke="rgba(234, 236, 239, 0.16)"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
      </svg>
    </div>
  );
};
