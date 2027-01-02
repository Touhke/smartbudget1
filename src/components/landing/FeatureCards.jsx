import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, BookOpen, ChevronDown, Gauge, MessageCircle, Target } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { EASE_OUT, viewportOnce } from './motionPresets';

const ICONS = { registre: BookOpen, budgets: Gauge, epargne: Target, assistant: MessageCircle };
const DARK = new Set(['budgets']);
const RING = 2 * Math.PI * 28;

const entrance = (index) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: viewportOnce,
  transition: { duration: 0.68, delay: index * 0.09, ease: EASE_OUT },
});

function CardVisual({ kind, active, dark, labels, preview }) {
  const track = dark ? 'bg-white/[0.12]' : 'bg-paper-line';

  if (kind === 'registre') {
    const rows = [
      { w: 54, v: '2 400' },
      { w: 38, v: '37 000' },
      { w: 62, v: '1 800' },
    ];
    return (
      <div className="mt-6 space-y-2">
        {rows.map((row, index) => (
          <motion.div
            key={row.v}
            className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 ${
              dark ? 'border-white/10 bg-white/[0.04]' : 'border-paper-line bg-paper'
            }`}
            animate={{ x: active ? 6 : 0, borderColor: active ? 'hsl(var(--brand) / 0.55)' : undefined }}
            transition={{ duration: 0.35, delay: index * 0.04, ease: EASE_OUT }}
          >
            <span className={`h-1.5 rounded-full ${dark ? 'bg-white/25' : 'bg-graphite/25'}`} style={{ width: `${row.w}%` }} />
            <span className={`shrink-0 font-body text-[10px] tabular-nums ${dark ? 'text-ondark-faint' : 'text-ink-faint'}`}>
              {row.v}
            </span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (kind === 'budgets') {
    const bars = [
      { width: 62, hover: 84 },
      { width: 78, hover: 96 },
    ];
    return (
      <div className="mt-6 space-y-3">
        {bars.map((bar, index) => (
          <div key={index}>
            <div className="flex justify-between font-body text-[10px]">
              <span className={dark ? 'text-ondark-muted' : 'text-ink-muted'}>{labels[index]}</span>
              <span className={`tabular-nums ${dark ? 'text-ondark-faint' : 'text-ink-faint'}`}>{active ? bar.hover : bar.width}%</span>
            </div>
            <div className={`mt-1.5 h-2 overflow-hidden rounded-full ${track}`}>
              <motion.div
                className="h-full rounded-full bg-brand"
                animate={{ width: `${active ? bar.hover : bar.width}%` }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'assistant') {
    return (
      <div className="mt-6 space-y-2.5">
        <motion.div
          className="ml-auto w-fit max-w-[88%] rounded-lg rounded-br-sm bg-brand/15 px-3 py-2 font-body text-[10px] leading-relaxed text-brand-ink"
          animate={{ x: active ? -4 : 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
        >
          {preview.assistantQuestion}
        </motion.div>
        <motion.div
          className="flex gap-2 rounded-lg border border-paper-line bg-paper px-3 py-2.5"
          animate={{ x: active ? 4 : 0 }}
          transition={{ duration: 0.35, delay: 0.04, ease: EASE_OUT }}
        >
          <MessageCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-deep" aria-hidden="true" />
          <span className="space-y-1.5">
            <span className="block h-1.5 w-28 max-w-full rounded-full bg-graphite/15" />
            <span className="block h-1.5 w-20 max-w-full rounded-full bg-graphite/10" />
          </span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mt-5 flex items-center gap-4">
      <svg viewBox="0 0 72 72" className="h-16 w-16 shrink-0" aria-hidden="true">
        <circle cx="36" cy="36" r="28" fill="none" stroke={dark ? 'hsl(0 0% 100% / 0.14)' : 'hsl(var(--paper-line))'} strokeWidth="5" />
        <g transform="rotate(-90 36 36)">
          <motion.circle
            cx="36"
            cy="36"
            r="28"
            fill="none"
            stroke="hsl(var(--brand))"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={RING}
            initial={{ strokeDashoffset: RING }}
            animate={{ strokeDashoffset: RING * (1 - (active ? 0.58 : 0.4)) }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          />
        </g>
        <text
          x="36"
          y="40"
          textAnchor="middle"
          className={`font-heading text-[12px] ${dark ? 'fill-ondark' : 'fill-ink'}`}
        >
          {active ? '58%' : '40%'}
        </text>
      </svg>
      <div className={`space-y-1 font-body text-[11px] ${dark ? 'text-ondark-faint' : 'text-ink-faint'}`}>
        <p className={dark ? 'text-ondark-muted' : 'text-ink-muted'}>3 objectifs</p>
        <p>56 500 DA réservés</p>
      </div>
    </div>
  );
}

function FeatureCard({ feature, index, open, onToggle }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const Icon = ICONS[feature.id];
  const dark = DARK.has(feature.id);
  const active = hovered || open;

  return (
    <motion.div {...entrance(index)} className="relative" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <motion.button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        whileHover={reduce ? {} : { y: -5 }}
        whileTap={{ scale: 0.995 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[22px] border p-6 text-left transition-colors duration-300 ${
          dark
            ? 'border-graphite-line bg-graphite text-ondark'
            : 'border-paper-line bg-paper-soft text-ink'
        } ${open ? 'border-brand' : ''} ${!open && (dark ? 'hover:border-brand/70' : 'hover:border-brand/60')}`}
      >
        <span
          className={`absolute inset-x-0 top-0 h-[3px] origin-left bg-brand transition-transform duration-500 ${
            active ? 'scale-x-100' : 'scale-x-0'
          }`}
        />

        <div className="flex items-start justify-between gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand">
            <Icon className="h-[18px] w-[18px] text-graphite" aria-hidden="true" />
          </span>
          <div className="flex items-center gap-2.5">
            <span className={`font-display text-[11px] tracking-[0.16em] ${dark ? 'text-ondark-faint' : 'text-ink-faint'}`}>
              0{index + 1}
            </span>
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE_OUT }}>
              <ChevronDown className={`h-4 w-4 ${dark ? 'text-ondark-faint' : 'text-ink-faint'}`} aria-hidden="true" />
            </motion.span>
          </div>
        </div>

        <CardVisual kind={feature.id} active={active} dark={dark} labels={feature.labels} preview={feature.preview} />

        <h3 className={`mt-5 font-heading text-[1.16rem] leading-snug ${dark ? 'text-ondark' : 'text-ink'}`}>{feature.title}</h3>
        <p className={`mt-2 grow font-body text-[14px] leading-relaxed ${dark ? 'text-ondark-muted' : 'text-ink-muted'}`}>
          {feature.text}
        </p>

        <span
          className={`mt-5 inline-flex items-center gap-1.5 font-heading text-[11px] uppercase tracking-[0.2em] ${
            dark ? 'text-brand' : 'text-brand-ink'
          }`}
        >
          {open ? feature.closeLabel : feature.openLabel}
          <ArrowRight
            className={`h-3 w-3 transition-transform duration-300 ${open ? 'rotate-90' : 'group-hover:translate-x-1'}`}
            aria-hidden="true"
          />
        </span>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.36, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.055 } } }}
              className="mt-3 space-y-2.5 rounded-xl border-l-2 border-brand bg-paper-soft px-4 py-4"
            >
              {feature.points.map((point) => (
                <motion.li
                  key={point}
                  variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.34, ease: EASE_OUT } } }}
                  className="flex gap-2.5 font-body text-[13.5px] leading-relaxed text-ink-muted"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
                  {point}
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FeatureCards() {
  const { t } = useI18n();
  const [openId, setOpenId] = useState(null);

  return (
    <section id="fonctionnalites" className="relative mx-auto w-full max-w-6xl px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.68, ease: EASE_OUT }}
        className="max-w-2xl"
      >
        <p className="font-heading text-[11px] uppercase tracking-[0.3em] text-brand-ink">{t.features.eyebrow}</p>
        <h2 className="mt-4 font-heading text-[2.1rem] leading-tight text-ink sm:text-[2.6rem]">
          {t.features.title} <span className="font-display italic text-brand-deep">{t.features.accent}</span>
        </h2>
        <p className="mt-4 font-body text-[0.95rem] leading-relaxed text-ink-muted">{t.features.body}</p>
      </motion.div>

      <div className="mt-10 grid items-start gap-5 md:grid-cols-2 xl:grid-cols-4">
        {t.features.items.map((feature, index) => (
          <FeatureCard
            key={feature.id}
            feature={{
              ...feature,
              openLabel: t.features.open,
              closeLabel: t.features.close,
              labels: t.balance.categories.slice(0, 2).map((category) => category.label),
              preview: t.features.preview,
            }}
            index={index}
            open={openId === feature.id}
            onToggle={() => setOpenId(openId === feature.id ? null : feature.id)}
          />
        ))}
      </div>
    </section>
  );
}