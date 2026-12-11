import React from 'react';
import { earlyAccessCopy, siteMeta } from '../content/copy';
import { buildHrefWithQuery } from '../lib/navigation';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EarlyAccessForm } from '../components/ui/EarlyAccessForm';

export const WaitlistPage: React.FC = () => {
  return (
    <section
      aria-labelledby="early-access-heading"
      className="relative flex min-h-[calc(100dvh-160px)] items-center pt-[120px] pb-[var(--section-pad)]"
    >
      <Container>
        <div className="mx-auto max-w-[40rem]">
          <Card className="p-8 sm:p-12 text-center">
            <div className="flex flex-col items-center gap-6">
              <p className="type-label text-[var(--emerald-bright)]">
                {earlyAccessCopy.eyebrow}
              </p>

              <h1 id="early-access-heading" className="type-display-l text-[var(--text)]">
                {earlyAccessCopy.heading}
              </h1>

              <p className="type-body text-[var(--text-muted)]">
                {earlyAccessCopy.body}
              </p>

              {/* Reserved slot for future early access form */}
              <EarlyAccessForm />

              <div className="pt-2">
                <Button
                  to={buildHrefWithQuery('/')}
                  location="early_access_back"
                  variant="ghost"
                  showArrow={false}
                >
                  {earlyAccessCopy.backLabel}
                </Button>
              </div>

              <p className="type-small text-[var(--text-dim)] pt-2">
                {siteMeta.shortDisclaimer}
              </p>
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
};

export default WaitlistPage;
