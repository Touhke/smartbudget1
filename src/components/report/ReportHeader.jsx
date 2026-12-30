import React from 'react';
import { Loader2, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { brandButton, iconButton } from '@/components/dash/formStyles';

const stamp = (iso) =>
  new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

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