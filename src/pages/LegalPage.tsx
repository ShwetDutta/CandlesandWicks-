import React from 'react';
import { legalCopy, siteMeta } from '../content/copy';
import { buildHrefWithQuery } from '../lib/navigation';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

interface LegalPageProps {
  title: string;
  eyebrow: string;
}

export const LegalPage: React.FC<LegalPageProps> = ({ title, eyebrow }) => {
  return (
    <section
      aria-labelledby="legal-heading"
      className="relative flex min-h-[calc(100dvh-160px)] items-center pt-[120px] pb-[var(--section-pad)]"
    >
      <Container>
        <div className="mx-auto max-w-[44rem]">
          <Card className="p-8 sm:p-12">
            <div className="flex flex-col gap-6">
              <p className="type-label text-[var(--emerald-bright)]">{eyebrow}</p>
              <h1 id="legal-heading" className="type-display-l text-[var(--text)]">
                {title}
              </h1>
              <p className="type-body text-[var(--text-muted)]">
                {legalCopy.placeholderText}
              </p>
              <div className="border-t border-[var(--line)] pt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="type-small text-[var(--text-dim)]">
                  {siteMeta.shortDisclaimer}
                </p>
                <Button
                  to={buildHrefWithQuery('/')}
                  location="legal_back"
                  variant="ghost"
                  showArrow={false}
                >
                  {legalCopy.backLabel}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
};

export default LegalPage;
