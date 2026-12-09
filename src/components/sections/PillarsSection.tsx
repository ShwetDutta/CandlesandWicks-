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
        return <PillarMacroIcon className="w-6 h-6" />;
      case '02':
        return <PillarAlgoIcon className="w-6 h-6" />;
      case '03':
        return <PillarPsychologyIcon className="w-6 h-6" />;
      default:
        return <PillarEducationIcon className="w-6 h-6" />;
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
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="mb-10 sm:mb-12">
          <p className="type-label text-[var(--emerald-bright)] mb-3">
            {pillarsCopy.eyebrow}
          </p>
          <RevealHeading id="pillars-heading" className="type-display-l text-[var(--text)]">
            {pillarsCopy.heading}
          </RevealHeading>
        </div>

        {/* Desktop 2x2 grid */}
        <div className="hidden md:grid grid-cols-2 gap-6">
          {pillarsCopy.items.map((item, idx) => (
            <ClipReveal key={item.number} delayMs={idx * 75} className="h-full">
              <Card className="h-full p-7 lg:p-9">
                <div className="flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <span className="type-label text-[var(--emerald-bright)]">
                      {item.number}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg-raised)]">
                      {renderIcon(item.number)}
                    </div>
                  </div>
                  <div>
                    <h3 className="type-h3 text-[var(--text)] mb-2.5">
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
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[9vw] pb-3"
        >
          {pillarsCopy.items.map((item) => (
            <div key={item.number} className="w-[82vw] shrink-0 snap-center">
              <Card spotlight={false} className="h-full p-6">
                <div className="flex min-h-[210px] flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <span className="type-label text-[var(--emerald-bright)]">
                      {item.number}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg-raised)]">
                      {renderIcon(item.number)}
                    </div>
                  </div>
                  <div>
                    <h3 className="type-h3 text-[var(--text)] mb-2">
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
          className="mt-2 flex items-center justify-center gap-1"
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
