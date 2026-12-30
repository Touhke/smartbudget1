import React from 'react';
import { Pencil, Shuffle } from 'lucide-react';
import { categoryIcon } from '@/components/dash/icons';
import { iconButton } from '@/components/dash/formStyles';
import { fmtDZD } from '@/lib/finance';

export default function EnvelopeCard({ budget, usage, category, pace, donor, onEdit, onCover, busy }) {
  const Icon = categoryIcon(category?.icon);
  const pct = Math.round(usage.ratio * 100);
  const progress = usage.exceeded ? 'bg-negative' : usage.alert ? 'bg-brand' : 'bg-positive';

  return (
    <article className="flex h-full flex-col rounded-xl border border-paper-line bg-paper-soft p-5 transition-[border-color,box-shadow] duration-300 hover:border-brand/40 hover:shadow-[0_12px_30px_-24px_rgba(23,23,23,0.3)]">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-deep">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <h3 className="min-w-0 flex-1 truncate font-heading text-[15px] font-semibold text-ink">
          {category?.name || 'Sans catégorie'}
        </h3>
        <button type="button" onClick={onEdit} className={iconButton} aria-label={`Modifier l'enveloppe ${category?.name || ''}`}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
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
        <div className={`h-full rounded-full transition-[width] duration-500 ${progress}`} style={{ width: `${Math.min(100, pct)}%` }} />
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
    </article>
  );
}