import React, { useState } from 'react';
import { FileDown, Loader2, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { brandButton, iconButton, lineButton } from '@/components/dash/formStyles';
import { appLocale, fmtDZD } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

let pdfModulePromise;

function loadPdfModule() {
  if (!pdfModulePromise) {
    pdfModulePromise = import('jspdf').catch((error) => {
      pdfModulePromise = null;
      throw error;
    });
  }
  return pdfModulePromise;
}

const stamp = (iso) =>
  new Date(iso).toLocaleString(appLocale(), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export async function buildReportPdf(report, periodLabel, language = report.language || 'fr') {
  const { jsPDF } = await loadPdfModule();
  const en = language === 'en';
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const left = 18;
  const width = pageWidth - left * 2;
  const amount = (value) => fmtDZD(value, language);
  let y = 22;

  pdf.setFillColor(255, 120, 31);
  pdf.rect(0, 0, pageWidth, 5, 'F');
  pdf.setTextColor(23, 23, 23);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.text('SmartBudget', left, y);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.text(en ? 'Financial report' : 'Rapport financier', left, y + 8);
  pdf.setTextColor(100, 96, 89);
  pdf.text(periodLabel, left, y + 16);
  pdf.text(`${en ? 'Generated on' : 'Généré le'} ${stamp(report.generated_at)}`, left, y + 22);
  y += 34;

  const ensureSpace = (height) => {
    if (y + height > 278) {
      pdf.addPage();
      y = 20;
    }
  };
  const section = (title, body) => {
    const lines = pdf.splitTextToSize(body || 'Aucune donnée disponible.', width);
    ensureSpace(12 + lines.length * 5.5);
    pdf.setTextColor(178, 78, 22);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(title, left, y);
    y += 7;
    pdf.setTextColor(45, 45, 45);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(lines, left, y);
    y += lines.length * 5.5 + 7;
  };

  const figures = report.figures || {};
  const metrics = [
    [en ? 'Income' : 'Revenus', figures.income],
    [en ? 'Spending' : 'Dépenses', figures.expense],
    [en ? 'Net result' : 'Résultat net', figures.net],
    [en ? 'Added to savings' : 'Versé à l’épargne', figures.savings_in],
    [en ? 'Withdrawn' : 'Retiré de l’épargne', figures.savings_out],
    [en ? 'Transactions' : 'Opérations', figures.count],
  ];
  const columns = 3;
  const cellHeight = 22;
  const rowGap = 3;
  const metricRows = Math.ceil(metrics.length / columns);
  ensureSpace(metricRows * (cellHeight + rowGap));
  const gap = 3;
  const cellWidth = (width - gap * (columns - 1)) / columns;
  metrics.forEach(([label, value], index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = left + column * (cellWidth + gap);
    const cellY = y + row * (cellHeight + rowGap);
    pdf.setFillColor(250, 246, 240);
    pdf.roundedRect(x, cellY, cellWidth, cellHeight, 2, 2, 'F');
    pdf.setTextColor(100, 96, 89);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text(label, x + 3, cellY + 7);
    pdf.setTextColor(23, 23, 23);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    const metricValue = label === 'Opérations' ? `${Number(value) || 0}` : amount(value);
    pdf.text(metricValue, x + 3, cellY + 15);
  });
  y += metricRows * (cellHeight + rowGap) + 5;

  section(en ? 'Summary' : 'Synthèse', report.narrative?.summary);
  section(en ? 'Changes' : 'Évolution', report.narrative?.changes);
  if (figures.changes?.length) {
    section(en ? 'Category changes' : 'Catégories en variation', figures.changes.slice(0, 6).map((row) => `${row.name}: ${amount(row.previous)} → ${amount(row.total)} (${row.delta >= 0 ? '+' : '−'}${amount(Math.abs(row.delta))})`).join('\n'));
  }
  if (figures.budgets?.length) {
    section(en ? 'Budgets to watch' : 'Budgets à suivre', figures.budgets.slice(0, 8).map((row) => `${row.category} · ${row.month}: ${amount(row.spent)} ${en ? 'spent of' : 'dépensés sur'} ${amount(row.limit)}`).join('\n'));
  }
  if (figures.goals?.length) {
    section(en ? 'Savings goals' : 'Objectifs d’épargne', figures.goals.slice(0, 8).map((goal) => `${goal.name}: ${amount(goal.saved)} ${en ? 'of' : 'sur'} ${amount(goal.target)}`).join('\n'));
  }
  if (report.narrative?.suggestions?.length) {
    section(en ? 'Next steps' : 'Pistes pour la suite', report.narrative.suggestions.map((item) => `${item.title}\n${item.text}`).join('\n\n'));
  }
  return pdf;
}

async function exportReport(report, periodLabel) {
  const pdf = await buildReportPdf(report, periodLabel);
  const blob = pdf.output('blob');
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `smartbudget-rapport-${report.start}-${report.end}.pdf`;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/* Titre, date de génération et bouton, communs au tableau de bord et aux rapports. */
export default function ReportHeader({ smart, periodLabel, canRemove }) {
  const { report, loading, stale, generating, error, empty, generate, remove } = smart;
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const t = useAppText();
  const language = report?.language || 'fr';
  const needsRun = !report || stale || !report.ai_used;
  const preloadPdf = () => {
    loadPdfModule().catch(() => {});
  };

  const download = async () => {
    setExporting(true);
    setExportError('');
    try {
      await exportReport(report, periodLabel);
    } catch (downloadError) {
      console.error('PDF export failed', downloadError);
      setExportError('Le téléchargement du PDF a échoué. Réessayez ou autorisez les téléchargements dans votre navigateur.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-heading text-[16px] font-semibold tracking-tight text-ink">{t('Bilan intelligent, {period}', { period: periodLabel })}</h2>
          {report && <p className="mt-1 font-body text-[12px] text-ink-muted">{t('Généré le {date}', { date: stamp(report.generated_at) })}</p>}
          {stale && <p className="mt-1 font-body text-[12px] text-brand-ink">{t('Vos données ont changé depuis : le bilan peut être actualisé.')}</p>}
        {report && !report.ai_used && (
            <p className="mt-1 font-body text-[12px] text-negative">{t("L'IA était indisponible : ce texte est calculé par SmartBudget, sans analyse IA.")}</p>
        )}
          {empty && <p role="status" className="mt-1 font-body text-[13px] text-ink-muted">{t("Aucune opération sur cette période : il n'y a pas encore de quoi faire un bilan.")}</p>}
          {error && <p role="alert" className="mt-1 font-body text-[13px] text-negative">{t(error)}</p>}
          {exportError && <p role="alert" className="mt-1 font-body text-[12px] text-negative">{t(exportError)}</p>}
      </div>
      <div className="flex items-center gap-1">
        {loading && <span className="inline-flex items-center gap-2 px-2 font-body text-[12px] text-ink-muted"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />{t('Chargement…')}</span>}
        {!loading && report && (
          <button type="button" onClick={download} onPointerEnter={preloadPdf} onFocus={preloadPdf} disabled={exporting} aria-label="Télécharger le rapport PDF" className={lineButton}>
            {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <FileDown className="h-3.5 w-3.5" aria-hidden="true" />}
            {exporting ? t('Téléchargement du PDF en cours…') : 'PDF'}
          </button>
        )}
        {!loading && needsRun && (
          <button type="button" onClick={generate} disabled={generating} className={brandButton}>
            {generating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : report ? (
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {generating ? t('Analyse en cours…') : report ? t('Actualiser mon bilan') : t('Générer mon bilan')}
          </button>
        )}
        {canRemove && report && (
          <button type="button" onClick={remove} disabled={generating} className={iconButton} aria-label={t('Supprimer ce bilan')}>
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}