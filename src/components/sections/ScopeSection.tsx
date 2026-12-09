import React from 'react';
import { scopeCopy } from '../../content/copy';
import { Container } from '../layout/Container';
import { CheckIcon, CrossIcon } from '../ui/Icons';
import { HairlineDraw, RevealHeading } from '../ui/Reveal';

export const ScopeSection: React.FC = () => {
  return (
    <section
      id="scope"
      aria-labelledby="scope-heading"
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="mb-12 sm:mb-14 max-w-[44rem]">
          <p className="type-label text-[var(--emerald-bright)] mb-3">
            {scopeCopy.eyebrow}
          </p>
          <RevealHeading id="scope-heading" className="type-display-l text-[var(--text)]">
            {scopeCopy.heading}
          </RevealHeading>
        </div>

        {/* Ruled two-column typographic list (no boxed cards) */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          {/* This is */}
          <div>
            <h3 className="type-label text-[var(--emerald-bright)] mb-4">
              {scopeCopy.isTitle}
            </h3>
            <ul className="border-b border-[var(--line)]">
              {scopeCopy.isItems.map((item, idx) => (
                <li key={item}>
                  <HairlineDraw delayMs={idx * 60}>
                    <div className="flex items-start gap-4 py-5">
                      <CheckIcon className="mt-1.5 h-4 w-4 shrink-0" />
                      <span className="font-serif text-[clamp(1.25rem,1.9vw,1.55rem)] leading-[1.3] text-[var(--text)]">
                        {item}
                      </span>
                    </div>
                  </HairlineDraw>
                </li>
              ))}
            </ul>
          </div>

          {/* This isn't */}
          <div>
            <h3 className="type-label text-[var(--silver-2)] mb-4">
              {scopeCopy.isntTitle}
            </h3>
            <ul className="border-b border-[var(--line)]">
              {scopeCopy.isntItems.map((item, idx) => (
                <li key={item}>
                  <HairlineDraw delayMs={idx * 60}>
                    <div className="flex items-start gap-4 py-5">
                      <CrossIcon className="mt-1.5 h-4 w-4 shrink-0" />
                      <span className="font-serif text-[clamp(1.25rem,1.9vw,1.55rem)] leading-[1.3] text-[var(--text-muted)]">
                        {item}
                      </span>
                    </div>
                  </HairlineDraw>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
};
