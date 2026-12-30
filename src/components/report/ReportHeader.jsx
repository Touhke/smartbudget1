import React from 'react';
import { FileDown, Loader2, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { brandButton, iconButton, lineButton } from '@/components/dash/formStyles';

const stamp = (iso) =>
  new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function exportReport(report, periodLabel) {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const left = 18;
  const width = pageWidth - left * 2;
  const amount = (value) => `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Number(value) || 0)} DA`;
  let y = 22;

  pdf.setFillColor(255, 120, 31);
  pdf.rect(0, 0, pageWidth, 5, 'F');
  pdf.setTextColor(23, 23, 23);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.text('SmartBudget', left, y);
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Rapport financier', left, y + 8);
  pdf.setTextColor(100, 96, 89);
  pdf.text(periodLabel, left, y + 16);
  pdf.text(`Généré le ${stamp(report.generated_at)}`, left, y + 22);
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
    ['Revenus', figures.income],
    ['Dépenses', figures.expense],
    ['Résultat net', figures.net],
    ['Versé à l’épargne', figures.savings_in],
  ];
  ensureSpace(27);
  const gap = 3;
  const cellWidth = (width - gap * (metrics.length - 1)) / metrics.length;
  metrics.forEach(([label, value], index) => {
    const x = left + index * (cellWidth + gap);
    pdf.setFillColor(250, 246, 240);
    pdf.roundedRect(x, y, cellWidth, 22, 2, 2, 'F');
    pdf.setTextColor(100, 96, 89);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text(label, x + 3, y + 7);
    pdf.setTextColor(23, 23, 23);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text(amount(value), x + 3, y + 15);
  });
  y += 31;

  section('Synthèse', report.narrative?.summary);
  section('Évolution', report.narrative?.changes);
  if (figures.changes?.length) {
    section('Catégories en variation', figures.changes.slice(0, 6).map((row) => `${row.name} : ${amount(row.previous)} à ${amount(row.total)} (${row.delta >= 0 ? '+' : '−'}${amount(Math.abs(row.delta))})`).join('\n'));
  }
  if (figures.budgets?.length) {
    section('Budgets à suivre', figures.budgets.slice(0, 8).map((row) => `${row.category} · ${row.month} : ${amount(row.spent)} dépensés sur ${amount(row.limit)}`).join('\n'));
  }
  if (figures.goals?.length) {
    section('Objectifs d’épargne', figures.goals.slice(0, 8).map((goal) => `${goal.name} : ${amount(goal.saved)} sur ${amount(goal.target)}`).join('\n'));
  }
  if (report.narrative?.suggestions?.length) {
    section('Pistes pour la suite', report.narrative.suggestions.map((item) => `${item.title}\n${item.text}`).join('\n\n'));
  }
  pdf.save(`smartbudget-rapport-${report.start}-${report.end}.pdf`);
}

/* Titre, date de génération et bouton, communs au tableau de bord et aux rapports. */
export default function ReportHeader({ smart, periodLabel, canRemove }) {
  const { report, loading, stale, generating, error, empty, generate, remove } = smart;
  const needsRun = !report || stale || !report.ai_used;

  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-heading text-[16px] font-semibold tracking-tight text-ink">Bilan intelligent, {periodLabel}</h2>
        {report && <p className="mt-1 font-body text-[12px] text-ink-muted">Généré le {stamp(report.generated_at)}</p>}
        {stale && <p className="mt-1 font-body text-[12px] text-brand-ink">Vos données ont changé depuis : le bilan peut être actualisé.</p>}
        {report && !report.ai_used && (
          <p className="mt-1 font-body text-[12px] text-negative">L'IA était indisponible : ce texte est calculé par SmartBudget, sans analyse IA.</p>
        )}
        {empty && <p role="status" className="mt-1 font-body text-[13px] text-ink-muted">Aucune opération sur cette période : il n'y a pas encore de quoi faire un bilan.</p>}
        {error && <p role="alert" className="mt-1 font-body text-[13px] text-negative">{error}</p>}
      </div>
      <div className="flex items-center gap-1">
        {loading && <span className="inline-flex items-center gap-2 px-2 font-body text-[12px] text-ink-muted"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />Chargement</span>}
        {!loading && report && (
          <button type="button" onClick={() => exportReport(report, periodLabel)} className={lineButton}>
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            PDF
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
            {generating ? 'Analyse en cours…' : report ? 'Actualiser mon bilan' : 'Générer mon bilan'}
          </button>
        )}
        {canRemove && report && (
          <button type="button" onClick={remove} disabled={generating} className={iconButton} aria-label="Supprimer ce bilan">
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}