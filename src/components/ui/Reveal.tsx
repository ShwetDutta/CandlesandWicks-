import React from 'react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

interface RevealHeadingProps extends RevealProps {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
}

/** Line-mask upward reveal for display headings */
export const RevealHeading: React.FC<RevealHeadingProps> = ({
  children,
  as: Tag = 'h2',
  id,
  className = '',
  delayMs = 0,
}) => {
  const { ref, inView } = useInView<HTMLHeadingElement>({ threshold: 0.01 });
  const prefersReduced = useReducedMotion();

  return (
    <Tag id={id} ref={ref} className={`overflow-hidden ${className}`}>
      <span
        className="block will-change-transform"
        style={
          prefersReduced
            ? undefined
            : {
                transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 105%, 0)',
                opacity: inView ? 1 : 0,
                transition: `transform 750ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 500ms ease ${delayMs}ms`,
              }
        }
      >
        {children}
      </span>
    </Tag>
  );
};

/** Subtle fade-up for prose paragraphs */
export const FadeUp: React.FC<RevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.01 });
  const prefersReduced = useReducedMotion();

  return (
    <div
      ref={ref}
      className={className}
      style={
        prefersReduced
          ? undefined
          : {
              transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
              opacity: inView ? 1 : 0,
              transition: `transform 650ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 550ms ease ${delayMs}ms`,
            }
      }
    >
      {children}
    </div>
  );
};

/** Bottom-to-top clip-path wipe for stage panels */
export const ClipReveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.01 });
  const prefersReduced = useReducedMotion();

  return (
    <div
      ref={ref}
      className={className}
      style={
        prefersReduced
          ? undefined
          : {
              clipPath: inView ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
              opacity: inView ? 1 : 0,
              transition: `clip-path 800ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 450ms ease ${delayMs}ms`,
            }
      }
    >
      {children}
    </div>
  );
};

/** Scale-in reveal for architectural diagrams & video stage */
export const ScaleReveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.01 });
  const prefersReduced = useReducedMotion();

  return (
    <div
      ref={ref}
      className={className}
      style={
        prefersReduced
          ? undefined
          : {
              transform: inView ? 'scale(1)' : 'scale(0.96)',
              opacity: inView ? 1 : 0,
              transition: `transform 750ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 550ms ease ${delayMs}ms`,
            }
      }
    >
      {children}
    </div>
  );
};

/** Hairline horizontal rule draw */
export const HairlineDraw: React.FC<RevealProps> = ({
  children,
  className = '',
  delayMs = 0,
}) => {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.01 });
  const prefersReduced = useReducedMotion();

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div
        aria-hidden="true"
        className="h-[1px] w-full origin-left bg-[var(--line)]"
        style={
          prefersReduced
            ? undefined
            : {
                transform: inView ? 'scaleX(1)' : 'scaleX(0)',
                transition: `transform 700ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
              }
        }
      />
      <div
        style={
          prefersReduced
            ? undefined
            : {
                opacity: inView ? 1 : 0,
                transform: inView ? 'translate3d(0,0,0)' : 'translate3d(0,10px,0)',
                transition: `opacity 500ms ease ${delayMs + 80}ms, transform 600ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs + 80}ms`,
              }
        }
      >
        {children}
      </div>
    </div>
  );
};
