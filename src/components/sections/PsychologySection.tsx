import React, { useState } from 'react';
import { psychologyCopy } from '../../content/copy';
import { Container } from '../layout/Container';
import { PlanImpulseGraphic } from '../ui/PlanImpulseGraphic';
import { FadeUp, RevealHeading, ScaleReveal } from '../ui/Reveal';

export const PsychologySection: React.FC = () => {
  const [mode, setMode] = useState<'follow' | 'break'>('follow');

  return (
    <section
      id="psychology"
      aria-labelledby="psychology-heading"
      className="cw-section relative border-t border-[var(--line)]"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="type-label text-[var(--emerald-bright)] mb-3">
              {psychologyCopy.eyebrow}
            </p>
            <RevealHeading id="psychology-heading" className="type-display-l text-[var(--text)]">
              {psychologyCopy.heading}
            </RevealHeading>
          </div>

          <div
            role="group"
            aria-label="Execution mode toggle"
            className="grid w-full grid-cols-2 rounded-full border border-[var(--line-strong)] bg-[var(--bg-raised)] p-1 lg:w-auto lg:shrink-0 lg:inline-grid"
          >
            <button
              type="button"
              aria-pressed={mode === 'follow'}
              onClick={() => setMode('follow')}
              className={`min-h-[48px] rounded-full px-4 sm:px-6 text-[0.875rem] font-medium whitespace-nowrap transition-colors duration-250 cursor-pointer ${
                mode === 'follow'
                  ? 'bg-[var(--emerald-bright)] text-[var(--on-emerald)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {psychologyCopy.toggleFollow}
            </button>
            <button
              type="button"
              aria-pressed={mode === 'break'}
              onClick={() => setMode('break')}
              className={`min-h-[48px] rounded-full px-4 sm:px-6 text-[0.875rem] font-medium whitespace-nowrap transition-colors duration-250 cursor-pointer ${
                mode === 'break'
                  ? 'bg-[var(--silver-2)] text-[var(--on-emerald)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {psychologyCopy.toggleBreak}
            </button>
          </div>
        </div>

        {/* Architectural hairline frame matching #pillars stage (no rounded card box) */}
        <ScaleReveal>
          <div className="relative w-full overflow-hidden rounded-[4px] border border-[rgba(212,216,220,0.12)] cw-stage-grid px-3 py-5 sm:px-8 sm:py-7">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-[rgba(212,216,220,0.30)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r border-t border-[rgba(212,216,220,0.30)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-[rgba(212,216,220,0.30)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-[rgba(212,216,220,0.30)]"
            />

            <PlanImpulseGraphic
              mode={mode}
              className="h-auto max-h-[250px] w-full"
            />
          </div>

          <FadeUp className="mt-5 flex flex-col gap-2">
            <p className="type-label text-[11px] text-[var(--text-dim)]">
              {psychologyCopy.microDisclaimer}
            </p>
            <p className="font-serif text-[clamp(1.25rem,2.2vw,1.75rem)] leading-[1.25] text-[var(--text)] max-w-[46ch]">
              {psychologyCopy.caption}
            </p>
          </FadeUp>
        </ScaleReveal>
      </Container>
    </section>
  );
};

export default PsychologySection;
