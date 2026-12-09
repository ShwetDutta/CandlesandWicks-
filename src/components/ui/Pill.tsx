import React from 'react';

interface PillProps {
  children: React.ReactNode;
  accent?: boolean;
  className?: string;
}

export const Pill: React.FC<PillProps> = ({
  children,
  accent = false,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 type-label ${
        accent
          ? 'border-[var(--emerald-bright)]/35 bg-[var(--emerald-deep)]/40 text-[var(--emerald-bright)]'
          : 'border-[var(--line-strong)] bg-[var(--bg-raised)]/80 text-[var(--text-muted)]'
      } ${className}`}
    >
      {children}
    </span>
  );
};
