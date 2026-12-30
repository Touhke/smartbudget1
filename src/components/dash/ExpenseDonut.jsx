import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Sector } from 'recharts';
import { useReducedMotion } from 'framer-motion';
import { Info } from 'lucide-react';
import { expenseByCategory, fmtDZD } from '@/lib/finance';
import CountUp from './CountUp';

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
  const [active, setActive] = useState(null);

  const rows = useMemo(() => {
    const raw = expenseByCategory(movements, monthRange, categories);
    const total = raw.reduce((s, r) => s + r.total, 0);
    return { raw, total };
  }, [movements, monthRange, categories]);

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-soft p-5">
      <h2 className="font-heading text-[15px] font-semibold tracking-tight text-ink">Répartition des dépenses</h2>
      <p className="mt-1 font-body text-[11px] text-ink-faint">Mois en cours</p>

      <div className={`relative mt-2 w-full ${compact ? 'h-[150px]' : 'h-[190px]'}`}>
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
          <div className="flex h-full items-center justify-center font-body text-[12px] text-ink-faint">
            Aucune dépense ce mois-ci.
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-ink-faint">Total</span>
          <span className="mt-1 font-heading text-[1.05rem] text-ink">
            <CountUp value={rows.total} delay={0.4} format={(v) => fmtDZD(v)} />
          </span>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        {rows.raw.slice(0, compact ? 4 : 5).map((r, i) => {
          const pct = rows.total > 0 ? Math.round((r.total / rows.total) * 100) : 0;
          return (
            <li
              key={r.id || i}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className={`flex items-center gap-2 rounded-md px-1 py-1 font-body text-[12px] transition-colors duration-200 ${
                active === i ? 'bg-paper text-ink' : 'text-ink-muted'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.color || '#8A8A8A' }} aria-hidden="true" />
              <span className="truncate">{r.name}</span>
              <span className="ml-auto shrink-0 font-heading text-[11px] text-ink-faint">{pct}%</span>
            </li>
          );
        })}
      </ul>

      {!compact && <div className="mt-3 flex items-start gap-2 rounded-xl bg-brand/10 px-3 py-2.5">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-deep" aria-hidden="true" />
        <p className="font-body text-[11px] leading-relaxed text-brand-ink">
          {rows.total > 0
            ? "Surveillez les catégories qui dépassent 30 % : ce sont souvent elles qui mangent votre marge."
            : 'Aucune dépense ce mois-ci — saisissez vos premières opérations pour voir la répartition.'}
        </p>
      </div>}
    </div>
  );
}