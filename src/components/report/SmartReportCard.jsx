import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import useSmartReport from '@/hooks/useSmartReport';
import { fmtMonthLabel } from '@/lib/finance';
import ReportHeader from './ReportHeader';

const link = 'group inline-flex items-center gap-1 font-body text-[13px] text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand';

/* Aperçu du bilan du mois sélectionné, sur le tableau de bord. */
/** @param {{ finance: { monthRange: { start: string, end: string }, userId: string, today: string, version: string } }} props */
export default function SmartReportCard({ finance }) {
  const { monthRange } = finance;
  const smart = useSmartReport(monthRange, finance);
  const reduce = useReducedMotion();
  const { report } = smart;

  return (
    <motion.section
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ duration: 0.25 }}
      className="sb-hover-card rounded-2xl border border-paper-line border-t-brand bg-paper-soft p-5 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)] [border-top-width:3px]"
    >
      <ReportHeader smart={smart} periodLabel={fmtMonthLabel(monthRange.start)} canRemove={false} />
      {report ? (
        <div className="mt-5 space-y-5">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="min-w-0"
          >
            <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-ink-faint">En bref</p>
            <p className="mt-2.5 max-w-3xl font-body text-[13px] leading-[1.7] text-ink">{report.narrative.summary}</p>
            <dl className="mt-5 grid grid-cols-2 gap-y-3 border-t border-paper-line/80 pt-4 sm:grid-cols-4 sm:gap-0">
              {[
                ['Revenus', report.figures.income, 'text-positive'],
                ['Dépenses', report.figures.expense, 'text-negative'],
                ['Résultat net', report.figures.net, 'text-ink'],
                ['Épargne versée', report.figures.savings_in, 'text-brand-deep'],
              ].map(([label, value, tone], index) => (
                <div key={label} className={`min-w-0 sm:pr-3 ${index ? 'sm:border-l sm:border-paper-line/80 sm:pl-3' : ''}`}>
                  <dt className="font-body text-[10px] text-ink-muted">{label}</dt>
                  <dd className={`mt-1.5 truncate font-heading text-[13px] font-semibold tabular-nums ${tone}`}>
                    {new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Number(value) || 0)} DA
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <div className="border-t border-paper-line/80 pt-4">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand/10 text-brand-deep">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-ink-faint">À regarder</p>
            </div>
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.08 } } }}
              className="mt-3 divide-y divide-paper-line/70"
            >
              {report.narrative.suggestions.map((s, index) => (
                <motion.li
                  key={s.title}
                  variants={{ hidden: { opacity: 0, x: 8 }, show: { opacity: 1, x: 0, transition: { duration: 0.3 } } }}
                  className="flex gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-heading text-[10px] ${index === 0 ? 'bg-brand/15 text-brand-ink' : index === 1 ? 'bg-positive/10 text-positive' : 'bg-secondary text-ink-muted'}`}>
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-[12px] font-semibold leading-snug text-ink">{s.title}</p>
                    <p className="mt-1 font-body text-[11px] leading-relaxed text-ink-muted">{s.text}</p>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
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
    </motion.section>
  );
}