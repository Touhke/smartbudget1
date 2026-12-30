import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import PillarVisual from './PillarVisual';
import { fadeSide, fadeUp, viewportOnce } from './motionPresets';

function Pillar({ pillar, index }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], [44, -44]);
  const flip = index % 2 === 1;

  return (
    <div ref={ref} className="grid items-center gap-10 md:grid-cols-2">
      <motion.div {...(flip ? fadeSide(0, 48) : fadeSide(0, -48))} className={flip ? 'md:order-2' : ''}>
        <p className="font-heading text-[11px] uppercase tracking-[0.3em] text-brand-ink">{pillar.label}</p>
        <h3 className="mt-4 font-heading text-[1.6rem] leading-snug text-ink sm:text-[1.95rem]">{pillar.title}</h3>
        <p className="mt-4 font-body text-[0.95rem] leading-relaxed text-ink-muted">{pillar.text}</p>
        <p className="mt-5 border-l-2 border-brand/60 pl-4 font-body text-[13px] leading-relaxed text-ink-faint">
          {pillar.note}
        </p>
      </motion.div>

      <motion.div style={reduce ? undefined : { y: drift }} className={flip ? 'md:order-1' : ''}>
        <motion.div {...(flip ? fadeSide(0.06, -36, -1.5) : fadeSide(0.06, 36, 1.5))}>
          <PillarVisual kind={pillar.kind} />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function PillarsSection() {
  const { t } = useI18n();

  return (
    <section id="principe" className="relative mx-auto w-full max-w-6xl px-6 py-24">
      <motion.div {...fadeUp(0, 20)} className="mx-auto max-w-2xl text-center">
        <p className="font-heading text-[11px] uppercase tracking-[0.3em] text-brand-ink">{t.pillars.eyebrow}</p>
        <h2 className="mt-4 font-heading text-[2.1rem] leading-tight text-ink sm:text-[2.6rem]">
          {t.pillars.title} <span className="font-display italic text-brand-deep">{t.pillars.accent}</span>
        </h2>
        <p className="mt-4 font-body text-[0.95rem] leading-relaxed text-ink-muted">{t.pillars.body}</p>
      </motion.div>

      <div className="mt-16 space-y-24">
        {t.pillars.items.map((pillar, index) => (
          <Pillar key={pillar.id} pillar={pillar} index={index} />
        ))}
      </div>
    </section>
  );
}