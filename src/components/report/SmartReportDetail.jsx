import React, { useMemo, useState } from 'react';
import { FileDown, Loader2 } from 'lucide-react';
import Reveal from '@/components/dash/Reveal';
import CountUp from '@/components/dash/CountUp';
import useSmartReport from '@/hooks/useSmartReport';
import { budgetUsage, comparableRange, expenseByCategory, fmtDate, fmtDZD, flowsInRange, goalAllocated } from '@/lib/finance';
import ReportHeader, { exportReport } from './ReportHeader';
import ReportChanges from './ReportChanges';
import ReportBudgets from './ReportBudgets';
import ReportGoals from './ReportGoals';
import ReportActions from './ReportActions';
import { useAppText, useI18n } from '@/lib/i18n';
import { lineButton } from '@/components/dash/formStyles';

function localSnapshot(range, finance, language) {
  const current = flowsInRange(finance.movements, range);
  const previousRange = comparableRange(range, finance.today);
  const previous = flowsInRange(finance.movements, previousRange);
  const currentByCategory = expenseByCategory(finance.movements, range, finance.categories);
  const previousByCategory = expenseByCategory(finance.movements, previousRange, finance.categories);
  const currentMap = new Map(currentByCategory.map((row) => [row.id, row]));
  const previousMap = new Map(previousByCategory.map((row) => [row.id, row]));
  const changes = [...new Set([...currentMap.keys(), ...previousMap.keys()])]
    .map((id) => {
      const now = currentMap.get(id);
      const before = previousMap.get(id);
      const total = now?.total || 0;
      const prior = before?.total || 0;
      return { id, name: now?.name || before?.name || 'Sans catégorie', total, previous: prior, delta: total - prior, pct: prior > 0 ? Math.round(((total - prior) / prior) * 100) : null };
    })
    .filter((row) => row.delta !== 0)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const firstMonth = range.start.slice(0, 7);
  const lastMonth = range.end.slice(0, 7);
  const budgets = finance.budgets
    .filter((budget) => budget.month >= firstMonth && budget.month <= lastMonth)
    .map((budget) => {
      const usage = budgetUsage(budget, finance.movements);
      const category = finance.categories.find((item) => item.id === budget.categoryId);
      return { category: category?.name || 'Sans catégorie', month: budget.month, limit: budget.limit, spent: Math.round(usage.spent), pct: Math.round(usage.ratio * 100), status: usage.exceeded ? 'exceeded' : usage.alert ? 'near' : 'ok' };
    });
  const asOf = finance.movements.filter((item) => item.date <= range.end);
  const goals = finance.goals.map((goal) => ({ name: goal.name, target: goal.target, saved: goalAllocated(asOf, goal.id) }));
  const periodLabel = `${fmtDate(range.start)} – ${fmtDate(range.end)}`;
  const summary = language === 'en'
    ? `For ${periodLabel}, income was ${fmtDZD(current.income, language)} and spending was ${fmtDZD(current.expense, language)}, for a net result of ${fmtDZD(current.net, language)}. Savings deposits were ${fmtDZD(current.savings_in, language)} and withdrawals were ${fmtDZD(current.savings_out, language)}.`
    : `Sur la période du ${fmtDate(range.start)} au ${fmtDate(range.end)}, vos revenus sont de ${fmtDZD(current.income, language)} et vos dépenses de ${fmtDZD(current.expense, language)}, soit un résultat net de ${fmtDZD(current.net, language)}. Les versements d’épargne s’élèvent à ${fmtDZD(current.savings_in, language)} et les retraits à ${fmtDZD(current.savings_out, language)}.`;
  const comparison = previous.count
    ? (language === 'en' ? `Previous comparable period (${fmtDate(previousRange.start)} – ${fmtDate(previousRange.end)}): income ${fmtDZD(previous.income, language)}, spending ${fmtDZD(previous.expense, language)}, net result ${fmtDZD(previous.net, language)}.` : `Période comparable précédente (${fmtDate(previousRange.start)} – ${fmtDate(previousRange.end)}) : revenus ${fmtDZD(previous.income, language)}, dépenses ${fmtDZD(previous.expense, language)}, résultat net ${fmtDZD(previous.net, language)}.`)
    : (language === 'en' ? 'No transactions were recorded in the previous comparable period.' : 'Aucune opération n’a été enregistrée sur la période comparable précédente.');

  return {
    start: range.start,
    end: range.end,
    language,
    generated_at: new Date().toISOString(),
    ai_used: false,
    figures: {
      ...current,
      period: { ...range, label: periodLabel },
      previous: previous.count ? { ...previous, label: `${fmtDate(previousRange.start)} – ${fmtDate(previousRange.end)}` } : null,
      changes,
      budgets,
      goals,
    },
    narrative: { summary, changes: comparison, suggestions: [] },
  };
}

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
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const fallbackReport = useMemo(
    () => smart.error ? localSnapshot(range, finance, lang) : null,
    [smart.error, range.start, range.end, finance.today, finance.version, finance.movements, finance.categories, finance.budgets, finance.goals, lang]
  );
  const displayReport = report || fallbackReport;
  const label = t('du {start} au {end}', { start: fmtDate(range.start), end: fmtDate(range.end) });

  const download = async () => {
    setExporting(true);
    setExportError('');
    try {
      await exportReport(report || localSnapshot(range, finance, lang), label);
    } catch (error) {
      console.error('Report export failed', error);
      setExportError(t('Le téléchargement du rapport a échoué. Réessayez.'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Reveal>
        <section className="rounded-2xl border border-paper-line border-t-brand bg-paper-soft p-5 [border-top-width:3px]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <ReportHeader smart={smart} periodLabel={label} canRemove showDownload={false} />
            </div>
            <button type="button" onClick={download} disabled={exporting} className={lineButton}>
              {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <FileDown className="h-3.5 w-3.5" aria-hidden="true" />}
              {exporting ? t('Préparation du PDF…') : t('Télécharger le rapport détaillé')}
            </button>
          </div>
          {exportError && <p role="alert" className="mt-2 text-[12px] text-negative">{exportError}</p>}
          {displayReport && <Synthesis figures={displayReport.figures} summary={displayReport.narrative.summary} t={t} />}
          {!displayReport && !smart.loading && (
            <p className="mt-3 max-w-2xl font-body text-[13px] leading-relaxed text-ink-muted">
              {smart.empty
                ? t('Cette période ne contient aucune opération à analyser.')
                : t('Générez le bilan pour obtenir une synthèse, les évolutions de vos catégories et des pistes liées à vos chiffres.')}
            </p>
          )}
        </section>
      </Reveal>
      {displayReport && (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
          <div className="space-y-4">
            <Reveal><ReportChanges figures={displayReport.figures} text={displayReport.narrative.changes} /></Reveal>
            {displayReport.narrative.suggestions?.length > 0 && <Reveal delay={0.12}><ReportActions suggestions={displayReport.narrative.suggestions} end={range.end} /></Reveal>}
          </div>
          <div className="grid items-start gap-4">
            <Reveal delay={0.07}><ReportBudgets budgets={displayReport.figures.budgets} /></Reveal>
            <Reveal delay={0.05}><ReportGoals goals={displayReport.figures.goals} /></Reveal>
          </div>
        </div>
      )}
    </div>
  );
}
