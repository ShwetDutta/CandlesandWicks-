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
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10 items-start">
          {/* Left intro + shared experience line */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <p className="type-label text-[var(--emerald-bright)]">
              {foundersCopy.eyebrow}
            </p>
            <RevealHeading id="founders-heading" className="type-display-l text-[var(--text)]">
              {foundersCopy.heading}
            </RevealHeading>
            <FadeUp delayMs={80} className="border-t border-[var(--line)] pt-5 mt-1">
              <p className="font-serif text-[clamp(1.2rem,1.8vw,1.5rem)] leading-[1.32] text-[var(--silver-1)]">
                {foundersCopy.sharedExperienceLine}
              </p>
            </FadeUp>
          </div>

          {/* Right two founder cards */}
          <div className="lg:col-span-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {foundersCopy.founders.map((founder, idx) => {
              const isColorized = activeFounder === founder.id;
              return (
                <ClipReveal key={founder.id} delayMs={idx * 90} className="h-full">
                  <Card className="h-full p-5 sm:p-6">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFounder((prev) =>
                          prev === founder.id ? null : founder.id
                        )
                      }
                      className="group flex h-full w-full flex-col text-left cursor-pointer"
                      aria-label={`${founder.name} — toggle portrait color`}
                    >
                      {/* 4:5 Photo slot with emerald hairline frame */}
                      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[var(--emerald-bright)]/35 bg-[var(--bg-raised)]">
                        <picture>
                          <source
                            type="image/avif"
                            srcSet={`${founder.imageBase}-400.avif 400w, ${founder.imageBase}-800.avif 800w`}
                            sizes="(max-width: 639px) 88vw, 28vw"
                          />
                          <source
                            type="image/webp"
                            srcSet={`${founder.imageBase}-400.webp 400w, ${founder.imageBase}-800.webp 800w`}
                            sizes="(max-width: 639px) 88vw, 28vw"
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

                      <div className="mt-5 flex flex-col gap-1.5">
                        <h3 className="type-h2 text-[var(--text)]">{founder.name}</h3>
                        <span className="type-label text-[var(--emerald-bright)]">
                          {founder.role}
                        </span>
                        <p className="type-small pt-1 text-[var(--text-muted)]">
                          {founder.bio}
                        </p>
                      </div>
                    </button>
                  </Card>
                </ClipReveal>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
};
