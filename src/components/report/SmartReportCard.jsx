import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useSmartReport from '@/hooks/useSmartReport';
import { fmtMonthLabel } from '@/lib/finance';
import ReportHeader from './ReportHeader';

const link = 'group inline-flex items-center gap-1 font-body text-[13px] text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand';

/* Aperçu du bilan du mois sélectionné, sur le tableau de bord. */
export default function SmartReportCard({ finance }) {
  const { monthRange } = finance;
  const smart = useSmartReport(monthRange, finance);
  const { report } = smart;

  return (
    <section className="rounded-2xl border border-paper-line border-t-brand bg-paper-soft p-5 [border-top-width:3px]">
      <ReportHeader smart={smart} periodLabel={fmtMonthLabel(monthRange.start)} />
      {report ? (
        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(180px,0.8fr)]">
          <div>
            <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-ink-faint">En bref</p>
            <p className="mt-2 font-body text-[13px] leading-relaxed text-ink">{report.narrative.summary}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-paper-line pt-3 sm:grid-cols-4">
              {[
                ['Revenus', report.figures.income],
                ['Dépenses', report.figures.expense],
                ['Résultat net', report.figures.net],
                ['Épargne versée', report.figures.savings_in],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="font-body text-[10px] text-ink-muted">{label}</dt>
                  <dd className="mt-1 truncate font-heading text-[12px] font-semibold tabular-nums text-ink">{new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Number(value) || 0)} DA</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-lg bg-brand/5 p-3.5">
            <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-brand-ink">À regarder</p>
            <ul className="mt-2 space-y-3">
              {report.narrative.suggestions.map((s) => (
                <li key={s.title} className="border-l-2 border-brand/45 pl-3">
                  <p className="font-heading text-[12px] font-semibold text-ink">{s.title}</p>
                  <p className="mt-0.5 font-body text-[11px] leading-relaxed text-ink-muted">{s.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        !smart.empty && (
          <p className="mt-2 max-w-xl font-body text-[13px] leading-relaxed text-ink-muted">
            Ce qui a changé, l'état de vos budgets et deux ou trois pistes pour la suite. L'IA reçoit uniquement des totaux, jamais le libellé de vos opérations.
          </p>
        )
      )}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        {report && (
          <Link to={`/rapports?start=${monthRange.start}&end=${monthRange.end}`} className={link}>
            Voir le bilan détaillé
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        )}
        <Link to="/assistant" className={link}>
          Poser une question à l'assistant
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}