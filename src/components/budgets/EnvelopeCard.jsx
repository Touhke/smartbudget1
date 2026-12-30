import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pencil, Shuffle } from 'lucide-react';
import { categoryIcon } from '@/components/dash/icons';
import { iconButton } from '@/components/dash/formStyles';
import { EASE } from '@/components/dash/motion';
import { fmtDZD } from '@/lib/finance';

/* Le billet dépasse de l'enveloppe selon ce qu'il reste : il s'enfonce quand on dépense. */
export default function EnvelopeCard({ budget, usage, category, pace, donor, onEdit, onCover, busy }) {
  const reduce = useReducedMotion();
  const Icon = categoryIcon(category?.icon);
  const left = Math.max(0, Math.min(1, 1 - usage.ratio));
  const pct = Math.round(usage.ratio * 100);
  const front = usage.exceeded
    ? 'bg-negative text-ondark'
    : usage.alert
      ? 'bg-brand text-graphite'
      : 'bg-graphite text-ondark';

  return (
    <article className="flex h-full flex-col rounded-2xl border border-paper-line bg-paper-soft p-5">
      <div className="flex items-center gap-2.5">
        <Icon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        <h3 className="min-w-0 flex-1 truncate font-heading text-[15px] font-semibold text-ink">
          {category?.name || 'Sans catégorie'}
        </h3>
        <button type="button" onClick={onEdit} className={iconButton} aria-label={`Modifier l'enveloppe ${category?.name || ''}`}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="relative mt-3 h-40 overflow-hidden">
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-6 bottom-0 h-[150px] rounded-md border border-positive/50 bg-positive/15 p-1.5"
          initial={reduce ? false : { y: 80 }}
          animate={{ y: usage.exceeded ? 80 : 38 * (1 - left) }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <div className="flex h-full justify-between rounded-sm border border-positive/40 px-2 font-heading text-[11px] text-positive">
            <span>DA</span>
            <span>{Math.round(left * 100)} %</span>
          </div>
        </motion.div>
        <div className={`absolute inset-x-0 bottom-0 h-[92px] overflow-hidden rounded-xl transition-colors duration-500 ${front}`}>
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full opacity-25" aria-hidden="true">
            <path d="M0 0 L50 34 L100 0" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
            <div>
              <p className="font-body text-[11px]">{usage.exceeded ? 'Dépassement' : 'Il reste'}</p>
              <p className="font-heading text-[1.25rem] font-semibold leading-tight tabular-nums">{fmtDZD(Math.abs(usage.remaining))}</p>
            </div>
            <span className="font-heading text-[12px] tabular-nums">{pct} % utilisé</span>
          </div>
        </div>
      </div>

      <p className="mt-3 font-body text-[12px] text-ink-muted">
        {fmtDZD(usage.spent)} dépensés sur {fmtDZD(budget.limit)}
      </p>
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
          className="mt-3 inline-flex items-center gap-2 self-start rounded-lg border border-negative/40 px-3 py-2 text-left font-body text-[12px] text-negative outline-none transition-colors hover:bg-negative/5 focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
        >
          <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Couvrir avec l'enveloppe {donor.name}
        </button>
      )}
    </article>
  );
}