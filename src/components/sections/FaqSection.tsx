import React, { useState } from 'react';
import { faqCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { trackEvent } from '../../lib/analytics';
import { Container } from '../layout/Container';
import { ChevronDownIcon } from '../ui/Icons';
import { RevealHeading } from '../ui/Reveal';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(faqCopy.items[0].id);
  const prefersReduced = useReducedMotion();

  const toggleItem = (id: string, question: string) => {
    setOpenId((prev) => {
      const next = prev === id ? null : id;
      if (next === id) {
        trackEvent('faq_open', { question });
      }
      return next;
    });
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <p className="type-label text-[var(--emerald-bright)] mb-3">
              {faqCopy.eyebrow}
            </p>
            <RevealHeading id="faq-heading" className="type-display-l text-[var(--text)]">
              {faqCopy.heading}
            </RevealHeading>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {faqCopy.items.map((item) => {
              const isOpen = openId === item.id;
              const btnId = `faq-btn-${item.id}`;
              const panelId = `faq-panel-${item.id}`;

              return (
                <div key={item.id}>
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id, item.question)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-[var(--emerald-bright)] cursor-pointer"
                    >
                      <span className="font-sans font-medium text-[1.0625rem] sm:text-[1.1875rem] leading-[1.32] text-[var(--text)]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--silver-2)] transition-transform ${
                          prefersReduced
                            ? 'duration-150'
                            : 'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
                        } ${isOpen ? 'rotate-180 border-[var(--emerald-bright)]/45 text-[var(--emerald-bright)]' : ''}`}
                      >
                        <ChevronDownIcon className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className={`grid transition-[grid-template-rows,opacity] ${
                      prefersReduced
                        ? 'duration-150'
                        : 'duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    } ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                  >
                    <div className="overflow-hidden">
                      <p className="type-body pb-5 pt-0.5 text-[var(--text-muted)]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
};
