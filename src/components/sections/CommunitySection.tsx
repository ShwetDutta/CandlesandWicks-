import React, { useEffect, useState } from 'react';
import { communityCopy } from '../../content/copy';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { buildWaitlistHref } from '../../lib/navigation';
import { Container } from '../layout/Container';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Pill } from '../ui/Pill';
import { FadeUp, RevealHeading } from '../ui/Reveal';

export const CommunitySection: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(communityCopy.channels[0].id);
  const prefersReduced = useReducedMotion();

  const selectedChannel =
    communityCopy.channels.find((c) => c.id === selectedId) ?? communityCopy.channels[0];

  const [typedState, setTypedState] = useState<{ id: string; text: string }>({
    id: selectedChannel.id,
    text: selectedChannel.description,
  });

  useEffect(() => {
    if (prefersReduced) return;

    const fullText = selectedChannel.description;
    const channelId = selectedChannel.id;
    let index = 0;

    const interval = window.setInterval(() => {
      index += 2;
      if (index >= fullText.length) {
        setTypedState({ id: channelId, text: fullText });
        window.clearInterval(interval);
      } else {
        setTypedState({ id: channelId, text: fullText.slice(0, index) });
      }
    }, 16);

    return () => window.clearInterval(interval);
  }, [selectedChannel.id, selectedChannel.description, prefersReduced]);

  const typedText = prefersReduced
    ? selectedChannel.description
    : typedState.id === selectedChannel.id
      ? typedState.text
      : '';

  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="below-fold relative border-t border-[var(--line)] py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="flex flex-col gap-5 mb-12 max-w-[46rem]">
          <p className="type-label text-[var(--emerald-bright)]">
            {communityCopy.eyebrow}
          </p>
          <RevealHeading id="community-heading" className="type-display-l text-[var(--text)]">
            {communityCopy.heading}
          </RevealHeading>
          <FadeUp>
            <p className="type-body text-[var(--text-muted)]">{communityCopy.subhead}</p>
          </FadeUp>
        </div>

        {/* Non-functional preview panel */}
        <Card spotlight={false} className="overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] bg-[var(--bg-raised)]/80 px-5 py-4 sm:px-7">
            <span className="type-label text-[var(--text-dim)]">
              STRUCTURE PREVIEW
            </span>
            <Pill accent>{communityCopy.previewChip}</Pill>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Channel list (left) */}
            <div
              role="tablist"
              aria-label="Community channels preview"
              className="lg:col-span-5 border-b border-[var(--line)] lg:border-b-0 lg:border-r p-3 sm:p-4 flex flex-col gap-1"
            >
              {communityCopy.channels.map((channel) => {
                const isSelected = channel.id === selectedId;
                return (
                  <button
                    key={channel.id}
                    type="button"
                    role="tab"
                    id={`tab-${channel.id}`}
                    aria-selected={isSelected}
                    aria-controls={`panel-${channel.id}`}
                    onClick={() => setSelectedId(channel.id)}
                    onMouseEnter={() => setSelectedId(channel.id)}
                    className={`flex min-h-[48px] w-full items-center justify-between rounded-xl px-4 py-3 text-left transition-colors duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--surface-2)] text-[var(--text)] border border-[var(--emerald-bright)]/35'
                        : 'text-[var(--text-muted)] border border-transparent hover:bg-[var(--bg-raised)]/60 hover:text-[var(--text)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 text-[0.95rem] font-medium">
                      <span
                        aria-hidden="true"
                        className={`font-mono text-xs ${
                          isSelected ? 'text-[var(--emerald-bright)]' : 'text-[var(--text-dim)]'
                        }`}
                      >
                        #
                      </span>
                      <span>{channel.name}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                        isSelected ? 'bg-[var(--emerald-bright)] opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Description pane (right) */}
            <div
              role="tabpanel"
              id={`panel-${selectedChannel.id}`}
              aria-labelledby={`tab-${selectedChannel.id}`}
              className="lg:col-span-7 flex min-h-[200px] sm:min-h-[240px] flex-col justify-between p-6 sm:p-10 bg-[var(--surface)]"
            >
              <div>
                <p className="type-label text-[var(--emerald-bright)] mb-3">
                  # {selectedChannel.name}
                </p>
                <p className="font-serif text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.22] text-[var(--text)]">
                  {typedText}
                  {!prefersReduced && typedText.length < selectedChannel.description.length && (
                    <span
                      aria-hidden="true"
                      className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-[var(--emerald-bright)]"
                    />
                  )}
                </p>
              </div>

              <p className="type-label text-[11px] text-[var(--text-dim)] pt-8">
                Channel topic preview only · Interactive access opens at launch
              </p>
            </div>
          </div>
        </Card>

        <div className="mt-10 flex justify-start">
          <Button to={buildWaitlistHref()} location="community_preview" size="lg">
            {communityCopy.cta}
          </Button>
        </div>
      </Container>
    </section>
  );
};
