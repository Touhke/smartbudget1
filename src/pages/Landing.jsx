import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import AmbientLayer from '@/components/landing/AmbientLayer';
import IntroOverlay from '@/components/landing/IntroOverlay';
import LandingNav from '@/components/landing/LandingNav';
import Hero from '@/components/landing/Hero';
import FeatureCards from '@/components/landing/FeatureCards';
import ChartSection from '@/components/landing/ChartSection';
import PillarsSection from '@/components/landing/PillarsSection';
import SandboxSection from '@/components/landing/SandboxSection';
import ClosingSection from '@/components/landing/ClosingSection';
import SiteFooter from '@/components/landing/SiteFooter';

/* 11 lettres × 68 ms, puis une courte tenue et le rideau. */
const HOLD = 1180;
const CLOSE = 1930;
const HOLD_REDUCED = 650;
const CLOSE_REDUCED = 900;

export default function Landing() {
  const reduce = useReducedMotion();
  const [showIntro, setShowIntro] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const hold = reduce ? HOLD_REDUCED : HOLD;
    const close = reduce ? CLOSE_REDUCED : CLOSE;
    const leave = setTimeout(() => setExiting(true), hold);
    const done = setTimeout(() => setShowIntro(false), close);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, [reduce]);

  const skipIntro = () => {
    setExiting(true);
    setTimeout(() => setShowIntro(false), 760);
  };

  return (
    <div className="sb-page relative min-h-screen bg-paper text-ink-muted">
      <AmbientLayer />
      {showIntro && <IntroOverlay exiting={exiting} onSkip={skipIntro} />}
      <div className="relative z-10">
        <LandingNav start={exiting} />
        <main>
          <Hero start={exiting} />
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