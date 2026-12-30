import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react';
import { derive, flowsInRange, fmtDZD, fmtMonthLabel, monthRangeBefore } from '@/lib/finance';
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

function Trend({ trend }) {
  if (!trend || trend.pct === null || !Number.isFinite(trend.pct)) return null;
  const up = trend.pct >= 0;
  const good = trend.positive;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const color = good ? 'text-positive' : 'text-negative';
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap ${color}`} title="Par rapport au mois précédent">
      <Icon className="h-3 w-3" aria-hidden="true" />
      <span className="font-heading text-[11px] tabular-nums">{Math.abs(trend.pct)} %</span>
      <span className="font-body text-[10px] text-ink-faint">vs mois dernier</span>
    </span>
  );
}

function Card({ title, caption, value, icon: Icon, tone = 'light', accent = '#E96820', trend, delay = 0, reduce }) {
  const featured = tone === 'featured';
  return (
    <motion.div variants={riseItem(16, 0.5)} whileHover={reduce ? undefined : { y: -5, scale: 1.012 }} transition={{ duration: 0.22 }} className="group relative">
      <div
        className={`relative h-full overflow-hidden rounded-xl border border-t-2 p-5 transition-[border-color,box-shadow] duration-300 ${
          featured
            ? 'border-brand/25 bg-brand/10 group-hover:border-brand/45 group-hover:shadow-[0_16px_34px_-26px_rgba(255,120,31,0.55)]'
            : 'border-paper-line bg-paper-soft group-hover:border-brand/35 group-hover:shadow-[0_16px_34px_-26px_rgba(23,23,23,0.24)]'
        }`}
        style={{ borderTopColor: accent }}
      >
        <div className="flex items-start justify-between">
          <p
            className="font-heading text-[10px] uppercase tracking-[0.22em] text-ink-faint"
          >
            {title}
          </p>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg border bg-paper-soft/70 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${
              featured ? 'border-brand/25' : 'border-paper-line'
            }`}
            style={{ color: accent }}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <p className={`mt-5 font-heading text-[1.6rem] leading-none tracking-tight ${featured ? 'text-brand-deep' : 'text-ink'}`}>
          <CountUp value={value} delay={delay} format={(v) => fmtDZD(v)} />
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <p className="font-body text-[11px] text-ink-faint">{caption}</p>
          <Trend trend={trend} />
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
      <Card reduce={reduce} title="Solde disponible" caption="Solde courant, toutes opérations" value={totals.available} icon={Wallet} tone="featured" accent="#E96820" trend={trends.available} delay={0.1} />
      <Card reduce={reduce} title={`Revenus · ${fmtMonthLabel(monthRange.start)}`} caption="Encaissé pendant la période" value={month.income} icon={ArrowUpRight} accent="#2F7D5B" trend={trends.income} delay={0.25} />
      <Card reduce={reduce} title={`Dépenses · ${fmtMonthLabel(monthRange.start)}`} caption="Débité pendant la période" value={month.expense} icon={ArrowDownRight} accent="#B4553C" trend={trends.expense} delay={0.4} />
      <Card reduce={reduce} title="Épargne réservée" caption="Affectée à vos objectifs" value={totals.savings} icon={PiggyBank} accent="#476B9E" trend={trends.savings} delay={0.55} />
    </motion.div>
  );
}