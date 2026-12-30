import React from 'react';
import { Link } from 'react-router-dom';
import { fmtDZD, fmtMonthLabel } from '@/lib/finance';
import Bar from './Bar';

export default function ReportBudgets({ budgets }) {
  const rows = budgets.filter((b) => b.status !== 'ok').slice(0, 6);
  const severalMonths = new Set(budgets.map((b) => b.month)).size > 1;

  return (
    <section className="h-full rounded-2xl border border-paper-line bg-paper-soft p-5">
      <h3 className="font-heading text-[15px] font-semibold text-ink">Budgets à surveiller</h3>
      {rows.length === 0 && (
        <p className="mt-2 font-body text-[13px] text-ink-muted">
          {budgets.length ? 'Aucun plafond proche ou dépassé sur cette période.' : 'Aucun budget défini sur cette période.'}
        </p>
      )}
      <ul className="mt-4 space-y-4">
        {rows.map((b, i) => (
          <li key={`${b.category_id}-${b.month}`}>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 font-body text-[13px]">
              <Link to={`/budgets?month=${b.month}`} className="text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand">
                {b.category}
                {severalMonths && `, ${fmtMonthLabel(`${b.month}-01`)}`}
              </Link>
              <span className={`font-heading text-[12px] tabular-nums ${b.status === 'exceeded' ? 'text-negative' : 'text-ink'}`}>
                {b.status === 'exceeded' ? `Dépassé de ${fmtDZD(-b.remaining)}` : `Reste ${fmtDZD(b.remaining)}`}
              </span>
            </div>
            <Bar pct={b.pct} delay={i * 0.07} className={b.status === 'exceeded' ? 'bg-negative' : 'bg-brand'} />
            <p className="mt-1 font-body text-[11px] tabular-nums text-ink-muted">{fmtDZD(b.spent)} sur {fmtDZD(b.limit)}, soit {b.pct} %</p>
          </li>
        ))}
      </ul>
    </section>
  );
}