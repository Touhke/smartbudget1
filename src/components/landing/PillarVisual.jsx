import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { fmtDZD } from '@/lib/finance';
import { useI18n } from '@/lib/i18n';

const BARS = [42, 66, 34, 78, 55, 88, 61];
const ARC = 'M 26 104 A 74 74 0 0 1 174 104';

const CARD = 'relative h-64 w-full overflow-hidden rounded-[26px] border border-paper-line bg-paper-soft p-5';

export default function PillarVisual({ kind }) {
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();

  if (kind === 'ledger') {
    return (
      <div className={CARD}>
        <div className="flex items-center justify-between">
          <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-ink-faint">{t.visual.flows}</p>
          <p className="font-body text-[10px] text-ink-faint">{t.visual.sixMonths}</p>
        </div>
        <div className="mt-4 flex h-36 items-end gap-2">
          {BARS.map((height, index) => (
            <motion.div
              key={index}
              className={`flex-1 rounded-t-md ${index === 5 ? 'bg-graphite' : 'bg-brand'}`}
              initial={{ height: 0 }}
              whileInView={{ height: `${height}%` }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-paper-line pt-3">
          <span className="font-body text-[10px] text-ink-faint">{t.visual.recomputedBalance}</span>
          <span className="font-display text-base text-ink">{fmtDZD(t.values.balance, lang)}</span>
        </div>
      </div>
    );
  }

  if (kind === 'gauge') {
    return (
      <div className={CARD}>
        <div className="relative mx-auto h-40 w-56">
          <svg viewBox="0 0 200 120" className="h-full w-full">
            <path d={ARC} fill="none" stroke="hsl(var(--paper-line))" strokeWidth="9" strokeLinecap="round" />
            <motion.path
              d={ARC}
              fill="none"
              stroke="hsl(var(--brand))"
              strokeWidth="9"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 0.82 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
            <line x1="174" y1="104" x2="163" y2="88" stroke="hsl(var(--positive))" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <motion.div
            className="absolute bottom-0 left-1/2 h-24 w-[2px] origin-bottom rounded-full bg-ink/80"
            initial={{ rotate: -62 }}
            animate={reduce ? { rotate: 34 } : { rotate: [-62, 34, 8, -62] }}
            transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="absolute bottom-0 left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1 rounded-full bg-ink" />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-body text-[10px] text-ink-faint">{t.visual.gaugeNote}</span>
          <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 font-heading text-[9px] uppercase tracking-[0.18em] text-brand-ink">
            {t.visual.neverBlocking}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${CARD} flex items-center justify-center`}>
      <div className="absolute h-44 w-44 rounded-full border border-brand/30" />
      <div className="absolute h-32 w-32 rounded-full border border-positive/30" />
      <motion.div
        className="absolute h-44 w-44"
        animate={reduce ? {} : { rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      >
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-brand" />
      </motion.div>
      <motion.div
        className="absolute h-32 w-32"
        animate={reduce ? {} : { rotate: -360 }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
      >
        <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-positive" />
      </motion.div>
      <div className="relative text-center">
        <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-ink-faint">{t.visual.savings}</p>
        <p className="mt-1 font-display text-xl text-ink">{fmtDZD(t.values.savings, lang)}</p>
        <p className="mt-1 font-body text-[10px] text-ink-faint">{t.visual.goalsNamed}</p>
      </div>
    </div>
  );
}