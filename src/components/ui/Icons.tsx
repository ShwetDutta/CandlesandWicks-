import React from 'react';

interface IconProps {
  className?: string;
}

export const ArrowRightIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    className={className}
    viewBox="0 0 20 20"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path d="M6.25 4.25L15.75 10L6.25 15.75V4.25Z" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M3.5 6L8 10.5L12.5 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const WickIcon: React.FC<IconProps & { animate?: boolean }> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    className={className}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <line
      x1="20"
      y1="4"
      x2="20"
      y2="36"
      stroke="var(--silver-2)"
      strokeWidth="1.5"
      strokeLinecap="round"
      data-draw-path
    />
    <circle
      cx="20"
      cy="12"
      r="3"
      stroke="var(--emerald-bright)"
      strokeWidth="1.5"
      data-draw-path
    />
    <line
      x1="12"
      y1="25"
      x2="28"
      y2="25"
      stroke="var(--silver-3)"
      strokeWidth="1.5"
      strokeLinecap="round"
      data-draw-path
    />
  </svg>
);

export const CandleBodyIcon: React.FC<IconProps> = ({ className = 'w-10 h-10' }) => (
  <svg
    className={className}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <line
      x1="20"
      y1="4"
      x2="20"
      y2="11"
      stroke="var(--silver-2)"
      strokeWidth="1.5"
      strokeLinecap="round"
      data-draw-path
    />
    <rect
      x="13"
      y="11"
      width="14"
      height="18"
      rx="3"
      stroke="var(--emerald-bright)"
      strokeWidth="1.5"
      data-draw-path
    />
    <line
      x1="20"
      y1="29"
      x2="20"
      y2="36"
      stroke="var(--silver-2)"
      strokeWidth="1.5"
      strokeLinecap="round"
      data-draw-path
    />
  </svg>
);

export const PillarMacroIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    className={className}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="14" cy="14" r="10" stroke="var(--silver-2)" strokeWidth="1.5" />
    <ellipse cx="14" cy="14" rx="4.5" ry="10" stroke="var(--silver-3)" strokeWidth="1.5" />
    <line x1="4" y1="14" x2="24" y2="14" stroke="var(--emerald-bright)" strokeWidth="1.5" />
  </svg>
);

export const PillarAlgoIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    className={className}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="5" y="5" width="7" height="7" rx="1.5" stroke="var(--silver-2)" strokeWidth="1.5" />
    <rect x="16" y="16" width="7" height="7" rx="1.5" stroke="var(--emerald-bright)" strokeWidth="1.5" />
    <path
      d="M12 8.5H19.5V16M8.5 12V19.5H16"
      stroke="var(--silver-3)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const PillarPsychologyIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    className={className}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <line x1="5" y1="14" x2="23" y2="14" stroke="var(--emerald-bright)" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M5 18C9 18 10 9 14 9C18 9 19 19 23 19"
      stroke="var(--silver-2)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="14" cy="14" r="2" fill="var(--emerald-bright)" />
  </svg>
);

export const PillarEducationIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    className={className}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="5" y="18" width="18" height="4" rx="1.5" stroke="var(--silver-3)" strokeWidth="1.5" />
    <rect x="5" y="12" width="14" height="4" rx="1.5" stroke="var(--silver-2)" strokeWidth="1.5" />
    <rect x="5" y="6" width="9" height="4" rx="1.5" stroke="var(--emerald-bright)" strokeWidth="1.5" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    className={className}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="8.5" stroke="var(--emerald-bright)" strokeOpacity="0.45" strokeWidth="1.25" />
    <path
      d="M6.5 10.2L8.9 12.6L13.6 7.6"
      stroke="var(--emerald-bright)"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CrossIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    className={className}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="8.5" stroke="var(--silver-3)" strokeOpacity="0.45" strokeWidth="1.25" />
    <path
      d="M7.2 7.2L12.8 12.8M12.8 7.2L7.2 12.8"
      stroke="var(--silver-2)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export const XIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const InstagramIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export const LinkedInIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);
