import React, { useRef, useState } from 'react';
import { pillarsCopy } from '../../content/copy';
import { Container } from '../layout/Container';
import { Card } from '../ui/Card';
import {
  PillarAlgoIcon,
  PillarEducationIcon,
  PillarMacroIcon,
  PillarPsychologyIcon,
} from '../ui/Icons';
import { ClipReveal, RevealHeading } from '../ui/Reveal';

export const PillarsSection: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  const renderIcon = (num: string) => {
    switch (num) {
      case '01':
        return <PillarMacroIcon className="w-7 h-7" />;
      case '02':
        return <PillarAlgoIcon className="w-7 h-7" />;
      case '03':
        return <PillarPsychologyIcon className="w-7 h-7" />;
      default:
        return <PillarEducationIcon className="w-7 h-7" />;
    }
  };

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    const children = Array.from(track.children) as HTMLElement[];
    let closestIdx = 0;
    let minDist = Infinity;
    children.forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveDot(closestIdx);
  };

  const scrollToCard = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const child = track.children[idx] as HTMLElement | undefined;
    if (!child) return;
    track.scrollTo({
      left: child.offsetLeft - (track.clientWidth - child.offsetWidth) / 2,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="pillars"
      aria-labelledby="pillars-heading"
      className="below-fold relative border-t border-[var(--line)] py-[clamp(96px,14vw,200px)]"
    >
      <Container>
        <div className="mb-12 sm:mb-16">
          <p className="type-label text-[var(--emerald-bright)] mb-4">
            {pillarsCopy.eyebrow}
          </p>
          <RevealHeading id="pillars-heading" className="type-display-l text-[var(--text)]">
            {pillarsCopy.heading}
          </RevealHeading>
        </div>

        {/* Desktop 2x2 grid with staggered clip-path reveals */}
        <div className="hidden md:grid grid-cols-2 gap-6">
          {pillarsCopy.items.map((item, idx) => (
            <ClipReveal key={item.number} delayMs={idx * 90}>
              <Card className="h-full p-8 lg:p-10">
                <div className="flex h-full flex-col justify-between gap-10">
                  <div className="flex items-center justify-between">
                    <span className="type-label text-[var(--emerald-bright)]">
                      {item.number}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg-raised)]">
                      {renderIcon(item.number)}
                    </div>
                  </div>
                  <div>
                    <h3 className="type-h3 text-[var(--text)] mb-3">
                      {item.title}
                    </h3>
                    <p className="type-body text-[var(--text-muted)]">
                      {item.body}
                    </p>
                  </div>
                </div>
              </Card>
            </ClipReveal>
          ))}
        </div>
      </Container>

      {/* Mobile horizontal scroll-snap track (82vw cards, next card peeking, snap-center) */}
      <div className="md:hidden">
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[9vw] pb-4"
        >
          {pillarsCopy.items.map((item) => (
            <div
              key={item.number}
              className="w-[82vw] shrink-0 snap-center"
            >
              <Card spotlight={false} className="h-full p-7">
                <div className="flex h-full min-h-[260px] flex-col justify-between gap-8">
                  <div className="flex items-center justify-between">
                    <span className="type-label text-[var(--emerald-bright)]">
                      {item.number}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg-raised)]">
                      {renderIcon(item.number)}
                    </div>
                  </div>
                  <div>
                    <h3 className="type-h3 text-[var(--text)] mb-3">
                      {item.title}
                    </h3>
                    <p className="type-body text-[var(--text-muted)]">
                      {item.body}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>

        {/* Dot indicators */}
        <div
          className="mt-4 flex items-center justify-center gap-1"
          role="tablist"
          aria-label="Pillars navigation"
        >
          {pillarsCopy.items.map((item, idx) => (
            <button
              key={item.number}
              type="button"
              role="tab"
              aria-selected={activeDot === idx}
              aria-label={`Show ${item.title}`}
              onClick={() => scrollToCard(idx)}
              className="inline-flex h-12 w-10 items-center justify-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-250 ${
                  activeDot === idx
                    ? 'w-6 bg-[var(--emerald-bright)]'
                    : 'w-1.5 bg-[var(--line-strong)]'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
