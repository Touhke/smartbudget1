import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { fmtDZD } from '@/lib/finance';
import { useI18n } from '@/lib/i18n';
import { EASE_OUT, fadeUp, revealRule, viewportOnce } from './motionPresets';

const W = 600;
const H = 260;
const PAD = 34;
const MAX = 44000;

const FLOW = [
  { income: 37000, expense: 29800 },
  { income: 34200, expense: 26100 },
  { income: 39500, expense: 31200 },
  { income: 36800, expense: 28400 },
  { income: 40100, expense: 24700 },
  { income: 37000, expense: 21250 },
];

const ICONS = { income: TrendingUp, expense: TrendingDown, savings: Wallet };

const xAt = (index) => PAD + (index * (W - PAD * 2)) / (FLOW.length - 1);
const yAt = (value) => H - PAD - (value / MAX) * (H - PAD * 2);
const linePath = (key) =>
  FLOW.map((row, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)} ${yAt(row[key]).toFixed(1)}`).join(' ');
const areaPath = `${linePath('expense')} L ${xAt(FLOW.length - 1)} ${H - PAD} L ${xAt(0)} ${H - PAD} Z`;
const TIMES = FLOW.map((_, i) => i / (FLOW.length - 1));
const DX = FLOW.map((_, i) => xAt(i) - xAt(0));
const DY = FLOW.map((row) => yAt(row.expense) - yAt(FLOW[0].expense));

export default function ChartSection() {
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  const [hovered, setHovered] = useState(null);

  return (
    <section id="analyse" className="relative overflow-hidden bg-graphite py-24 text-ondark">
      <motion.div {...revealRule()} className="absolute inset-x-0 top-0 h-[2px] origin-left bg-brand" />
      <div className="pointer-events-none absolute left-0 top-0 h-16 w-px bg-white/15" />

      <div className="relative mx-auto w-full max-w-6xl px-6">
        <div className="grid gap-12 lg:grid-cols-[1.45fr_0.55fr] lg:items-center">
          <div>
            <motion.div {...fadeUp(0, 20)}>
              <p className="font-heading text-[11px] uppercase tracking-[0.3em] text-brand">{t.chart.eyebrow}</p>
              <h2 className="mt-4 font-heading text-[2.1rem] leading-tight text-ondark sm:text-[2.6rem]">
                {t.chart.title} <span className="font-display italic text-brand">{t.chart.accent}</span>
              </h2>
            </motion.div>

            <motion.div
              className="relative mt-8 overflow-hidden rounded-[28px] border border-graphite-line bg-graphite-soft/70 p-4 sm:p-6"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={viewportOnce}
              transition={{ duration: 0.75, ease: EASE_OUT }}
            >
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
                {[0, 1, 2, 3].map((row) => (
                  <motion.line
                    key={row}
                    x1={PAD}
                    x2={W - PAD}
                    y1={PAD + (row * (H - PAD * 2)) / 3}
                    y2={PAD + (row * (H - PAD * 2)) / 3}
                    stroke="hsl(0 0% 100% / 0.08)"
                    strokeWidth="1"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={viewportOnce}
                    transition={{ duration: 0.5, delay: row * 0.06 }}
                  />
                ))}

                <motion.path
                  d={areaPath}
                  fill="hsl(var(--brand) / 0.14)"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.8, delay: 0.5 }}
                />
                <motion.path
                  d={linePath('income')}
                  fill="none"
                  stroke="hsl(var(--positive-soft))"
                  strokeWidth="2"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 1.3, delay: 0.15, ease: EASE_OUT }}
                />
                <motion.path
                  d={linePath('expense')}
                  fill="none"
                  stroke="hsl(var(--brand))"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 1.3, ease: EASE_OUT }}
                />

                {FLOW.map((row, index) => (
                  <g key={`dot-${index}`}>
                    <motion.circle
                      cx={xAt(index)}
                      cy={yAt(row.expense)}
                      r={hovered === index ? 5.5 : 4}
                      fill="hsl(var(--graphite))"
                      stroke="hsl(var(--brand))"
                      strokeWidth="2"
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={viewportOnce}
                      transition={{ duration: 0.34, delay: 0.4 + index * 0.09, ease: EASE_OUT }}
                    />
                    <circle
                      cx={xAt(index)}
                      cy={yAt(row.expense)}
                      r="16"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHovered(index)}
                      onMouseLeave={() => setHovered(null)}
                    />
                    {hovered === index && (
                      <text
                        x={xAt(index)}
                        y={yAt(row.expense) - 14}
                        textAnchor="middle"
                        className="fill-ondark font-heading text-[11px]"
                      >
                        {fmtDZD(row.expense, lang)}
                      </text>
                    )}
                  </g>
                ))}

                {!reduce && (
                  <motion.g
                    animate={{ x: DX, y: DY }}
                    transition={{ duration: 11, repeat: Infinity, ease: 'linear', times: TIMES }}
                  >
                    <circle cx={xAt(0)} cy={yAt(FLOW[0].expense)} r="10" fill="hsl(var(--brand) / 0.18)" />
                    <circle cx={xAt(0)} cy={yAt(FLOW[0].expense)} r="3.6" fill="hsl(var(--brand))" />
                  </motion.g>
                )}

                {t.chart.months.map((month, index) => (
                  <text
                    key={`label-${month}`}
                    x={xAt(index)}
                    y={H - 10}
                    textAnchor="middle"
                    className={`font-body text-[10px] transition-colors duration-300 ${
                      hovered === index ? 'fill-ondark' : 'fill-ondark-faint'
                    }`}
                  >
                    {month}
                  </text>
                ))}
              </svg>

              <div className="mt-2 flex flex-wrap items-center gap-5 font-body text-[12px] text-ondark-faint">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand" /> {t.chart.legendExpense}
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-positive-soft" /> {t.chart.legendIncome}
                </span>
                <span>{t.chart.legendNote}</span>
              </div>
            </motion.div>
          </div>

          <div className="space-y-4">
            {t.chart.stats.map((stat, index) => {
              const Icon = ICONS[stat.key];
              return (
                <motion.div key={stat.key} {...fadeUp(0.1 + index * 0.09, 20)}>
                  <motion.div
                    whileHover={reduce ? {} : { x: 5 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                    className="group relative overflow-hidden rounded-xl border border-paper-line bg-paper-soft p-5 transition-colors duration-300 hover:border-brand"
                  >
                    <span className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-brand transition-transform duration-500 group-hover:scale-y-100" />
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-heading text-[11px] uppercase tracking-[0.22em] text-ink-faint">{stat.label}</p>
                      <Icon className="h-4 w-4 shrink-0 text-brand-deep" />
                    </div>
                    <p className="mt-3 font-display text-[1.7rem] leading-none text-ink">{fmtDZD(stat.value, lang)}</p>
                    <p className="mt-2 font-body text-[12px] text-ink-muted">{stat.hint}</p>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}