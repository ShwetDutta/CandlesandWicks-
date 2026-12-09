import React, { Suspense, lazy } from 'react';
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

export const HomePage: React.FC = () => {
  return (
    <>
      <HeroSection />
      <ProblemSection />
      <ApproachSection />
      <PillarsSection />
      <Suspense
        fallback={
          <section
            id="psychology"
            aria-label="Plan vs. impulse loading"
            className="border-t border-[var(--line)] py-[clamp(96px,14vw,200px)] min-h-[520px]"
          />
        }
      >
        <PsychologySection />
      </Suspense>
      <ProcessSection />
      <CommunitySection />
      <FoundersSection />
      <ScopeSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
};
