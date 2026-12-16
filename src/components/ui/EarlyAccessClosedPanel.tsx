import React from 'react';
import { earlyAccessCopy, footerCopy, siteMeta } from '../../content/copy';
import { buildHrefWithQuery } from '../../lib/navigation';
import { Button } from './Button';
import { InstagramIcon, LinkedInIcon, XIcon } from './Icons';

const renderSocialIcon = (label: string) => {
  switch (label) {
    case 'X':
      return <XIcon className="h-4 w-4 shrink-0" />;
    case 'Instagram':
      return <InstagramIcon className="h-4 w-4 shrink-0" />;
    default:
      return <LinkedInIcon className="h-4 w-4 shrink-0" />;
  }
};

/**
 * Production closed state shown inside the architectural frame.
 * Contains zero form inputs in the DOM.
 */
export const EarlyAccessClosedPanel: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full bg-[var(--emerald-bright)] shadow-[0_0_10px_rgba(44,245,168,0.6)]"
        />
        <p className="type-label text-[var(--emerald-bright)]">
          {earlyAccessCopy.closed.eyebrow}
        </p>
      </div>

      <h2 className="type-display-l text-[var(--text)]">
        {earlyAccessCopy.closed.heading}
      </h2>

      <p className="type-body text-[var(--text-muted)]">
        {earlyAccessCopy.closed.body}
      </p>

      <div className="flex flex-wrap gap-3 pt-2">
        {footerCopy.socials.map((social) => (
          <a
            key={social.label}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${social.label} (${social.handle}, opens in a new tab)`}
            className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)]/85 px-5 py-2.5 text-[0.9375rem] font-medium text-[var(--silver-1)] transition-colors duration-200 hover:border-[var(--emerald-bright)]/50 hover:text-[var(--text)]"
          >
            {renderSocialIcon(social.label)}
            <span>{social.label}</span>
          </a>
        ))}
      </div>

      <div className="border-t border-[var(--line)] pt-5 flex flex-wrap items-center justify-between gap-4">
        <Button
          to={buildHrefWithQuery('/')}
          location="early_access_closed_back"
          variant="ghost"
          size="sm"
          showArrow={false}
        >
          {earlyAccessCopy.backLabel}
        </Button>

        <p className="type-small text-[var(--text-dim)]">
          {siteMeta.shortDisclaimer}
        </p>
      </div>
    </div>
  );
};
