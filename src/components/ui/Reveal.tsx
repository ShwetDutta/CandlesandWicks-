import React from 'react';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface RevealHeadingProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  delayMs?: number;
}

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

interface FadeUpProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export const FadeUp: React.FC<FadeUpProps> = ({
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

interface ClipRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export const ClipReveal: React.FC<ClipRevealProps> = ({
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
              transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 18px, 0)',
              opacity: inView ? 1 : 0,
              transition: `transform 700ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, opacity 550ms ease ${delayMs}ms`,
            }
      }
    >
      {children}
    </div>
  );
};
