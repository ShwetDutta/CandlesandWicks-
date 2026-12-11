import React, { useRef, useState } from 'react';
import { foundersCopy } from '../../content/copy';
import { trackEvent } from '../../lib/analytics';
import { buildEarlyAccessHref } from '../../lib/navigation';
import { Container } from '../layout/Container';
import { Button } from '../ui/Button';
import { PlayIcon } from '../ui/Icons';
import { FadeUp, RevealHeading, ScaleReveal } from '../ui/Reveal';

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

        {/* Frameless architectural hairline video stage (no card box) */}
        <ScaleReveal>
          <div className="relative aspect-video w-full overflow-hidden rounded-[4px] border border-[rgba(212,216,220,0.14)] bg-[var(--bg-raised)]">
            {/* Corner crop marks */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-2.5 z-20 h-3 w-3 border-l border-t border-[rgba(212,216,220,0.35)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-2.5 z-20 h-3 w-3 border-r border-t border-[rgba(212,216,220,0.35)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 h-3 w-3 border-b border-l border-[rgba(212,216,220,0.35)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 h-3 w-3 border-b border-r border-[rgba(212,216,220,0.35)]"
            />

            {isPlaying ? (
              <video
                src={foundersCopy.video.src}
                poster={foundersCopy.video.poster}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              >
                <track kind="captions" />
              </video>
            ) : (
              <div className="relative h-full w-full">
                {/* Hidden metadata reader for duration label without obscuring custom thumbnail */}
                <video
                  ref={previewVideoRef}
                  src={foundersCopy.video.src}
                  preload="metadata"
                  muted
                  playsInline
                  onLoadedMetadata={handleLoadedMetadata}
                  aria-hidden="true"
                  className="hidden"
                />

                {/* Custom thumbnail image (AVIF + WebP srcSet) */}
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${foundersCopy.video.posterBase}-800.avif 800w, ${foundersCopy.video.posterBase}-1600.avif 1600w`}
                    sizes="(max-width: 767px) 92vw, 1152px"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${foundersCopy.video.posterBase}-800.webp 800w, ${foundersCopy.video.posterBase}-1600.webp 1600w`}
                    sizes="(max-width: 767px) 92vw, 1152px"
                  />
                  <img
                    src={foundersCopy.video.poster}
                    alt={foundersCopy.video.posterAlt}
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </picture>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)]/65 via-transparent to-[var(--bg)]/35"
                />

                <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-6">
                  <span className="type-label text-[var(--text)]/90">
                    {foundersCopy.video.title}
                  </span>
                  {durationLabel && (
                    <span className="type-label rounded-full border border-[var(--line-strong)] bg-[var(--bg)]/80 px-3 py-1 text-[var(--silver-2)]">
                      {durationLabel}
                    </span>
                  )}
                </div>

                {/* Bottom-right play trigger so centered thumbnail typography stays unobstructed */}
                <button
                  type="button"
                  onClick={handlePlay}
                  aria-label={foundersCopy.video.playLabel}
                  className="group absolute inset-0 flex items-end justify-end p-4 sm:p-7 cursor-pointer"
                >
                  <span className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-[var(--emerald-bright)] text-[var(--on-emerald)] shadow-[0_0_32px_rgba(44,245,168,0.45)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 touch-press">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 rounded-full border border-[var(--emerald-bright)]/40 opacity-0 transition-all duration-300 group-hover:scale-110 group-hover:opacity-100"
                    />
                    <PlayIcon className="h-5 w-5 sm:h-6 sm:w-6 translate-x-[1.5px]" />
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Ruled editorial bar beneath video */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
            <p className="type-small text-[var(--text-muted)]">
              {foundersCopy.video.caption}
            </p>

            <Button
              to={buildEarlyAccessHref()}
              location="founders_video"
              size="sm"
            >
              {foundersCopy.video.cta}
            </Button>
          </div>
        </ScaleReveal>
      </Container>
    </section>
  );
};
