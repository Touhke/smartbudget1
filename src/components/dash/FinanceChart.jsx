import React, { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion, useReducedMotion } from 'framer-motion';
import { appLocale, dailySeries, fmtDZD, fmtMonthLabel, flowsInRange, isoLocal, monthlySeries, parseISO } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

const INCOME_COLOR = 'hsl(var(--positive))';
const EXPENSE_COLOR = 'hsl(var(--negative))';

const PERIODS = [
  { key: '7J', label: '7D', days: 7 },
  { key: '30J', label: '30D', days: 30 },
  { key: '3M', months: 3 },
  { key: '6M', months: 6 },
  { key: '1A', label: '1Y', months: 12 },
];

function ChartTooltip({ active, payload, label, t }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl border border-paper-line bg-paper-soft px-3 py-2 shadow-md">
      <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-ink-faint">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="mt-1 flex items-center gap-2 font-body text-[12px] text-ink">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry.stroke }} aria-hidden="true" />
          <span className="text-ink-muted">{t(entry.dataKey === 'income' ? 'Revenus' : 'Dépenses')}</span>
          <span className="ml-auto font-heading">{fmtDZD(entry.value)}</span>
        </p>
      ))}
    </div>
  );
}

export default function FinanceChart({ movements, today, monthRange, compact = false }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const [period, setPeriod] = useState('30J');
  const active = PERIODS.find((p) => p.key === period) || PERIODS[1];

  // En mode « mois sélectionné » (dashboard), on dessine le mois jour par jour
  // et on masque les raccourcis 7J/30J/... Sinon on garde les plages glissantes.
  const scoped = Boolean(monthRange);

  const series = useMemo(() => {
    if (scoped) {
      return dailySeries(movements, monthRange);
    }
    if (active.days) {
      const base = parseISO(today);
      const rows = [];
      for (let i = active.days - 1; i >= 0; i -= 1) {
        const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
        const iso = isoLocal(d);
        const flows = flowsInRange(movements, { start: iso, end: iso });
        rows.push({
          label: d.toLocaleDateString(appLocale(), { day: '2-digit', month: 'short' }),
          income: flows.income,
          expense: flows.expense,
        });
      }
      return rows;
    }
    return monthlySeries(movements, 0, active.months, today).map((r) => ({
      label: r.label,
      income: r.income,
      expense: r.expense,
    }));
  }, [active, movements, today, scoped, monthRange]);

  return (
    <div className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-[15px] font-semibold tracking-tight text-ink">{t('Évolution de vos finances')}</h2>
          <p className="mt-1 font-body text-[11px] text-ink-faint">
            {scoped ? t('Revenus et dépenses · {month}', { month: fmtMonthLabel(monthRange.start) }) : t('Revenus et dépenses enregistrés')}
          </p>
        </div>

        <div className={`flex items-center gap-1 rounded-lg border border-paper-line bg-paper p-1 ${scoped ? 'hidden' : ''}`}>
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={`relative min-h-10 rounded-md px-2.5 py-1 font-heading text-[10px] uppercase tracking-[0.12em] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand ${
                period === p.key ? 'text-graphite' : 'text-ink-faint hover:text-ink'
              }`}
              aria-pressed={period === p.key}
            >
              {period === p.key && (
                <motion.span
                  layoutId="sb-period-indicator"
                  className="absolute inset-0 rounded-md bg-brand"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative z-10">{p.label || p.key}</span>
            </button>
          ))}
        </div>
      </div>

      <motion.div
        className={`mt-3 w-full ${compact ? 'h-[200px]' : 'h-[240px]'}`}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.28, delay: 0.04 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="hsl(var(--paper-line))" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#8C877E', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tick={{ fill: '#8C877E', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
            />
            <Tooltip content={<ChartTooltip t={t} />} cursor={{ stroke: '#171717', strokeDasharray: '4 4' }} />
            <Area
              type="monotone"
              dataKey="income"
              stroke={INCOME_COLOR}
              strokeWidth={2}
              fill={INCOME_COLOR}
              fillOpacity={0.08}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'hsl(var(--paper-soft))' }}
              isAnimationActive={!reduce}
              animationDuration={560}
              animationBegin={reduce ? 0 : 0}
            />
            <Area
              type="monotone"
              dataKey="expense"
              stroke={EXPENSE_COLOR}
              strokeWidth={2}
              fill={EXPENSE_COLOR}
              fillOpacity={0.1}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: 'hsl(var(--paper-soft))' }}
              isAnimationActive={!reduce}
              animationDuration={560}
              animationBegin={reduce ? 0 : 70}
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div
        className="mt-2 flex items-center gap-5"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, delay: 0.08 }}
      >
        {[
          { label: t('Revenus'), color: INCOME_COLOR },
          { label: t('Dépenses'), color: EXPENSE_COLOR },
        ].map((l) => (
          <span key={l.label} className="flex items-center gap-2 font-body text-[11px] text-ink-muted">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: l.color }} aria-hidden="true" />
            {l.label}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
