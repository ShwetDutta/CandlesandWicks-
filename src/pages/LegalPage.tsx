import React from 'react';
import {
  legalCopy,
  siteMeta,
  type LegalDocumentCopy,
} from '../content/copy';
import { buildHrefWithQuery } from '../lib/navigation';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export type LegalDocKey = 'privacy' | 'terms' | 'riskDisclaimer';

interface LegalPageProps {
  title: string;
  eyebrow: string;
  docKey: LegalDocKey;
}

export const LegalPage: React.FC<LegalPageProps> = ({
  title,
  eyebrow,
  docKey,
}) => {
  const isReviewed = import.meta.env.VITE_LEGAL_REVIEWED === 'true';
  const doc: LegalDocumentCopy = legalCopy[docKey];

  return (
    <section
      aria-labelledby="legal-heading"
      className="relative flex min-h-[calc(100dvh-160px)] items-center pt-[120px] pb-[var(--section-pad)]"
    >
      <Container>
        <div className="mx-auto max-w-[46rem]">
          <Card className="p-6 sm:p-12">
            <div className="flex flex-col gap-6">
              {!isReviewed ? (
                <div
                  role="note"
                  className="inline-flex w-fit items-center gap-2 rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-raised)] px-3 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.12em] text-[var(--silver-1)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emerald-bright)]"
                  />
                  <span>{legalCopy.draftBanner}</span>
                </div>
              ) : null}

              <div>
                <p className="type-label text-[var(--emerald-bright)] mb-2">
                  {eyebrow}
                </p>
                <h1 id="legal-heading" className="type-display-l text-[var(--text)] mb-3">
                  {title}
                </h1>
                <p className="font-mono text-[0.75rem] uppercase tracking-[0.1em] text-[var(--text-dim)]">
                  {doc.lastUpdated}
                </p>
              </div>

              <p className="type-body text-[var(--text-muted)]">{doc.intro}</p>

              <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {doc.sections.map((section) => (
                  <div key={section.heading} className="py-5 space-y-3">
                    <h2 className="type-h3 text-[var(--text)]">{section.heading}</h2>
                    {section.paragraphs.map((p) => (
                      <p key={p} className="type-body text-[var(--text-muted)]">
                        {p}
                      </p>
                    ))}
                    {section.bullets ? (
                      <ul className="space-y-2 pt-1">
                        {section.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex items-start gap-3 type-small text-[var(--text-muted)]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--emerald-bright)]"
                            />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
