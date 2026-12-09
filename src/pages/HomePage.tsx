import React, { Suspense, lazy, useSyncExternalStore } from 'react';
import { HeroSection } from '../components/sections/HeroSection';
import { ProblemSection } from '../components/sections/ProblemSection';
import { ApproachSection } from '../components/sections/ApproachSection';
import { PillarsSection } from '../components/sections/PillarsSection';
import { ProcessSection } from '../components/sections/ProcessSection';
import { CommunitySection } from '../components/sections/CommunitySection';
import { FoundersSection } from '../components/sections/FoundersSection';
import { ScopeSection } from '../components/sections/ScopeSection';
import { FaqSection } from '../components/sections/FaqSection';
import { FinalCtaSection } from '../components/sections/FinalCtaSection';

const PsychologySection = lazy(
  () => import('../components/sections/PsychologySection')
);

const emptySubscribe = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

const PsychologyFallback: React.FC = () => (
  <section
    id="psychology"
    aria-label="Plan vs. impulse"
    className="cw-section border-t border-[var(--line)] min-h-[420px]"
  />
);

export const HomePage: React.FC = () => {
  // Ensures SSR + initial hydration match cleanly before mounting the lazy chunk
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientTrue,
    getServerFalse
  );

  return (
    <>
      <HeroSection />
      <ProblemSection />
      <ApproachSection />
      <PillarsSection />
      {isClient ? (
        <Suspense fallback={<PsychologyFallback />}>
          <PsychologySection />
        </Suspense>
      ) : (
        <PsychologyFallback />
      )}
      <ProcessSection />
      <CommunitySection />
      <FoundersSection />
      <ScopeSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
};
