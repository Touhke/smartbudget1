import React from 'react';
import { Link } from 'react-router-dom';
import { fmtDZD, fmtMonthLabel } from '@/lib/finance';
import { goalProgressColor } from '@/components/dash/icons';
import Bar from './Bar';

const estimate = (g) => {
  if (g.remaining === 0) return 'Objectif atteint.';
  if (!g.reached_in) return "Pas d'estimation : aucun rythme d'épargne régulier sur les 3 derniers mois.";
  return `Estimation : ${fmtMonthLabel(`${g.reached_in}-01`)}, si vous versez ${fmtDZD(g.monthly_pace)} par mois (moyenne des 3 derniers mois).`;
};

export default function ReportGoals({ goals }) {
  return (
    <section className="sb-hover-card h-full rounded-2xl border border-paper-line bg-paper-soft p-5">
      <h3 className="font-heading text-[15px] font-semibold text-ink">
        <Link to="/objectifs" className="underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand">Épargne</Link>
      </h3>
      {goals.length === 0 && <p className="mt-2 font-body text-[13px] text-ink-muted">Aucun objectif d'épargne pour le moment.</p>}
      <ul className="mt-4 space-y-5">
        {goals.map((g, i) => (
          <li key={g.id}>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 font-body text-[13px]">
              <span className="text-ink">{g.name}</span>
              <span className="font-heading text-[12px] tabular-nums text-ink">
                {g.contributed < 0 ? '−' : '+'} {fmtDZD(Math.abs(g.contributed))} sur la période
              </span>
            </div>
            <Bar pct={g.pct} delay={i * 0.07} color={goalProgressColor(g.pct)} />
            <p className="mt-1 font-body text-[11px] tabular-nums text-ink-muted">{fmtDZD(g.saved)} sur {fmtDZD(g.target)}, soit {g.pct} %</p>
            <p className="mt-1 font-body text-[12px] leading-relaxed text-ink-muted">{estimate(g)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}