import React, { useRef, useState } from 'react';
import { ArrowRightIcon } from './Icons';
import { buildHrefWithQuery } from '../../lib/navigation';
import { useRouter } from '../../lib/routerContext';
import { useIsTouch } from '../../hooks/useIsTouch';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { trackEvent } from '../../lib/analytics';

interface ButtonProps {
  children: React.ReactNode;
  to?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  variant?: 'primary' | 'ghost';
  size?: 'md' | 'lg' | 'sm';
  location?: string;
  className?: string;
  ariaLabel?: string;
  type?: 'button' | 'submit';
  showArrow?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  to = '/waitlist',
  onClick,
  variant = 'primary',
  size = 'md',
  location = 'unknown',
  className = '',
  ariaLabel,
  type = 'button',
  showArrow = true,
}) => {
  const { navigate } = useRouter();
  const isTouch = useIsTouch();
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const enableMagnetic = !isTouch && !prefersReduced;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({ x: dx * 0.16, y: dy * 0.2 });
  };

  const handleMouseLeave = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    trackEvent('cta_click', { location });
    if (onClick) {
      onClick(e);
    }
    if (to && !e.defaultPrevented) {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }
      e.preventDefault();
      navigate(to);
    }
  };

  const sizeClasses = {
    sm: 'min-h-[48px] px-5 text-[0.9375rem]',
    md: 'min-h-[52px] px-7 text-[0.9375rem]',
    lg: 'min-h-[56px] px-9 text-[1rem]',
  }[size];

  const variantClasses =
    variant === 'primary'
      ? [
          'bg-[var(--emerald-bright)] text-[var(--on-emerald)] font-medium',
          'shadow-[0_0_28px_-4px_rgba(44,245,168,0.42)]',
          'hover:bg-[#53F8B9] hover:shadow-[0_0_38px_-2px_rgba(44,245,168,0.6)]',
        ].join(' ')
      : [
          'bg-transparent border border-[var(--line-strong)] text-[var(--silver-1)] font-medium',
          'hover:border-[var(--emerald-bright)]/50 hover:text-[var(--text)] hover:bg-[var(--surface)]/70',
        ].join(' ');

  const sharedClasses = [
    'group relative inline-flex items-center justify-center gap-2.5 rounded-full',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]',
    'touch-press select-none whitespace-nowrap cursor-pointer',
    sizeClasses,
    variantClasses,
    className,
  ].join(' ');

  const magneticStyle: React.CSSProperties =
    enableMagnetic && (offset.x !== 0 || offset.y !== 0)
      ? { transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)` }
      : {};

  if (!to) {
    return (
      <button
        ref={ref}
        type={type}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={ariaLabel}
        style={magneticStyle}
        className={sharedClasses}
      >
        <span>{children}</span>
        {showArrow && (
          <ArrowRightIcon className="w-4 h-4 shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
        )}
      </button>
    );
  }

  const resolvedHref = to.startsWith('#') ? to : buildHrefWithQuery(to);

  return (
    <a
      ref={ref}
      href={resolvedHref}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={ariaLabel}
      style={magneticStyle}
      className={sharedClasses}
    >
      <span>{children}</span>
      {showArrow && (
        <ArrowRightIcon className="w-4 h-4 shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
      )}
    </a>
  );
};
