import React, { useState } from 'react';
import { foundersCopy } from '../../content/copy';
import { Container } from '../layout/Container';
import { Card } from '../ui/Card';
import { ClipReveal, FadeUp, RevealHeading } from '../ui/Reveal';

export const FoundersSection: React.FC = () => {
  const [activeFounder, setActiveFounder] = useState<string | null>(null);

  return (
    <section
      id="founders"
      aria-labelledby="founders-heading"
      className="below-fold relative border-t border-[var(--line)] py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="mb-14 sm:mb-16 max-w-[44rem]">
          <p className="type-label text-[var(--emerald-bright)] mb-4">
            {foundersCopy.eyebrow}
          </p>
          <RevealHeading id="founders-heading" className="type-display-l text-[var(--text)]">
            {foundersCopy.heading}
          </RevealHeading>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {foundersCopy.founders.map((founder, idx) => {
            const isColorized = activeFounder === founder.id;
            return (
              <ClipReveal key={founder.id} delayMs={idx * 110}>
                <Card className="p-6 sm:p-8">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveFounder((prev) =>
                        prev === founder.id ? null : founder.id
                      )
                    }
                    className="group w-full text-left cursor-pointer"
                    aria-label={`${founder.name} — toggle portrait color`}
                  >
                    {/* 4:5 Photo slot with emerald hairline frame */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--emerald-bright)]/35 bg-[var(--bg-raised)]">
                      <picture>
                        <source
                          type="image/avif"
                          srcSet={`${founder.imageBase}-400.avif 400w, ${founder.imageBase}-800.avif 800w`}
                          sizes="(max-width: 767px) 90vw, 42vw"
                        />
                        <source
                          type="image/webp"
                          srcSet={`${founder.imageBase}-400.webp 400w, ${founder.imageBase}-800.webp 800w`}
                          sizes="(max-width: 767px) 90vw, 42vw"
                        />
                        <img
                          src={`${founder.imageBase}-800.webp`}
                          alt={founder.alt}
                          width={400}
                          height={500}
                          loading="lazy"
                          decoding="async"
                          className={`h-full w-full object-cover transition-[filter,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:grayscale-0 group-hover:scale-[1.02] ${
                            isColorized ? 'grayscale-0 scale-[1.02]' : 'grayscale'
                          }`}
                        />
                      </picture>
                    </div>

                    <div className="mt-6 flex flex-col gap-2">
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="type-h2 text-[var(--text)]">{founder.name}</h3>
                        <span className="type-label text-[var(--emerald-bright)]">
                          {founder.role}
                        </span>
                      </div>
                      <p className="type-body text-[var(--text-muted)]">{founder.bio}</p>
                    </div>
                  </button>
                </Card>
              </ClipReveal>
            );
          })}
        </div>

        <FadeUp delayMs={120} className="mt-10 border-t border-[var(--line)] pt-8">
          <p className="font-serif text-[clamp(1.35rem,2.4vw,1.9rem)] text-[var(--silver-1)]">
            {foundersCopy.sharedExperienceLine}
          </p>
        </FadeUp>
      </Container>
    </section>
  );
};
