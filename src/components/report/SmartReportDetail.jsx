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
import { useAppText, useI18n } from '@/lib/i18n';

function Synthesis({ figures, summary, t }) {
  const cells = [
    { label: t('Revenus'), value: figures.income, tone: 'text-positive' },
    { label: t('Dépenses'), value: figures.expense, tone: 'text-brand-ink' },
    { label: t('Résultat net'), value: figures.net, tone: figures.net < 0 ? 'text-negative' : 'text-ink' },
    { label: t('Versé à l’épargne'), value: figures.savings_in, tone: 'text-brand-ink' },
    { label: t('Retiré de l’épargne'), value: figures.savings_out, tone: 'text-ink-muted' },
    { label: t('Opérations'), value: figures.count, format: (value) => t('{count} transactions', { count: Math.round(value) }), tone: 'text-ink' },
  ];
  return (
    <div className="mt-5 grid gap-5 border-t border-paper-line pt-5 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="min-w-0">
        <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-brand-ink">{t('Lecture de la période')}</p>
        <p className="mt-2 font-body text-[14px] leading-relaxed text-ink">{summary}</p>
        <p className="mt-3 border-l-2 border-brand/60 pl-3 font-body text-[11px] leading-relaxed text-ink-muted">
          {t('Le résultat net correspond aux revenus moins les dépenses. Les transferts d’épargne sont présentés séparément et ne représentent pas le solde disponible.')}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
        {cells.map(({ label, value, tone, format }) => (
          <div key={label} className="min-w-0 border-t border-paper-line pt-2.5">
            <dt className="font-body text-[10px] text-ink-muted">{label}</dt>
            <dd className={`mt-1 font-heading text-[1rem] font-semibold tabular-nums ${tone}`}>
              <CountUp value={value} format={format || ((amount) => fmtDZD(amount))} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* Bilan complet de la période choisie dans Rapports. */
export default function SmartReportDetail({ range, finance }) {
  const { lang } = useI18n();
  const t = useAppText();
  const smart = useSmartReport(range, { ...finance, language: lang });
  const { report } = smart;
  const label = t('du {start} au {end}', { start: fmtDate(range.start), end: fmtDate(range.end) });

  return (
    <div key={`${range.start}_${range.end}_${report?.generated_at || ''}`} className="space-y-4">
      <Reveal>
        <section className="rounded-2xl border border-paper-line border-t-brand bg-paper-soft p-5 [border-top-width:3px]">
          <ReportHeader smart={smart} periodLabel={label} canRemove />
          {report && <Synthesis figures={report.figures} summary={report.narrative.summary} t={t} />}
          {!report && !smart.loading && (
            <p className="mt-3 max-w-2xl font-body text-[13px] leading-relaxed text-ink-muted">
              {smart.empty
                ? t('Cette période ne contient aucune opération à analyser.')
                : t('Générez le bilan pour obtenir une synthèse, les évolutions de vos catégories et des pistes liées à vos chiffres.')}
            </p>
          )}
        </section>
      </Reveal>
      {report && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Reveal><ReportChanges figures={report.figures} text={report.narrative.changes} /></Reveal>
          <Reveal delay={0.07}><ReportBudgets budgets={report.figures.budgets} /></Reveal>
          <Reveal delay={0.05}><ReportGoals goals={report.figures.goals} /></Reveal>
          <Reveal delay={0.12}><ReportActions suggestions={report.narrative.suggestions} end={range.end} /></Reveal>
        </div>
      )}
    </div>
  );
}