import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react';
import { derive, flowsInRange, fmtDZD, monthRangeBefore } from '@/lib/finance';
import CountUp from './CountUp';
import { staggerParent, riseItem } from './motion';

/* Tendance réelle vs mois précédent — jamais de valeur fictive. */
function useTrends(movements, monthRange, month) {
  return useMemo(() => {
    if (!monthRange) return {};
    const prevRange = monthRangeBefore(monthRange);
    const prevFlows = flowsInRange(movements, prevRange);
    // État à la veille du mois, puis à la fin du mois sélectionné.
    const before = derive((movements || []).filter((m) => m.date < monthRange.start), 0);
    const after = derive((movements || []).filter((m) => m.date <= monthRange.end), 0);

    const pct = (cur, base) => {
      const b = Math.abs(base);
      if (!Number.isFinite(b) || b === 0) return cur === 0 ? 0 : null;
      return Math.round(((cur - base) / b) * 100);
    };

    return {
      available: { pct: pct(after.available, before.available), positive: after.available >= before.available },
      income: { pct: pct(month.income, prevFlows.income), positive: month.income >= prevFlows.income },
      expense: { pct: pct(month.expense, prevFlows.expense), positive: month.expense <= prevFlows.expense },
      savings: { pct: pct(after.savings, before.savings), positive: after.savings >= before.savings },
    };
  }, [movements, monthRange, month]);
}

function Trend({ trend, dark }) {
  if (!trend || trend.pct === null || !Number.isFinite(trend.pct)) return null;
  const up = trend.pct >= 0;
  const good = trend.positive;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const color = good ? 'text-positive' : 'text-negative';
  return (
    <span className={`inline-flex items-center gap-1 ${color}`} title="Par rapport au mois précédent">
      <Icon className="h-3 w-3" aria-hidden="true" />
      <span className="font-heading text-[11px] tabular-nums">{Math.abs(trend.pct)} %</span>
      <span className={`font-body text-[10px] ${dark ? 'text-ondark-faint' : 'text-ink-faint'}`}>vs mois dernier</span>
    </span>
  );
}

function Card({ title, caption, value, icon: Icon, tone = 'light', trend, delay = 0, reduce }) {
  const dark = tone === 'dark';
  return (
    <motion.div variants={riseItem(16, 0.5)} whileHover={reduce ? undefined : { y: -4 }} className="group relative">
      <div
        className={`relative h-full overflow-hidden rounded-2xl border p-5 transition-[border-color,box-shadow] duration-300 ${
          dark
            ? 'border-graphite bg-graphite group-hover:shadow-[0_18px_44px_-24px_rgba(23,23,23,0.7)]'
            : 'border-paper-line bg-paper-soft group-hover:border-brand/45 group-hover:shadow-[0_18px_44px_-28px_rgba(23,23,23,0.35)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-brand transition-transform duration-500 group-hover:scale-x-100"
        />

        <div className="flex items-start justify-between">
          <p
            className={`font-heading text-[10px] uppercase tracking-[0.22em] ${dark ? 'text-ondark-faint' : 'text-ink-faint'}`}
          >
            {title}
          </p>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105 ${
              dark ? 'border-white/15 text-brand' : 'border-paper-line text-ink-muted group-hover:border-brand/40 group-hover:text-brand-deep'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <p className={`mt-5 font-heading text-[1.6rem] leading-none tracking-tight ${dark ? 'text-brand' : 'text-ink'}`}>
          <CountUp value={value} delay={delay} format={(v) => fmtDZD(v)} />
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <p className={`font-body text-[11px] ${dark ? 'text-ondark-muted' : 'text-ink-faint'}`}>{caption}</p>
          <Trend trend={trend} dark={dark} />
        </div>
      </div>
    </motion.div>
  );
}

export default function StatCards({ totals, month, movements, monthRange, intro }) {
  const reduce = useReducedMotion();
  const trends = useTrends(movements, monthRange, month);

  return (
    <motion.div
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      variants={staggerParent(0.085, reduce ? 0 : intro ? 0.7 : 0.05)}
      initial={reduce ? false : 'hidden'}
      animate="show"
    >
      <Card reduce={reduce} title="Solde disponible" caption="Solde courant, toutes opérations" value={totals.available} icon={Wallet} tone="dark" trend={trends.available} delay={0.1} />
      <Card reduce={reduce} title="Revenus du mois" caption="Encaissé depuis le 1er" value={month.income} icon={ArrowUpRight} trend={trends.income} delay={0.25} />
      <Card reduce={reduce} title="Dépenses du mois" caption="Débité depuis le 1er" value={month.expense} icon={ArrowDownRight} trend={trends.expense} delay={0.4} />
      <Card reduce={reduce} title="Épargne réservée" caption="Affectée à vos objectifs" value={totals.savings} icon={PiggyBank} trend={trends.savings} delay={0.55} />
    </motion.div>
  );
}