import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { fmtDZD, fmtMonthLabel } from '@/lib/finance';
import { budgetProgressColor } from '@/components/dash/icons';
import Bar from './Bar';

export default function ReportBudgets({ budgets }) {
  const reduce = useReducedMotion();
  const rows = budgets.filter((b) => b.status !== 'ok').slice(0, 4);
  const severalMonths = new Set(budgets.map((b) => b.month)).size > 1;

  return (
    <motion.section
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ duration: 0.25 }}
      className="sb-hover-card h-full rounded-2xl border border-paper-line bg-paper-soft p-4 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-heading text-[15px] font-semibold text-ink">Budgets à surveiller</h3>
        {rows.length > 0 && <span className="rounded-full bg-brand/10 px-2 py-1 font-heading text-[10px] text-brand-ink">{rows.length}</span>}
      </div>
      {rows.length === 0 && (
        <p className="mt-2 font-body text-[13px] text-ink-muted">
          {budgets.length ? 'Aucun plafond proche ou dépassé sur cette période.' : 'Aucun budget défini sur cette période.'}
        </p>
      )}
      <ul className="mt-3 space-y-2">
        {rows.map((b, i) => (
          <motion.li
            key={`${b.category_id}-${b.month}`}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.05 }}
            className="rounded-lg border border-paper-line/80 px-3 py-2.5"
          >
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 font-body text-[12px]">
              <Link to={`/budgets?month=${b.month}`} className="font-medium text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand">
                {b.category}
                {severalMonths && `, ${fmtMonthLabel(`${b.month}-01`)}`}
              </Link>
              <span className={`font-heading text-[11px] tabular-nums ${b.status === 'exceeded' ? 'text-negative' : 'text-ink'}`}>
                {b.status === 'exceeded' ? `Dépassé de ${fmtDZD(-b.remaining)}` : `Reste ${fmtDZD(b.remaining)}`}
              </span>
            </div>
            <Bar thin pct={b.pct} delay={i * 0.05} color={budgetProgressColor({ ratio: b.pct / 100, alert: b.status === 'near', exceeded: b.status === 'exceeded' })} />
            <p className="mt-1 font-body text-[10px] tabular-nums text-ink-muted">{fmtDZD(b.spent)} sur {fmtDZD(b.limit)} · {b.pct} %</p>
          </motion.li>
        ))}
      </ul>
      {budgets.filter((b) => b.status !== 'ok').length > rows.length && (
        <Link to={`/budgets?month=${rows[0]?.month || ''}`} className="mt-3 inline-flex font-body text-[11px] text-brand-ink hover:underline">
          Voir tous les budgets concernés
        </Link>
      )}
    </motion.section>
  );
}