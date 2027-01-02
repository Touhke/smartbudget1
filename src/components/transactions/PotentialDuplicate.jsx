import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useAppText } from '@/lib/i18n';
import { fmtDZD, fmtDate } from '@/lib/finance';

export default function PotentialDuplicate({ movement, onContinue, onCancel }) {
  const t = useAppText();
  if (!movement) return null;
  return (
    <div role="alert" className="rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5 text-warning-foreground">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-heading text-[12px] font-semibold">{t('Opération similaire déjà enregistrée')}</p>
          <p className="mt-0.5 font-body text-[11px]">{movement.label} · {fmtDZD(movement.amount)} · {fmtDate(movement.date)}</p>
          <p className="mt-1 font-body text-[11px]">{t('Vérifiez qu’il ne s’agit pas d’un doublon.')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={onContinue} className="rounded-md bg-warning-foreground px-2.5 py-1.5 font-heading text-[11px] font-medium text-white hover:opacity-90">{t('Enregistrer quand même')}</button>
            <button type="button" onClick={onCancel} className="rounded-md px-2.5 py-1.5 font-heading text-[11px] text-warning-foreground hover:bg-warning/10">{t('Annuler')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
