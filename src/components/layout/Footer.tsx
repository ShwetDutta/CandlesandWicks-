import React from 'react';
import { footerCopy, navCopy, siteMeta } from '../../content/copy';
import { trackEvent } from '../../lib/analytics';
import { buildHrefWithQuery, buildWaitlistHref } from '../../lib/navigation';
import { useRouter } from '../../lib/routerContext';
import { Container } from './Container';
import { InstagramIcon, LinkedInIcon, XIcon } from '../ui/Icons';

export const Footer: React.FC = () => {
  const { navigate } = useRouter();

  const handleRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    to: string,
    label: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    trackEvent('nav_click', { target: `footer_${label}` });
    navigate(to);
  };

  const renderSocialIcon = (label: string) => {
    switch (label) {
      case 'X':
        return <XIcon className="w-4 h-4 shrink-0" />;
      case 'Instagram':
        return <InstagramIcon className="w-4 h-4 shrink-0" />;
      default:
        return <LinkedInIcon className="w-4 h-4 shrink-0" />;
    }
  };

  return (
    <footer
      id="site-footer"
      className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--bg-raised)] pt-16 sm:pt-24"
    >
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand + descriptor */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <a
              href={buildHrefWithQuery('/')}
              onClick={(e) => handleRouteClick(e, '/', 'brand')}
              className="inline-flex min-h-[48px] w-fit items-center gap-3 rounded-full pr-2"
            >
              <img
                src="/logo.png"
                alt=""
                width={42}
                height={42}
                loading="lazy"
                decoding="async"
                className="h-[42px] w-[42px] shrink-0 rounded-full object-cover"
              />
              <span className="font-serif text-[1.6rem] tracking-[-0.015em] text-[var(--text)]">
                Candles <span className="italic text-[var(--emerald-bright)]">&amp;</span> Wicks
              </span>
            </a>

            <p className="type-small max-w-[38ch] text-[var(--text-muted)]">
              {siteMeta.descriptor}
            </p>
          </div>

          {/* Nav Links */}
          <div className="lg:col-span-3">
            <p className="type-label text-[var(--text-dim)] mb-3">Navigation</p>
            <ul className="flex flex-col gap-1">
              {navCopy.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={`/${link.href}`}
                    onClick={(e) => handleRouteClick(e, link.href, link.label)}
                    className="inline-flex min-h-[44px] items-center text-[0.9375rem] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={buildWaitlistHref()}
                  onClick={(e) => handleRouteClick(e, '/waitlist', 'waitlist')}
                  className="inline-flex min-h-[44px] items-center text-[0.9375rem] font-medium text-[var(--emerald-bright)] transition-opacity hover:opacity-85"
                >
                  {navCopy.ctaDesktop}
                </a>
              </li>
            </ul>
          </div>

          {/* Socials & Legal */}
          <div className="lg:col-span-4 flex flex-col gap-8">
            <div>
              <p className="type-label text-[var(--text-dim)] mb-3">Connect</p>
              <ul className="flex flex-wrap gap-3">
                {footerCopy.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} — ${social.handle} (opens in a new tab)`}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)]/60 px-4 text-[0.875rem] text-[var(--text-muted)] transition-colors hover:border-[var(--emerald-bright)]/40 hover:text-[var(--text)]"
                    >
                      {renderSocialIcon(social.label)}
                      <span>{social.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="type-label text-[var(--text-dim)] mb-2">Legal</p>
              <ul className="flex flex-wrap gap-x-6 gap-y-1">
                {footerCopy.legalLinks.map((legal) => (
                  <li key={legal.to}>
                    <a
                      href={buildHrefWithQuery(legal.to)}
                      onClick={(e) => handleRouteClick(e, legal.to, legal.label)}
                      className="inline-flex min-h-[44px] items-center text-[0.875rem] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                    >
                      {legal.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="mt-14 border-t border-[var(--line)] pt-8 flex flex-col gap-4">
          <p className="type-small max-w-[74ch] text-[var(--text-muted)]">
            {siteMeta.fullDisclaimer}
          </p>
          <p className="type-small text-[var(--text-dim)]">{siteMeta.copyright}</p>
        </div>
      </Container>

      {/* Giant faint display serif wordmark cropped at bottom edge with gradient mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mt-10 select-none overflow-hidden px-2"
      >
        <p
          className="text-center font-serif text-[clamp(3.75rem,14.5vw,13.5rem)] leading-[0.76] tracking-[-0.03em] text-[var(--text)]/[0.045] whitespace-nowrap"
          style={{
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 92%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 92%)',
          }}
        >
          Candles <span className="italic">&amp;</span> Wicks
        </p>
      </div>
    </footer>
  );
};
