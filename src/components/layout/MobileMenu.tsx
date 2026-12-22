import React, { useEffect, useRef } from 'react';
import { footerCopy, navCopy, siteMeta } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { trackEvent } from '../../lib/analytics';
import { buildEarlyAccessHref } from '../../lib/navigation';
import { useRouter } from '../../lib/routerContext';
import { Button } from '../ui/Button';
import { InstagramIcon, LinkedInIcon, XIcon } from '../ui/Icons';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  open,
  onClose,
  returnFocusRef,
}) => {
  const { route, navigate } = useRouter();
  const isWaitlistRoute =
    route === '/waitlist' ||
    route === '/waitlist/thank-you' ||
    route === '/waitlist/unsubscribe' ||
    route === '/waitlist/cancel';
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);

  // Body scroll lock + Escape key + focus trap
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const focusTimer = window.setTimeout(() => {
      const first = dialog?.querySelector<HTMLElement>(focusableSelector);
      first?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        returnFocusRef.current?.focus();
        return;
      }

      if (e.key === 'Tab' && dialog) {
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(focusableSelector)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, returnFocusRef]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string
  ) => {
    e.preventDefault();
    trackEvent('nav_click', { target: label });
    onClose();
    navigate(href);
  };

  const renderSocialIcon = (label: string) => {
    switch (label) {
      case 'X':
        return <XIcon className="w-4 h-4" />;
      case 'Instagram':
        return <InstagramIcon className="w-4 h-4" />;
      default:
        return <LinkedInIcon className="w-4 h-4" />;
    }
  };

  return (
    <div
      id="mobile-navigation-menu"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      aria-hidden={!open}
      className={`fixed inset-0 z-50 h-[100dvh] w-full overflow-y-auto bg-[var(--bg)] transition-opacity ${
        prefersReduced ? 'duration-150' : 'duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]'
      } ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
      style={{
        paddingTop: 'calc(76px + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      {/* Emerald radial mesh background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 80% 18%, rgba(44,245,168,0.12), transparent 55%), radial-gradient(circle at 20% 82%, rgba(11,59,46,0.28), transparent 60%)',
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-full max-w-[1280px] flex-col justify-between px-[clamp(20px,5vw,64px)] py-6">
        {/* Links in display serif at 40-48px with staggered mask reveals */}
        <nav aria-label="Mobile sections" className="flex flex-col gap-2 py-4">
          {navCopy.links.map((item, idx) => (
            <div key={item.href} className="overflow-hidden">
              <a
                href={`/${item.href}`}
                tabIndex={open ? 0 : -1}
                onClick={(e) => handleLinkClick(e, item.href, item.label)}
                className="inline-flex min-h-[48px] items-center font-serif text-[clamp(2.5rem,10vw,3rem)] leading-[1.12] tracking-[-0.02em] text-[var(--text)] transition-colors duration-200 hover:text-[var(--emerald-bright)]"
                style={
                  prefersReduced
                    ? undefined
                    : {
                        transform: open ? 'translate3d(0,0,0)' : 'translate3d(0,110%,0)',
                        transition: `transform 550ms cubic-bezier(0.22, 1, 0.36, 1) ${
                          open ? 60 + idx * 55 : 0
                        }ms, color 200ms ease`,
                      }
                }
              >
                {item.label}
              </a>
            </div>
          ))}

          {!isWaitlistRoute && (
            <div className="pt-6">
              <Button
                to={buildEarlyAccessHref()}
                location="mobile_menu"
                size="lg"
                className="w-full"
                onClick={() => onClose()}
              >
                {navCopy.ctaDesktop}
              </Button>
            </div>
          )}
        </nav>

        {/* Bottom socials + disclaimer */}
        <div className="flex flex-col gap-5 border-t border-[var(--line)] pt-6">
          <div className="flex flex-wrap items-center gap-4">
            {footerCopy.socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={open ? 0 : -1}
                aria-label={`${s.label} (${s.handle}, opens in a new tab)`}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--line)] px-4 type-small text-[var(--text-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--text)]"
              >
                {renderSocialIcon(s.label)}
                <span>{s.label}</span>
              </a>
            ))}
          </div>

          <p className="type-small text-[var(--text-dim)]">
            {siteMeta.shortDisclaimer}
          </p>
        </div>
      </div>
    </div>
  );
};
