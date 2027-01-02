import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Sector } from 'recharts';
import { useReducedMotion } from 'framer-motion';
import { expenseByCategory, fmtDZD, fmtMonthLabel } from '@/lib/finance';
import CountUp from './CountUp';
import { useAppText } from '@/lib/i18n';

const renderActive = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={outerRadius + 6}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
    />
  );
};

export default function ExpenseDonut({ movements, categories, monthRange, intro, compact = false }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const [active, setActive] = useState(null);

  const rows = useMemo(() => {
    const raw = expenseByCategory(movements, monthRange, categories);
    const total = raw.reduce((s, r) => s + r.total, 0);
    return { raw, total };
  }, [movements, monthRange, categories]);

  return (
    <div className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-4">
      <h2 className="font-heading text-[15px] font-semibold tracking-tight text-ink">{t('Répartition des dépenses')}</h2>
      <p className="mt-1 font-body text-[11px] text-ink-faint">{fmtMonthLabel(monthRange.start)}</p>

      <div className="mt-2 grid grid-cols-[minmax(104px,0.85fr)_minmax(0,1.15fr)] items-center gap-1 sm:gap-3">
        <div className={`relative w-full ${compact ? 'h-[158px]' : 'h-[190px]'}`}>
          {rows.total > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={rows.raw}
                  dataKey="total"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="88%"
                  paddingAngle={2}
                  stroke="none"
                  activeIndex={active === null ? undefined : active}
                  activeShape={renderActive}
                  onMouseEnter={(_, index) => setActive(index)}
                  onMouseLeave={() => setActive(null)}
                  isAnimationActive={!reduce}
                  animationDuration={850}
                  animationBegin={reduce ? 0 : intro ? 700 : 0}
                >
                  {rows.raw.map((r, i) => (
                    <Cell key={r.id || i} fill={r.color || '#8A8A8A'} opacity={active === null || active === i ? 1 : 0.45} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center font-body text-[11px] text-ink-faint">
              <span>{t('Aucune dépense ce mois-ci.')}</span>
              <Link to="/transactions?type=expense" className="font-heading text-[10px] text-brand-ink underline-offset-4 hover:underline">{t('Ajouter une dépense')}</Link>
            </div>
          )}

          {rows.total > 0 && <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-heading text-[9px] uppercase tracking-[0.14em] text-ink-faint">{t('Total')}</span>
            <span className="mt-1 max-w-full truncate px-1 font-heading text-[11px] text-ink sm:text-[13px]">
              <CountUp value={rows.total} delay={0.4} format={(v) => fmtDZD(v)} />
            </span>
          </div>}
        </div>

      <ul className="min-w-0 space-y-1">
        {rows.raw.slice(0, compact ? 4 : 5).map((r, i) => {
          const pct = rows.total > 0 ? Math.round((r.total / rows.total) * 100) : 0;
          return (
            <li
              key={r.id || i}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className={`flex min-w-0 items-center gap-2 rounded-md px-1.5 py-1.5 font-body text-[11px] transition-colors duration-200 ${
                active === i ? 'bg-paper text-ink' : 'text-ink-muted'
              }`}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white" style={{ backgroundColor: r.color || '#8A8A8A' }} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              <span className="shrink-0 font-heading text-[10px] tabular-nums text-ink-faint">{pct}%</span>
            </li>
          );
        })}
      </ul>
      </div>

    </div>
  );
}
