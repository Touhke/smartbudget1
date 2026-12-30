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
        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <p className="font-body text-[14px] leading-relaxed text-ink">{report.narrative.summary}</p>
          <ul className="space-y-2">
            {report.narrative.suggestions.map((s) => (
              <li key={s.title} className="flex gap-2.5 font-body text-[13px] text-ink">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                {s.title}
              </li>
            ))}
          </ul>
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