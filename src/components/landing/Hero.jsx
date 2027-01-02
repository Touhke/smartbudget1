import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/AuthContext';
import BalanceCard from './BalanceCard';
import BrandButton from './BrandButton';
import { childRise, EASE_OUT, maskLine, staggerParent } from './motionPresets';

export default function Hero({ start }) {
  const reduce = useReducedMotion();
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const parallax = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative mx-auto flex min-h-[94vh] w-full max-w-6xl flex-col justify-center px-6 pb-24 pt-32"
    >
      <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div style={reduce ? undefined : { y: parallax, opacity: fade }}>
          <motion.div initial="hidden" animate={start ? 'show' : 'hidden'} variants={staggerParent(0.08, 0.18)}>
            <motion.p
              variants={childRise(12)}
              className="flex items-center gap-3 font-heading text-[11px] uppercase tracking-[0.3em] text-ink-faint"
            >
              <motion.span
                className="h-[2px] w-8 origin-left rounded-full bg-brand"
                initial={{ scaleX: 0 }}
                animate={start ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.6, delay: 0.3, ease: EASE_OUT }}
              />
              {t.hero.eyebrow}
            </motion.p>

            <h1 className="mt-7 font-heading text-[clamp(2.9rem,7.4vw,5rem)] font-medium leading-[0.98] tracking-tight text-ink">
              <span className="block overflow-hidden pb-1">
                <motion.span variants={maskLine(0.8)} className="block">
                  {t.hero.title1}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span variants={maskLine(0.8)} className="block">
                  {t.hero.title2} <span className="font-display italic text-brand-deep">{t.hero.accent}</span>.
                </motion.span>
              </span>
            </h1>

            <motion.p variants={childRise(18)} className="mt-7 max-w-lg font-body text-base leading-relaxed text-ink-muted">
              {t.hero.body}
            </motion.p>

            <motion.div variants={childRise(16)} className="mt-10 flex flex-wrap items-center gap-3">
              <BrandButton href={isAuthenticated ? '/dashboard' : '/login?returnTo=/dashboard'} size="lg" icon={ArrowRight}>
                {t.hero.cta}
              </BrandButton>
              <BrandButton href="#analyse" variant="ghost" size="lg">
                {t.hero.ctaSecondary}
              </BrandButton>
            </motion.div>

            <motion.p variants={childRise(10)} className="mt-8 flex items-center gap-2 font-body text-[12px] text-ink-faint">
              <ShieldCheck className="h-3.5 w-3.5 text-positive" />
              {t.hero.note}
            </motion.p>
          </motion.div>
        </motion.div>

        <BalanceCard start={start} />
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-6 hidden justify-center sm:flex"
        initial={{ opacity: 0 }}
        animate={start ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.7, delay: 1.1 }}
      >
        <div className="flex flex-col items-center gap-2">
          <span className="font-heading text-[9px] uppercase tracking-[0.3em] text-ink-faint">{t.hero.scroll}</span>
          <div className="relative h-12 w-px overflow-hidden bg-paper-line">
            <motion.span
              className="absolute left-0 top-0 h-4 w-px bg-brand"
              animate={reduce ? {} : { y: [-16, 48] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: EASE_OUT }}
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
