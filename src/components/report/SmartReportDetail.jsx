import React from 'react';
import Reveal from '@/components/dash/Reveal';
import CountUp from '@/components/dash/CountUp';
import useSmartReport from '@/hooks/useSmartReport';
import { fmtDate, fmtDZD } from '@/lib/finance';
import ReportHeader from './ReportHeader';
import ReportChanges from './ReportChanges';
import ReportBudgets from './ReportBudgets';
import ReportGoals from './ReportGoals';
import ReportActions from './ReportActions';

function Synthesis({ figures, summary }) {
  const cells = [
    ['Revenus', figures.income],
    ['Dépenses', figures.expense],
    ['Résultat net', figures.net],
    ["Versé à l'épargne", figures.savings_in],
    ["Retiré de l'épargne", figures.savings_out],
  ];
  return (
    <>
      <p className="mt-4 max-w-3xl font-body text-[15px] leading-relaxed text-ink">{summary}</p>
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-paper-line pt-4 sm:grid-cols-3 lg:grid-cols-5">
        {cells.map(([label, value]) => (
          <div key={label}>
            <dt className="font-body text-[12px] text-ink-muted">{label}</dt>
            <dd className="mt-1 font-heading text-[1.1rem] font-semibold tabular-nums text-ink">
              <CountUp value={value} format={(v) => fmtDZD(v)} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 font-body text-[12px] text-ink-muted">Le résultat net est la différence entre revenus et dépenses. L'épargne est comptée à part, et ce n'est pas votre solde disponible.</p>
    </>
  );
}

/* Bilan complet de la période choisie dans Rapports. */
export default function SmartReportDetail({ range, finance }) {
  const smart = useSmartReport(range, finance);
  const { report } = smart;
  const label = `du ${fmtDate(range.start)} au ${fmtDate(range.end)}`;

  return (
    <div key={`${range.start}_${range.end}_${report?.generated_at || ''}`} className="space-y-4">
      <Reveal>
        <section className="rounded-2xl border border-paper-line border-t-brand bg-paper-soft p-5 [border-top-width:3px]">
          <ReportHeader smart={smart} periodLabel={label} canRemove />
          {report && <Synthesis figures={report.figures} summary={report.narrative.summary} />}
          {!report && !smart.loading && (
            <p className="mt-3 max-w-2xl font-body text-[13px] leading-relaxed text-ink-muted">
              {smart.empty
                ? 'Cette période ne contient aucune opération à analyser.'
                : 'Générez le bilan pour obtenir une synthèse, les évolutions de vos catégories et des pistes liées à vos chiffres.'}
            </p>
          )}
        </section>
      </Reveal>
      {report && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal className="h-full"><ReportChanges figures={report.figures} text={report.narrative.changes} /></Reveal>
          <Reveal className="h-full" delay={0.07}><ReportBudgets budgets={report.figures.budgets} /></Reveal>
          <Reveal className="h-full" delay={0.05}><ReportGoals goals={report.figures.goals} /></Reveal>
          <Reveal className="h-full" delay={0.12}><ReportActions suggestions={report.narrative.suggestions} end={range.end} /></Reveal>
        </div>
      )}
    </div>
  );
}