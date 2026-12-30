import React, { useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { fmtDZD } from '@/lib/finance';
import { useI18n } from '@/lib/i18n';
import CountNum from './CountNum';
import { EASE_OUT } from './motionPresets';

function MiniRing({ value, play }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" aria-hidden="true">
      <circle cx="32" cy="32" r={r} fill="none" stroke="hsl(var(--graphite-line))" strokeWidth="5" />
      <g transform="rotate(-90 32 32)">
        <motion.circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="hsl(var(--brand))"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: play ? c - (value / 100) * c : c }}
          transition={{ duration: 1.2, delay: 0.85, ease: EASE_OUT }}
        />
      </g>
      <text x="32" y="36" textAnchor="middle" className="fill-ondark font-heading text-[11px]">
        {value}%
      </text>
    </svg>
  );
}

export default function BalanceCard({ start }) {
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  const money = (value) => fmtDZD(value, lang);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(mx, { stiffness: 110, damping: 22 });
  const rotateX = useSpring(my, { stiffness: 110, damping: 22 });
  const [hovered, setHovered] = useState(false);

  const onMove = (event) => {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set(((event.clientX - rect.left) / rect.width - 0.5) * 22);
    my.set(-((event.clientY - rect.top) / rect.height - 0.5) * 16);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
    setHovered(false);
  };

  return (
    <motion.div
      className="relative mx-auto w-full max-w-md lg:max-w-none"
      initial={{ opacity: 0, y: 32 }}
      animate={start ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
      transition={{ duration: 0.85, delay: 0.3, ease: EASE_OUT }}
    >
      <motion.div
        onMouseMove={onMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={onLeave}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        animate={{ scale: hovered && !reduce ? 1.03 : 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 26 }}
        className={`relative origin-center transition-shadow duration-300 ${
          hovered ? 'shadow-[0_28px_60px_-24px_rgba(0,0,0,0.55)]' : 'shadow-none'
        }`}
      >
        <div className="rounded-t-[26px] border border-b-0 border-graphite-line bg-graphite px-6 pb-7 pt-6 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <p className="font-heading text-[10px] uppercase tracking-[0.26em] text-ondark-faint">{t.balance.available}</p>
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand" />
          </div>

          <CountNum
            value={t.values.balance}
            play={start}
            format={(value) => money(value)}
            className="mt-4 block font-display text-[2.5rem] leading-none text-ondark"
          />

          <div className="relative mt-2.5 h-4">
            <motion.p
              animate={{ opacity: hovered ? 0 : 1, y: hovered ? -5 : 0 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="absolute inset-0 truncate font-body text-[11px] text-ondark-faint"
            >
              {t.balance.recomputed}
            </motion.p>
            <motion.p
              animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 5 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="absolute inset-0 truncate font-body text-[11px] text-ondark-muted"
            >
              {t.balance.lastOp} · − {money(t.values.lastOp)}
            </motion.p>
          </div>

          <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
            {t.balance.categories.map((category, index) => (
              <div key={category.label}>
                <div className="flex items-center justify-between font-body text-[11px]">
                  <span className="text-ondark-muted">{category.label}</span>
                  <span className="tabular-nums text-ondark-faint">{money(category.amount)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-brand"
                    initial={{ width: 0 }}
                    animate={start ? { width: `${(category.amount / 12000) * 100}%` } : { width: 0 }}
                    transition={{ duration: 1.1, delay: 0.55 + index * 0.1, ease: EASE_OUT }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
            <div className="min-w-0">
              <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-ondark-faint">{t.balance.savings}</p>
              <p className="mt-1 font-display text-lg leading-tight text-ondark">{money(t.values.savings)}</p>
              <p className="mt-0.5 truncate font-body text-[10px] text-ondark-faint">{t.balance.goalsCount}</p>
            </div>
            <MiniRing value={t.values.ringPct} play={start} />
          </div>
        </div>

        {/* Socle : patrimoine suivi, en flux, jamais superposé à la carte */}
        <div className="flex items-center justify-between gap-4 rounded-b-[26px] border border-t border-graphite-line bg-graphite-soft px-6 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-ondark-faint">{t.balance.patrimoine}</p>
            <p className="mt-1.5 flex items-center gap-1 font-body text-[10px] text-positive-soft">
              <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.balance.variation}</span>
            </p>
          </div>
          <p className="shrink-0 font-display text-xl leading-none text-ondark">{money(t.values.patrimoine)}</p>
        </div>
      </motion.div>

      <motion.p
        className="mt-4 flex items-start gap-2 pl-1 font-body text-[11px] leading-relaxed text-ink-faint"
        initial={{ opacity: 0 }}
        animate={start ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.6, delay: 1.1 }}
      >
        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-deep" aria-hidden="true" />
        {t.balance.hint}
      </motion.p>
    </motion.div>
  );
}