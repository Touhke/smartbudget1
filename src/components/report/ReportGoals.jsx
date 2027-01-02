import React from 'react';
import { Link } from 'react-router-dom';
import { fmtDZD } from '@/lib/finance';
import { goalProgressColor } from '@/components/dash/icons';
import Bar from './Bar';
import { useAppText } from '@/lib/i18n';

export default function ReportGoals({ goals }) {
  const t = useAppText();
  return (
    <section className="sb-hover-card rounded-xl border border-paper-line bg-paper-soft p-4 sm:p-5">
      <h3 className="font-heading text-[15px] font-semibold text-ink">
        <Link to="/objectifs" className="underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand">{t('Épargne')}</Link>
      </h3>
      {goals.length === 0 && <p className="mt-2 font-body text-[13px] text-ink-muted">{t("Aucun objectif d'épargne pour le moment.")}</p>}
      <ul className="mt-4 space-y-5">
        {goals.map((g, i) => (
          <li key={g.id} className="rounded-lg border border-paper-line bg-paper/70 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-body text-[13px]">
              <span className="font-medium text-ink">{g.name}</span>
              <span className="font-heading text-[11px] tabular-nums text-ink">
                {g.contributed < 0 ? '−' : '+'} {fmtDZD(Math.abs(g.contributed))} {t('sur la période')}
              </span>
            </div>
            <Bar pct={g.pct} delay={i * 0.07} color={goalProgressColor(g.pct)} />
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2 font-body text-[11px] tabular-nums text-ink-muted">
              <span>{fmtDZD(g.saved)} {t('sur')} {fmtDZD(g.target)}</span>
              <span className={`font-heading font-semibold ${g.remaining === 0 ? 'text-positive' : 'text-ink'}`}>
                {g.remaining === 0 ? t('Atteint') : `${g.pct} %`}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
