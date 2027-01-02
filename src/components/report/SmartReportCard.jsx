import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, MessageCircle, Sparkles } from 'lucide-react';
import useSmartReport from '@/hooks/useSmartReport';
import { fmtDZD, fmtMonthLabel } from '@/lib/finance';
import ReportHeader from './ReportHeader';
import { useAppText, useI18n } from '@/lib/i18n';

const changesTitle = 'font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted';

/* Aperçu du bilan du mois sélectionné, sur le tableau de bord. */
/** @param {{ finance: { monthRange: { start: string, end: string }, userId: string, today: string, version: string } }} props */
export default function SmartReportCard({ finance }) {
  const { monthRange } = finance;
  const { lang } = useI18n();
  const t = useAppText();
  const smart = useSmartReport(monthRange, { ...finance, language: lang });
  const reduce = useReducedMotion();
  const { report } = smart;
  const changes = report?.figures.changes?.slice(0, 2) || [];
  const maxChange = Math.max(1, ...changes.flatMap((change) => [change.total, change.previous]));

  return (
    <motion.section
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ duration: 0.25 }}
      className="sb-hover-card flex flex-col rounded-2xl border border-paper-line border-t-brand bg-paper-soft p-4 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)] sm:p-4 [border-top-width:3px]"
    >
      <ReportHeader smart={smart} periodLabel={fmtMonthLabel(monthRange.start)} canRemove={false} />
      {report ? (
        <div className="mt-4 grid items-start gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)]">
          <section className="min-w-0 rounded-xl border border-paper-line bg-paper p-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className={changesTitle}>{t('Évolutions par catégorie')}</h3>
              {report.figures.previous && <span className="font-body text-[11px] text-ink-muted">{t('vs')} {report.figures.previous.label}</span>}
            </div>
            {changes.length ? (
              <ul className="mt-3 divide-y divide-paper-line">
                {changes.map((change) => {
                  const increased = change.delta > 0;
                  const TrendIcon = increased ? ArrowUpRight : ArrowDownRight;
                  return (
                  <li key={change.id || change.name} className="py-2 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        {change.id ? (
                          <Link
                            to={`/transactions?type=expense&category=${encodeURIComponent(change.id)}&start=${report.figures.period.start}&end=${report.figures.period.end}`}
                            className="font-heading text-[13px] font-semibold text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand"
                          >
                            {change.name}
                          </Link>
                        ) : <span className="font-heading text-[13px] font-semibold text-ink">{change.name}</span>}
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-heading text-[10px] tabular-nums ${increased ? 'bg-warning-soft text-warning-foreground' : 'bg-positive/10 text-positive'}`}>
                          <TrendIcon className="h-3 w-3" aria-hidden="true" />
                          {change.pct === null ? fmtDZD(Math.abs(change.delta)) : `${Math.abs(change.pct)} %`}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1.5" aria-label={`${change.name}, comparaison des dépenses`}>
                        <div className="flex items-center gap-2">
                          <span className="w-16 shrink-0 font-body text-[10px] text-ink-muted">{t('Actuelle')}</span>
                          <span className="h-2 rounded-full bg-brand" style={{ width: `${Math.max(3, (change.total / maxChange) * 100)}%` }} />
                          <span className="shrink-0 font-heading text-[10px] tabular-nums text-ink">{fmtDZD(change.total)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-16 shrink-0 font-body text-[10px] text-ink-muted">{t('Précédente')}</span>
                          <span className="h-2 rounded-full bg-graphite/35" style={{ width: `${Math.max(3, (change.previous / maxChange) * 100)}%` }} />
                          <span className="shrink-0 font-heading text-[10px] tabular-nums text-ink-muted">{fmtDZD(change.previous)}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 font-body text-[12px] leading-relaxed text-ink-muted">{t('Aucune variation de catégorie marquante sur cette période.')}</p>
            )}
          </section>

          <section className="min-w-0 rounded-xl border border-graphite-line bg-graphite p-3.5 text-ondark">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-graphite">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ondark">{t('Pistes à suivre')}</h3>
            </div>
            <ul className="mt-3 divide-y divide-graphite-line">
              {report.narrative.suggestions.slice(0, 2).map((suggestion, index) => (
                <li key={suggestion.title} className="flex gap-3 py-2 first:pt-0 last:pb-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 font-heading text-[10px] text-brand-soft">0{index + 1}</span>
                  <div className="min-w-0">
                    <p className="font-heading text-[12px] font-semibold leading-snug">{suggestion.title}</p>
                    <p className="mt-1 font-body text-[11px] leading-relaxed text-ondark-muted">{suggestion.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        !smart.empty && (
          <p className="mt-2 max-w-xl font-body text-[13px] leading-relaxed text-ink-muted">
            {t('Ce qui a changé, l’état de vos budgets et deux ou trois pistes pour la suite. L’IA reçoit uniquement des totaux, jamais le libellé de vos opérations.')}
          </p>
        )
      )}
      <div className="mt-3 flex flex-wrap gap-2 border-t border-paper-line pt-3">
        {report && (
          <Link to={`/rapports?start=${monthRange.start}&end=${monthRange.end}`} className="group inline-flex min-h-10 items-center gap-2 rounded-lg bg-brand px-3.5 py-2 font-heading text-[12px] font-semibold text-graphite outline-none transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
            {t('Voir le bilan détaillé')}
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        )}
        <Link to="/assistant" className="group inline-flex min-h-10 items-center gap-2 rounded-lg border border-paper-line bg-paper px-3.5 py-2 font-heading text-[12px] font-medium text-ink outline-none transition-colors hover:border-brand/50 hover:bg-brand/5 focus-visible:ring-2 focus-visible:ring-brand">
          <MessageCircle className="h-3.5 w-3.5 text-brand-deep" aria-hidden="true" />
          {t("Poser une question à l'assistant")}
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.section>
  );
}
