import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pencil, Shuffle, Trash2 } from 'lucide-react';
import { budgetProgressColor } from '@/components/dash/icons';
import { iconButton } from '@/components/dash/formStyles';
import { fmtDZD } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';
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
  const t = useAppText();
  const accent = category?.color || '#8A8A8A';
  const pct = Math.round(usage.ratio * 100);
  const progressColor = budgetProgressColor(usage);
  const exceeded = usage.exceeded;
  const warning = !exceeded && (usage.ratio >= 0.8 || usage.alert);
  const mutedText = exceeded ? 'text-ondark-muted' : 'text-ink-muted';
  const stateText = t(exceeded ? 'Budget dépassé' : warning ? 'À surveiller' : 'Dans le budget');
  const surface = exceeded
    ? 'border-graphite-line bg-graphite text-ondark'
    : warning
      ? 'border-warning/40 bg-warning-soft text-warning-foreground'
      : 'border-paper-line bg-paper-soft text-ink';

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ duration: 0.24 }}
      className={`sb-hover-card flex h-full flex-col overflow-hidden rounded-xl border border-t-2 p-4 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)] ${surface}`}
      style={{ borderTopColor: exceeded || warning ? progressColor : accent }}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-paper">
          <span className="h-4 w-4 rounded-full ring-4 ring-white shadow-sm" style={{ backgroundColor: accent }} aria-hidden="true" />
        </span>
        <h3 className="min-w-0 flex-1 truncate font-heading text-[15px] font-semibold">
          {category?.name || t('Sans catégorie')}
        </h3>
        <button type="button" onClick={onEdit} className={`${iconButton} ${exceeded ? 'text-ondark-muted hover:bg-white/10 hover:text-ondark' : warning ? 'text-warning-foreground/70 hover:bg-warning/15 hover:text-warning-foreground' : ''}`} aria-label={t('Modifier l’enveloppe {category}', { category: category?.name || '' })}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button type="button" disabled={busy} className={`${iconButton} ${exceeded ? 'text-ondark-muted hover:bg-negative/15 hover:text-negative-soft' : warning ? 'text-warning-foreground/70 hover:bg-negative/10 hover:text-negative' : 'hover:bg-negative/10 hover:text-negative'}`} aria-label={t('Supprimer le budget {category}', { category: category?.name || '' })} title={t('Supprimer le budget')}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-paper-line bg-paper-soft">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-heading text-ink">{t('Supprimer cette enveloppe ?')}</AlertDialogTitle>
              <AlertDialogDescription className="font-body text-ink-muted">
                {t('Le budget {category} sera supprimé pour ce mois. Vos transactions resteront intactes.', { category: category?.name || t('Sans catégorie') })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('Annuler')}</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} className="bg-negative text-white hover:bg-negative/90">{t('Supprimer')}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className={`font-body text-[11px] ${mutedText}`}>{t(usage.exceeded ? 'Dépassement' : 'Disponible')}</p>
          <p className={`mt-1 font-heading text-[1.55rem] font-semibold leading-tight tabular-nums ${usage.exceeded ? 'text-negative-soft' : warning ? 'text-brand-ink' : 'text-ink'}`}>
            {fmtDZD(Math.abs(usage.remaining))}
          </p>
        </div>
        <div className="text-right">
          <span className={`font-heading text-[12px] tabular-nums ${mutedText}`}>{t('{percent}% utilisé', { percent: pct })}</span>
          <p className={`mt-1 font-body text-[10px] font-medium ${exceeded ? 'text-negative-soft' : warning ? 'text-brand-ink' : 'text-positive'}`}>{stateText}</p>
        </div>
      </div>

      <div className={`mt-4 h-2 overflow-hidden rounded-full ${exceeded ? 'bg-white/15' : warning ? 'bg-warning/20' : 'bg-paper-line'}`} role="progressbar" aria-label={t('Utilisation du budget {category}', { category: category?.name || '' })} aria-valuetext={t('{percent}% utilisé', { percent: pct })} aria-valuenow={Math.min(100, pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, pct)}%`, backgroundColor: progressColor }} />
      </div>
      <p className={`mt-2 font-body text-[12px] ${mutedText}`}>{t('{spent} dépensés sur {limit}', { spent: fmtDZD(usage.spent), limit: fmtDZD(budget.limit) })}</p>
      {pace && !usage.exceeded && (
        <p className={`mt-1 font-body text-[12px] ${warning ? 'text-warning-foreground' : 'text-ink'}`}>
          {t('Vous pouvez dépenser {amount} par jour jusqu’à la fin du mois.', { amount: fmtDZD(Math.floor(usage.remaining / pace.daysLeft))})}
        </p>
      )}
      {donor && (
        <button
          type="button"
          disabled={busy}
          onClick={onCover}
          className={`mt-3 inline-flex items-center gap-2 self-start rounded-lg border px-3 py-2 text-left font-body text-[12px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50 ${exceeded ? 'border-white/20 bg-white/10 text-ondark hover:bg-white/15' : 'border-brand/30 bg-brand/5 text-brand-ink hover:bg-brand/10'}`}
        >
          <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {t('Couvrir avec l’enveloppe {name}', { name: donor.name })}
        </button>
      )}
    </motion.article>
  );
}
