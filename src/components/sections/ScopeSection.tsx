import React from 'react';
import { scopeCopy } from '../../content/copy';
import { Container } from '../layout/Container';
import { Card } from '../ui/Card';
import { CheckIcon, CrossIcon } from '../ui/Icons';
import { ClipReveal, FadeUp, RevealHeading } from '../ui/Reveal';

export const ScopeSection: React.FC = () => {
  return (
    <section
      id="scope"
      aria-labelledby="scope-heading"
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="mb-10 sm:mb-12 max-w-[44rem]">
          <p className="type-label text-[var(--emerald-bright)] mb-3">
            {scopeCopy.eyebrow}
          </p>
          <RevealHeading id="scope-heading" className="type-display-l text-[var(--text)]">
            {scopeCopy.heading}
          </RevealHeading>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* This is */}
          <ClipReveal className="h-full">
            <Card className="h-full p-7 sm:p-9">
              <p className="type-label text-[var(--emerald-bright)] mb-5">
                {scopeCopy.isTitle}
              </p>
              <ul className="flex flex-col gap-4">
                {scopeCopy.isItems.map((item, idx) => (
                  <li key={item}>
                    <FadeUp delayMs={idx * 60} className="flex items-start gap-3.5">
                      <CheckIcon className="mt-1 h-5 w-5 shrink-0" />
                      <span className="font-serif text-[clamp(1.1875rem,1.75vw,1.4rem)] leading-[1.34] text-[var(--text)]">
                        {item}
                      </span>
                    </FadeUp>
                  </li>
                ))}
              </ul>
            </Card>
          </ClipReveal>

          {/* This isn't (silver cross icons, never red) */}
          <ClipReveal delayMs={90} className="h-full">
            <Card className="h-full p-7 sm:p-9">
              <p className="type-label text-[var(--silver-2)] mb-5">
                {scopeCopy.isntTitle}
              </p>
              <ul className="flex flex-col gap-4">
                {scopeCopy.isntItems.map((item, idx) => (
                  <li key={item}>
                    <FadeUp delayMs={idx * 60} className="flex items-start gap-3.5">
                      <CrossIcon className="mt-1 h-5 w-5 shrink-0" />
                      <span className="font-serif text-[clamp(1.1875rem,1.75vw,1.4rem)] leading-[1.34] text-[var(--text-muted)]">
                        {item}
                      </span>
                    </FadeUp>
                  </li>
                ))}
              </ul>
            </Card>
          </ClipReveal>
        </div>
      </Container>
    </section>
  );
};
