import React from 'react';
import { ArrowLeftRight, Pencil, Repeat2, Trash2 } from 'lucide-react';
import { categoryIcon } from '@/components/dash/icons';
import { iconButton } from '@/components/dash/formStyles';
import { flowLabel, fmtDZD, parseISO } from '@/lib/finance';

const SIGN = { income: '+', expense: '−', savings_in: '→', savings_out: '←' };
const TONE = { income: 'text-positive', expense: 'text-ink', savings_in: 'text-brand-ink', savings_out: 'text-brand-ink' };

const dayLabel = (iso) =>
  parseISO(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

/* Journal groupé par jour, avec le total dépensé de chaque journée. */
export default function DayJournal({ rows, categories, busyId, onEdit, onRepeat, onDelete, empty }) {
  const groups = [];
  rows.forEach((m) => {
    const last = groups[groups.length - 1];
    if (last?.date === m.date) last.items.push(m);
    else groups.push({ date: m.date, items: [m] });
  });

  if (groups.length === 0) {
    return (
      <p className="rounded-2xl border border-paper-line bg-paper-soft px-6 py-12 text-center font-body text-[13px] text-ink-muted">{empty}</p>
    );
  }

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-soft px-4 sm:px-5">
      {groups.map((group) => {
        const spent = group.items.filter((m) => m.type === 'expense').reduce((s, m) => s + m.amount, 0);
        return (
          <section key={group.date} className="border-b border-paper-line py-4 last:border-0">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-heading text-[13px] font-semibold text-ink first-letter:uppercase">{dayLabel(group.date)}</h3>
              {spent > 0 && <span className="font-body text-[11px] tabular-nums text-ink-muted">{fmtDZD(spent)} dépensés</span>}
            </div>
            <ul className="mt-1">
              {group.items.map((m) => {
                const category = categories.find((c) => c.id === m.categoryId);
                const Icon = category ? categoryIcon(category.icon) : ArrowLeftRight;
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-x-3 py-2">
                    <Icon className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-[13px] text-ink">{m.label}</p>
                      <p className="truncate font-body text-[11px] text-ink-muted">{category?.name || flowLabel(m)}</p>
                    </div>
                    <span className={`font-heading text-[13px] tabular-nums ${TONE[m.type]}`}>
                      {SIGN[m.type]} {fmtDZD(m.amount)}
                    </span>
                    <div className="flex w-full justify-end sm:w-auto">
                      <button type="button" disabled={busyId === m.id} onClick={() => onRepeat(m)} className={iconButton} title="Refaire aujourd'hui" aria-label={`Refaire ${m.label} aujourd'hui`}>
                        <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => onEdit(m)} className={iconButton} title="Modifier" aria-label={`Modifier ${m.label}`}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button type="button" disabled={busyId === m.id} onClick={() => onDelete(m)} className={iconButton} title="Supprimer" aria-label={`Supprimer ${m.label}`}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}