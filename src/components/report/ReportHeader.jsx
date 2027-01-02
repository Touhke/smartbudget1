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
  const pdf = new jsPDF({ format: 'a4', unit: 'mm', compress: true });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const left = 16;
  const width = pageWidth - left * 2;
  const pageHeight = pdf.internal.pageSize.getHeight();
  const bottom = pageHeight - 18;
  const clean = (value) => String(value ?? '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2192/g, '->').replace(/\u2212/g, '-').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
  const amount = (value) => clean(fmtDZD(value, language));
  let y = 0;
  const drawHeader = (continuation = false) => {
    pdf.setFillColor(236, 105, 32);
    pdf.rect(0, 0, pageWidth, 4, 'F');
    pdf.setTextColor(30, 34, 36);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(19);
    pdf.text('SmartBudget', left, 17);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(96, 102, 105);
    pdf.text(clean(en ? 'PERSONAL FINANCE REPORT' : 'RAPPORT DE FINANCES PERSONNELLES'), left, 23);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(35, 40, 42);
    pdf.text(clean(periodLabel), left, 31);
    if (continuation) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(125, 130, 130);
      pdf.text(en ? 'CONTINUED' : 'SUITE DU RAPPORT', pageWidth - left, 17, { align: 'right' });
    }
    y = continuation ? 42 : 38;
  };
  drawHeader();
  const figures = report.figures || {};
  const metrics = [
    { label: en ? 'Income' : 'Revenus', value: figures.income, color: [38, 125, 91] },
    { label: en ? 'Spending' : 'Dépenses', value: figures.expense, color: [187, 73, 65] },
    { label: en ? 'Net result' : 'Résultat net', value: figures.net, color: figures.net < 0 ? [187, 73, 65] : [38, 125, 91] },
    { label: en ? 'Added to savings' : 'Versé à l’épargne', value: figures.savings_in, color: [55, 119, 145] },
    { label: en ? 'Withdrawn from savings' : 'Retiré de l’épargne', value: figures.savings_out, color: [90, 99, 105] },
    { label: en ? 'Transactions' : 'Opérations', value: `${Number(figures.count) || 0}`, count: true, color: [90, 99, 105] },
  ];
  const metricGap = 3;
  const metricWidth = (width - metricGap * 2) / 3;
  const metricHeight = 20;
  metrics.forEach(({ label, value, count, color }, index) => {
    const x = left + (index % 3) * (metricWidth + metricGap);
    const cy = y + Math.floor(index / 3) * (metricHeight + metricGap);
    pdf.setFillColor(248, 246, 242);
    pdf.roundedRect(x, cy, metricWidth, metricHeight, 2, 2, 'F');
    pdf.setFillColor(...color);
    pdf.roundedRect(x, cy, 1.2, metricHeight, 0.6, 0.6, 'F');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor(105, 108, 108);
    pdf.text(clean(label), x + 4, cy + 6);
    const valueText = count ? value : amount(value);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(...color);
    pdf.text(clean(valueText), x + 4, cy + 15);
  });
  y += 2 * (metricHeight + metricGap) + 4;

  const addPage = () => { pdf.addPage(); drawHeader(true); };
  const section = (title, body) => {
    const content = clean(body) || (en ? 'No details available.' : 'Aucun détail disponible.');
    const lines = pdf.splitTextToSize(content, width - 8);
    if (y + 15 > bottom) addPage();
    pdf.setFillColor(250, 247, 243);
    pdf.roundedRect(left, y, width, 9, 1.5, 1.5, 'F');
    pdf.setFillColor(236, 105, 32);
    pdf.roundedRect(left, y, 1.2, 9, 0.6, 0.6, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(60, 64, 65);
    pdf.text(clean(title), left + 4, y + 6);
    y += 14;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(55, 60, 61);
    for (const line of lines) {
      if (y + 5 > bottom) addPage();
      pdf.text(clean(line), left + 3, y);
      y += 5;
    }
    y += 4;
  };

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(110, 114, 115);
  pdf.text(clean(`${en ? 'Generated on' : 'Généré le'} ${stamp(report.generated_at)}`), left, y);
  y += 8;
  section(en ? 'Summary' : 'Synthèse', report.narrative?.summary);
  section(en ? 'Comparison with the previous period' : 'Comparaison avec la période précédente', report.narrative?.changes);
  if (figures.changes?.length) {
    section(en ? 'Category changes' : 'Variations par catégorie', figures.changes.slice(0, 8).map((row) => `${row.name}: ${amount(row.previous)} -> ${amount(row.total)} (${row.delta >= 0 ? '+' : '-'}${amount(Math.abs(row.delta))})`).join(' | '));
  }
  if (figures.budgets?.length) {
    section(en ? 'Budgets' : 'Budgets', figures.budgets.slice(0, 10).map((row) => `${row.category} (${row.month}): ${amount(row.spent)} ${en ? 'of' : 'sur'} ${amount(row.limit)} - ${row.status === 'exceeded' ? (en ? 'exceeded' : 'dépassé') : row.status === 'near' ? (en ? 'watch' : 'à surveiller') : (en ? 'on track' : 'dans la limite')}`).join(' | '));
  }
  if (figures.goals?.length) {
    section(en ? 'Savings goals' : 'Objectifs d’épargne', figures.goals.slice(0, 8).map((goal) => `${goal.name}: ${amount(goal.saved)} ${en ? 'of' : 'sur'} ${amount(goal.target)}`).join(' | '));
  }
  if (report.narrative?.suggestions?.length) {
    section(en ? 'Next steps' : 'Pistes pour la suite', report.narrative.suggestions.map((item) => `${item.title}: ${item.text}`).join(' | '));
  }
  const totalPages = pdf.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    pdf.setPage(page);
    pdf.setDrawColor(228, 225, 219);
    pdf.line(left, pageHeight - 12, pageWidth - left, pageHeight - 12);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(120, 124, 124);
    pdf.text('SmartBudget', left, pageHeight - 7);
    pdf.text(`${page} / ${totalPages}`, pageWidth - left, pageHeight - 7, { align: 'right' });
  }
  return pdf;
}

export async function exportReport(report, periodLabel) {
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
export default function ReportHeader({ smart, periodLabel, canRemove, showDownload = true }) {
  const { report, loading, stale, generating, empty, generate, remove } = smart;
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const t = useAppText();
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
          {exportError && <p role="alert" className="mt-1 font-body text-[12px] text-negative">{t(exportError)}</p>}
      </div>
      <div className="flex items-center gap-1">
        {loading && <span className="inline-flex items-center gap-2 px-2 font-body text-[12px] text-ink-muted"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />{t('Chargement…')}</span>}
        {!loading && showDownload && report && (
          <button type="button" onClick={download} onPointerEnter={preloadPdf} onFocus={preloadPdf} disabled={exporting} aria-label={t('Télécharger le rapport PDF')} className={lineButton}>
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
