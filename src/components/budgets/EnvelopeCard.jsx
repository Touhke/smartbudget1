import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pencil, Shuffle, Trash2 } from 'lucide-react';
import { budgetProgressColor } from '@/components/dash/icons';
import { iconButton } from '@/components/dash/formStyles';
import { fmtDZD } from '@/lib/finance';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function EnvelopeCard({ budget, usage, category, pace, donor, onEdit, onCover, onDelete, busy }) {
  const reduce = useReducedMotion();
  const accent = category?.color || '#8A8A8A';
  const pct = Math.round(usage.ratio * 100);
  const progressColor = budgetProgressColor(usage);

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ duration: 0.24 }}
      className="sb-hover-card flex h-full flex-col overflow-hidden rounded-xl border border-t-2 border-paper-line bg-paper-soft p-5 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)]"
      style={{ borderTopColor: accent }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-paper">
          <span className="h-4 w-4 rounded-full ring-4 ring-white shadow-sm" style={{ backgroundColor: accent }} aria-hidden="true" />
        </span>
        <h3 className="min-w-0 flex-1 truncate font-heading text-[15px] font-semibold text-ink">
          {category?.name || 'Sans catégorie'}
        </h3>
        <button type="button" onClick={onEdit} className={iconButton} aria-label={`Modifier l'enveloppe ${category?.name || ''}`}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" disabled={busy} className={`${iconButton} hover:bg-negative/10 hover:text-negative`} aria-label={`Supprimer le budget ${category?.name || ''}`} title="Supprimer le budget">
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-paper-line bg-paper-soft">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-heading text-ink">Supprimer cette enveloppe ?</AlertDialogTitle>
              <AlertDialogDescription className="font-body text-ink-muted">
                Le budget {category?.name || 'Sans catégorie'} sera supprimé pour ce mois. Vos transactions resteront intactes.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} className="bg-negative text-white hover:bg-negative/90">Supprimer</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="font-body text-[11px] text-ink-muted">{usage.exceeded ? 'Dépassement' : 'Disponible'}</p>
          <p className={`mt-1 font-heading text-[1.55rem] font-semibold leading-tight tabular-nums ${usage.exceeded ? 'text-negative' : 'text-ink'}`}>
            {fmtDZD(Math.abs(usage.remaining))}
          </p>
        </div>
        <span className="font-heading text-[12px] tabular-nums text-ink-muted">{pct} % utilisé</span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-paper-line" role="progressbar" aria-label={`Utilisation du budget ${category?.name || ''}`} aria-valuenow={Math.min(100, pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, pct)}%`, backgroundColor: progressColor }} />
      </div>
      <p className="mt-2 font-body text-[12px] text-ink-muted">{fmtDZD(usage.spent)} dépensés sur {fmtDZD(budget.limit)}</p>
      {pace && !usage.exceeded && (
        <p className="mt-1 font-body text-[12px] text-ink">
          Vous pouvez dépenser <strong className="font-semibold">{fmtDZD(Math.floor(usage.remaining / pace.daysLeft))} par jour</strong> jusqu'à la fin du mois.
        </p>
      )}
      {donor && (
        <button
          type="button"
          disabled={busy}
          onClick={onCover}
          className="mt-3 inline-flex items-center gap-2 self-start rounded-lg border border-brand/30 bg-brand/5 px-3 py-2 text-left font-body text-[12px] text-brand-ink outline-none transition-colors hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
        >
          <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Couvrir avec l'enveloppe {donor.name}
        </button>
      )}
    </motion.article>
  );
}