import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react';
import { fmtDZD, fmtMonthLabel, comparableRange, periodTrends } from '@/lib/finance';
import CountUp from './CountUp';
import { staggerParent, riseItem } from './motion';
import { useAppText } from '@/lib/i18n';

/* Tendance réelle vs mois précédent — jamais de valeur fictive. */
function useTrends(movements, monthRange, today) {
  return useMemo(() => {
    if (!monthRange) return {};
    const prevRange = comparableRange(monthRange, today);
    const currentEnd = today >= monthRange.start && today < monthRange.end ? today : monthRange.end;
    const currentRange = { start: monthRange.start, end: currentEnd };
    return periodTrends(movements, currentRange, prevRange);
  }, [movements, monthRange, today]);
}

function Trend({ trend, dark }) {
  const t = useAppText();
  if (!trend || trend.pct === null || !Number.isFinite(trend.pct)) return null;
  const up = trend.pct >= 0;
  const good = trend.positive;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const color = dark
    ? good ? 'text-positive-soft' : 'text-negative-soft'
    : good ? 'text-positive' : 'text-negative';
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap ${color}`} title={t('Par rapport au mois précédent')}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      <span className="font-heading text-[11px] tabular-nums">{Math.abs(trend.pct)} %</span>
      <span className={`font-body text-[10px] ${dark ? 'text-ondark-muted' : 'text-ink-muted'}`}>{t('vs mois dernier')}</span>
    </span>
  );
}

function Card({ title, caption, value, icon: Icon, to, tone = 'light', accent = '#E96820', trend, delay = 0, reduce }) {
  const t = useAppText();
  const featured = tone === 'featured';
  return (
    <motion.div variants={riseItem(16, 0.5)} whileHover={reduce ? undefined : { y: -5, scale: 1.012 }} transition={{ duration: 0.22 }} className="group relative">
      <Link to={to} aria-label={t('{title}, {amount}. Ouvrir les opérations liées.', { title, amount: fmtDZD(value) })} className="block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
        <div
          className={`relative h-full overflow-hidden rounded-xl border border-t-2 p-4 transition-[border-color,box-shadow] duration-300 ${
            featured
              ? 'border-graphite-line bg-graphite group-hover:border-brand/65 group-hover:shadow-[0_16px_34px_-26px_rgba(255,120,31,0.55)]'
              : 'border-paper-line bg-paper-soft group-hover:border-brand/35 group-hover:shadow-[0_16px_34px_-26px_rgba(23,23,23,0.24)]'
          }`}
          style={{ borderTopColor: accent }}
        >
          <div className="flex items-start justify-between">
            <p className={`font-heading text-[10px] uppercase tracking-[0.22em] ${featured ? 'text-ondark-muted' : 'text-ink-muted'}`}>
              {title}
            </p>
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${
                featured ? 'border-graphite-line bg-graphite-soft' : 'border-paper-line bg-paper-soft/70'
              }`}
              style={{ color: accent }}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          <p className={`mt-4 font-heading text-[1.45rem] leading-none tracking-tight ${featured ? 'text-brand-soft' : 'text-ink'}`}>
            <CountUp value={value} delay={delay} format={(v) => fmtDZD(v)} />
          </p>

          <div className="mt-2 flex items-center justify-between gap-2">
            <p className={`font-body text-[10px] leading-tight ${featured ? 'text-ondark-muted' : 'text-ink-muted'}`}>{caption}</p>
            <Trend trend={trend} dark={featured} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function StatCards({ totals, month, movements, monthRange, today, intro }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const trends = useTrends(movements, monthRange, today);
  const start = monthRange.start;
  const end = monthRange.end;
  const period = `start=${start}&end=${end}`;

  return (
    <motion.div
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      variants={staggerParent(0.085, reduce ? 0 : intro ? 0.7 : 0.05)}
      initial={reduce ? false : 'hidden'}
      animate="show"
    >
      <Card reduce={reduce} title={t('Solde disponible')} caption={t('Solde courant, toutes opérations')} value={totals.available} icon={Wallet} to="/transactions" tone="featured" accent="#E96820" trend={trends.available} delay={0.1} />
      <Card reduce={reduce} title={`${t('Revenus')} · ${fmtMonthLabel(monthRange.start)}`} caption={t('Encaissé pendant la période')} value={month.income} icon={ArrowUpRight} to={`/transactions?type=income&${period}`} accent="hsl(var(--positive))" trend={trends.income} delay={0.25} />
      <Card reduce={reduce} title={`${t('Dépenses')} · ${fmtMonthLabel(monthRange.start)}`} caption={t('Débité pendant la période')} value={month.expense} icon={ArrowDownRight} to={`/transactions?type=expense&${period}`} accent="hsl(var(--warning))" trend={trends.expense} delay={0.4} />
      <Card reduce={reduce} title={t('Épargne réservée')} caption={t('Affectée à vos objectifs')} value={totals.savings} icon={PiggyBank} to="/objectifs" accent="hsl(var(--brand-deep))" trend={trends.savings} delay={0.55} />
    </motion.div>
  );
}
