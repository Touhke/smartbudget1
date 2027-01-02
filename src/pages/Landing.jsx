import React from 'react';
import AmbientLayer from '@/components/landing/AmbientLayer';
import LandingNav from '@/components/landing/LandingNav';
import Hero from '@/components/landing/Hero';
import FeatureCards from '@/components/landing/FeatureCards';
import ChartSection from '@/components/landing/ChartSection';
import PillarsSection from '@/components/landing/PillarsSection';
import SandboxSection from '@/components/landing/SandboxSection';
import ClosingSection from '@/components/landing/ClosingSection';
import SiteFooter from '@/components/landing/SiteFooter';

export default function Landing() {
  return (
    <div className="sb-page relative min-h-screen bg-paper text-ink-muted">
      <AmbientLayer />
      <div className="relative z-10">
        <a className="sb-skip-link" href="#landing-content">Passer au contenu</a>
        <LandingNav start />
        <main id="landing-content" tabIndex={-1}>
          <Hero start />
          <FeatureCards />
          <ChartSection />
          <PillarsSection />
          <SandboxSection />
          <ClosingSection />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
