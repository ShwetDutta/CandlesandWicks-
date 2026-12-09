import React, { useRef, useState } from 'react';
import { foundersCopy } from '../../content/copy';
import { trackEvent } from '../../lib/analytics';
import { buildWaitlistHref } from '../../lib/navigation';
import { Container } from '../layout/Container';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { PlayIcon } from '../ui/Icons';
import { ClipReveal, FadeUp, RevealHeading } from '../ui/Reveal';

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FoundersSection: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [durationLabel, setDurationLabel] = useState('');
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const handleLoadedMetadata = () => {
    const vid = previewVideoRef.current;
    if (vid && vid.duration) {
      setDurationLabel(formatDuration(vid.duration));
    }
  };

  const handlePlay = () => {
    trackEvent('cta_click', { location: 'founders_video_play' });
    setIsPlaying(true);
  };

  return (
    <section
      id="founders"
      aria-labelledby="founders-heading"
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="mb-10 sm:mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[42rem]">
            <p className="type-label text-[var(--emerald-bright)] mb-3">
              {foundersCopy.eyebrow}
            </p>
            <RevealHeading id="founders-heading" className="type-display-l text-[var(--text)]">
              {foundersCopy.heading}
            </RevealHeading>
          </div>

          <FadeUp delayMs={60} className="max-w-[34rem]">
            <p className="font-serif text-[clamp(1.15rem,1.7vw,1.4rem)] leading-[1.35] text-[var(--silver-1)]">
              {foundersCopy.sharedExperienceLine}
            </p>
          </FadeUp>
        </div>

        <ClipReveal>
          <Card spotlight={false} className="overflow-hidden p-2 sm:p-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--bg)]">
              {isPlaying ? (
                <video
                  src={foundersCopy.video.src}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-cover"
                >
                  <track kind="captions" />
                </video>
              ) : (
                <div className="relative h-full w-full">
                  <video
                    ref={previewVideoRef}
                    src={`${foundersCopy.video.src}#t=0.5`}
                    preload="metadata"
                    muted
                    playsInline
                    onLoadedMetadata={handleLoadedMetadata}
                    aria-hidden="true"
                    className="h-full w-full object-cover opacity-75"
                  />

                  {/* Subtle gradient scrim for crisp contrast */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)]/90 via-[var(--bg)]/25 to-[var(--bg)]/45"
                  />

                  {/* Top label bar */}
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-6">
                    <span className="type-label text-[var(--text)]/90">
                      {foundersCopy.video.title}
                    </span>
                    {durationLabel && (
                      <span className="type-label rounded-full border border-[var(--line-strong)] bg-[var(--bg)]/75 px-3 py-1 text-[var(--silver-2)]">
                        {durationLabel}
                      </span>
                    )}
                  </div>

                  {/* Center / Bottom Play Trigger */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                    <button
                      type="button"
                      onClick={handlePlay}
                      aria-label={foundersCopy.video.playLabel}
                      className="group relative flex h-[72px] w-[72px] sm:h-[88px] sm:w-[88px] items-center justify-center rounded-full bg-[var(--emerald-bright)] text-[var(--on-emerald)] shadow-[0_0_36px_rgba(44,245,168,0.45)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 touch-press cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-2 rounded-full border border-[var(--emerald-bright)]/40 opacity-0 transition-all duration-300 group-hover:scale-110 group-hover:opacity-100"
                      />
                      <PlayIcon className="h-6 w-6 sm:h-7 sm:w-7 translate-x-[2px]" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer bar under video */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-3 py-4 sm:px-4">
              <p className="type-small text-[var(--text-muted)]">
                {foundersCopy.video.caption}
              </p>

              <Button
                to={buildWaitlistHref()}
                location="founders_video"
                size="sm"
              >
                Join the waitlist
              </Button>
            </div>
          </Card>
        </ClipReveal>
      </Container>
    </section>
  );
};
