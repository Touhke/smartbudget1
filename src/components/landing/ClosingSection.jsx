import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/AuthContext';
import BrandButton from './BrandButton';
import { EASE_OUT, revealRule, viewportOnce } from './motionPresets';

export default function ClosingSection() {
  const reduce = useReducedMotion();
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();

  return (
    <>
      <div className="relative overflow-hidden border-y border-paper-line py-4">
        <motion.div
          className="flex w-max gap-10"
          animate={reduce ? {} : { x: ['0%', '-50%'] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-10">
              {t.closing.ticker.map((word) => (
                <span
                  key={word + copy}
                  className="flex items-center gap-10 font-heading text-[11px] uppercase tracking-[0.3em] text-ink-faint"
                >
                  {word}
                  <span className="text-brand">·</span>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      <section className="relative mx-auto w-full max-w-6xl px-6 pb-24 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.75, ease: EASE_OUT }}
          className="relative overflow-hidden rounded-[28px] border border-graphite-line bg-graphite px-6 py-14 text-center sm:px-16 sm:py-16"
        >
          <motion.div
            {...revealRule(0.05)}
            className="absolute inset-x-0 top-0 h-[3px] origin-left bg-brand"
          />
          <span className="pointer-events-none absolute bottom-8 left-8 hidden h-2.5 w-2.5 bg-brand sm:block" />
          <span className="pointer-events-none absolute right-8 top-8 hidden h-px w-16 bg-white/20 sm:block" />

          <div className="relative">
            <p className="font-heading text-[11px] uppercase tracking-[0.3em] text-brand">{t.closing.eyebrow}</p>
            <h2 className="mx-auto mt-5 max-w-2xl font-heading text-[2.1rem] leading-tight text-ondark sm:text-[2.9rem]">
              {t.closing.title} <span className="font-display italic text-brand">{t.closing.accent}</span>
            </h2>
            <p className="mx-auto mt-5 max-w-lg font-body text-[0.95rem] leading-relaxed text-ondark-muted">{t.closing.body}</p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <BrandButton href={isAuthenticated ? '/dashboard' : '/login?returnTo=/dashboard'} size="lg" icon={ArrowRight}>
                {t.closing.cta}
              </BrandButton>
              <BrandButton href="#fonctionnalites" variant="ghostDark" size="lg">
                {t.closing.secondary}
              </BrandButton>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
