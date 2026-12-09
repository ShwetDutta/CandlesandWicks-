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
      className="below-fold relative border-t border-[var(--line)] py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="mb-14 sm:mb-16 max-w-[44rem]">
          <p className="type-label text-[var(--emerald-bright)] mb-4">
            {scopeCopy.eyebrow}
          </p>
          <RevealHeading id="scope-heading" className="type-display-l text-[var(--text)]">
            {scopeCopy.heading}
          </RevealHeading>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* This is */}
          <ClipReveal>
            <Card className="h-full p-8 sm:p-10">
              <p className="type-label text-[var(--emerald-bright)] mb-6">
                {scopeCopy.isTitle}
              </p>
              <ul className="flex flex-col gap-5">
                {scopeCopy.isItems.map((item, idx) => (
                  <li key={item}>
                    <FadeUp delayMs={idx * 70} className="flex items-start gap-4">
                      <CheckIcon className="mt-1 h-5 w-5 shrink-0" />
                      <span className="font-serif text-[clamp(1.3rem,2.1vw,1.65rem)] leading-[1.25] text-[var(--text)]">
                        {item}
                      </span>
                    </FadeUp>
                  </li>
                ))}
              </ul>
            </Card>
          </ClipReveal>

          {/* This isn't (silver cross icons, never red) */}
          <ClipReveal delayMs={110}>
            <Card className="h-full p-8 sm:p-10">
              <p className="type-label text-[var(--silver-2)] mb-6">
                {scopeCopy.isntTitle}
              </p>
              <ul className="flex flex-col gap-5">
                {scopeCopy.isntItems.map((item, idx) => (
                  <li key={item}>
                    <FadeUp delayMs={idx * 70} className="flex items-start gap-4">
                      <CrossIcon className="mt-1 h-5 w-5 shrink-0" />
                      <span className="font-serif text-[clamp(1.3rem,2.1vw,1.65rem)] leading-[1.25] text-[var(--text-muted)]">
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
