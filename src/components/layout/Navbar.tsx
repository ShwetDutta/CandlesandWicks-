import React, { useEffect, useRef, useState } from 'react';
import { navCopy, siteMeta } from '../../content/copy';
import { trackEvent } from '../../lib/analytics';
import { buildHrefWithQuery, buildEarlyAccessHref } from '../../lib/navigation';
import { useRouter } from '../../lib/routerContext';
import { Button } from '../ui/Button';
import { MobileMenu } from './MobileMenu';

interface NavbarProps {
  menuOpen: boolean;
  setMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Navbar: React.FC<NavbarProps> = ({ menuOpen, setMenuOpen }) => {
  const { route, navigate } = useRouter();
  const isWaitlistRoute =
    route === '/waitlist' ||
    route === '/waitlist/thank-you' ||
    route === '/waitlist/unsubscribe' ||
    route === '/waitlist/cancel';
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [route, setMenuOpen]);

  useEffect(() => {
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        setScrolled(y > 40);

        if (menuOpen || y <= 40) {
          setHidden(false);
        } else if (y > lastY.current + 6 && y > 140) {
          setHidden(true);
        } else if (y < lastY.current - 6) {
          setHidden(false);
        }
        lastY.current = y;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [menuOpen]);

  const handleNavAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string
  ) => {
    e.preventDefault();
    trackEvent('nav_click', { target: label });
    navigate(href);
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-[var(--emerald-bright)] focus:px-5 focus:py-3 focus:font-medium focus:text-[var(--on-emerald)]"
      >
        Skip to content
      </a>

      <header
        className={`fixed left-0 right-0 top-0 z-[60] transition-[transform,background-color,border-color,backdrop-filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled || menuOpen
            ? 'border-b border-[var(--line)] bg-[rgba(10,12,14,0.72)] backdrop-blur-[14px]'
            : 'border-b border-transparent bg-transparent'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between gap-2 px-[clamp(16px,4vw,64px)] overflow-x-clip">
          {/* Logo left — uses exact existing /logo.png */}
          <a
            href={buildHrefWithQuery('/')}
            onClick={handleBrandClick}
            aria-label={`${siteMeta.brandName} — Home`}
            className="inline-flex min-h-[48px] min-w-0 shrink items-center gap-2 sm:gap-3 rounded-full pr-1 sm:pr-2"
          >
            <img
              src="/logo.png"
              alt=""
              width={36}
              height={36}
              decoding="async"
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full object-cover"
            />
            <span className="font-serif text-[1.125rem] sm:text-[1.35rem] font-medium tracking-[-0.015em] text-[var(--text)] whitespace-nowrap">
              Candles <span className="italic text-[var(--emerald-bright)]">&amp;</span> Wicks
            </span>
          </a>

          {/* Center nav links (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {navCopy.links.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={(e) => handleNavAnchor(e, link.href, link.label)}
                className="group relative inline-flex min-h-[48px] items-center whitespace-nowrap text-[0.9375rem] font-medium text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--text)]"
              >
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 left-0 h-[1px] w-full origin-left scale-x-0 bg-[var(--emerald-bright)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
              </a>
            ))}
          </nav>

          {/* Right action area */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Desktop Early Access Pill (hidden on /waitlist routes) */}
            {!isWaitlistRoute && (
              <div className="hidden lg:block">
                <Button
                  to={buildEarlyAccessHref()}
                  location="navbar_desktop"
                  size="sm"
                  showArrow={false}
                >
                  {navCopy.ctaDesktop}
                </Button>
              </div>
            )}

            {/* Mobile small Early Access pill (hidden on /waitlist routes) + Hamburger */}
            <div className="flex items-center gap-1.5 lg:hidden">
              {!isWaitlistRoute && (
                <Button
                  to={buildEarlyAccessHref()}
                  location="navbar_mobile"
                  size="sm"
                  showArrow={false}
                  className="!px-3.5 text-[0.8125rem]"
                >
                  {navCopy.ctaMobile}
                </Button>
              )}

              <button
                ref={hamburgerRef}
                type="button"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation-menu"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-[48px] w-[48px] flex-col items-center justify-center gap-[6px] rounded-full border border-[var(--line)] bg-[var(--bg-raised)]/70 text-[var(--text)] transition-colors hover:border-[var(--line-strong)]"
              >
                <span
                  aria-hidden="true"
                  className={`block h-[1.5px] w-5 bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    menuOpen ? 'translate-y-[3.75px] rotate-45' : ''
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`block h-[1.5px] w-5 bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    menuOpen ? '-translate-y-[3.75px] -rotate-45' : ''
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        returnFocusRef={hamburgerRef}
      />
    </>
  );
};
