import React from 'react';
import { notFoundCopy } from '../content/copy';
import { buildHrefWithQuery, buildEarlyAccessHref } from '../lib/navigation';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export const NotFoundPage: React.FC = () => {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative flex min-h-[calc(100dvh-160px)] items-center pt-[120px] pb-[var(--section-pad)]"
    >
      <Container>
        <div className="mx-auto max-w-[42rem]">
          <Card className="p-8 sm:p-12 text-center">
            <div className="flex flex-col items-center gap-6">
              <p className="type-label text-[var(--emerald-bright)]">
                {notFoundCopy.eyebrow}
              </p>
              <h1 id="not-found-heading" className="type-display-l text-[var(--text)]">
                {notFoundCopy.heading}
              </h1>
              <p className="type-body text-[var(--text-muted)]">
                {notFoundCopy.body}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Button
                  to={buildHrefWithQuery('/')}
                  location="not_found_home"
                  variant="ghost"
                  showArrow={false}
                >
                  {notFoundCopy.homeCta}
                </Button>
                <Button to={buildEarlyAccessHref()} location="not_found_early_access">
                  {notFoundCopy.earlyAccessCta}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
};

export default NotFoundPage;
