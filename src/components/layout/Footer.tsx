import React from 'react';
import { footerCopy, navCopy, siteMeta } from '../../content/copy';
import { trackEvent } from '../../lib/analytics';
import { buildHrefWithQuery, buildEarlyAccessHref } from '../../lib/navigation';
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
      className="relative overflow-hidden border-t border-[var(--line-strong)] bg-[var(--surface)] pt-14 sm:pt-16"
    >
      {/* Top 1px silver/emerald edge highlight for clear visual separation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[rgba(228,232,236,0.24)] to-transparent"
      />

      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand + descriptor */}
          <div className="lg:col-span-5 flex flex-col gap-3">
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
              <span className="font-serif text-[1.55rem] font-medium tracking-[-0.015em] text-[var(--text)]">
                Candles <span className="italic text-[var(--emerald-bright)]">&amp;</span> Wicks
              </span>
            </a>

            <p className="type-small max-w-[36ch] text-[var(--silver-2)]">
              {siteMeta.descriptor}
            </p>
          </div>

          {/* Nav Links */}
          <div className="lg:col-span-3">
            <p className="type-label text-[var(--silver-2)] mb-3">Navigation</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5 lg:grid-cols-1">
              {navCopy.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={`/${link.href}`}
                    onClick={(e) => handleRouteClick(e, link.href, link.label)}
                    className="inline-flex min-h-[40px] items-center text-[0.9375rem] text-[var(--text)]/80 transition-colors hover:text-[var(--emerald-bright)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={buildEarlyAccessHref()}
                  onClick={(e) => handleRouteClick(e, '/waitlist', 'early_access')}
                  className="inline-flex min-h-[40px] items-center text-[0.9375rem] font-medium text-[var(--emerald-bright)] transition-opacity hover:opacity-85"
                >
                  {navCopy.ctaDesktop}
                </a>
              </li>
            </ul>
          </div>

          {/* Socials & Legal */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div>
              <p className="type-label text-[var(--silver-2)] mb-3">Connect</p>
              <ul className="flex flex-wrap gap-2.5">
                {footerCopy.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} — ${social.handle} (opens in a new tab)`}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] px-4 text-[0.875rem] text-[var(--text)]/85 transition-colors hover:border-[var(--emerald-bright)]/55 hover:text-[var(--text)]"
                    >
                      {renderSocialIcon(social.label)}
                      <span>{social.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="type-label text-[var(--silver-2)] mb-2">Legal</p>
              <ul className="flex flex-wrap gap-x-5 gap-y-1">
                {footerCopy.legalLinks.map((legal) => (
                  <li key={legal.to}>
                    <a
                      href={buildHrefWithQuery(legal.to)}
                      onClick={(e) => handleRouteClick(e, legal.to, legal.label)}
                      className="inline-flex min-h-[40px] items-center text-[0.875rem] text-[var(--text)]/80 transition-colors hover:text-[var(--emerald-bright)]"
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
        <div className="mt-10 border-t border-[var(--line-strong)] pt-6 flex flex-col gap-3">
          <p className="type-small max-w-[74ch] text-[var(--silver-2)]">
            {siteMeta.fullDisclaimer}
          </p>
          <p className="type-small text-[var(--text-muted)]">{siteMeta.copyright}</p>
        </div>
      </Container>

      {/* Display serif wordmark cropped cleanly at bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mt-6 select-none overflow-hidden px-2"
      >
        <p
          className="text-center font-serif text-[clamp(3rem,11vw,9.25rem)] leading-[0.84] tracking-[-0.03em] text-[var(--text)]/[0.11] whitespace-nowrap"
          style={{
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0.08) 96%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0.08) 96%)',
          }}
        >
          Candles <span className="italic text-[var(--emerald-bright)]/25">&amp;</span> Wicks
        </p>
      </div>
    </footer>
  );
};
