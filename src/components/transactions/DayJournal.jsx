import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Pencil, Repeat2, Trash2 } from 'lucide-react';
import { iconButton } from '@/components/dash/formStyles';
import { appLocale, flowLabel, fmtDZD, parseISO } from '@/lib/finance';
import { EASE } from '@/components/dash/motion';
import { useAppText } from '@/lib/i18n';

const SIGN = { income: '+', expense: '−', savings_in: '→', savings_out: '←' };
const TONE = { income: 'text-positive', expense: 'text-ink', savings_in: 'text-brand-ink', savings_out: 'text-brand-ink' };

const dayLabel = (iso) =>
  parseISO(iso).toLocaleDateString(appLocale(), { weekday: 'long', day: 'numeric', month: 'long' });

/* Journal groupé par jour, avec le total dépensé de chaque journée. */
export default function DayJournal({ rows, categories, busyId, onEdit, onRepeat, onDelete, empty }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const groups = [];
  rows.forEach((m) => {
    const last = groups[groups.length - 1];
    if (last?.date === m.date) last.items.push(m);
    else groups.push({ date: m.date, items: [m] });
  });

  if (groups.length === 0) {
      return (
      <div className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft px-6 py-10 text-center">
        <p className="font-body text-[13px] text-ink-muted">{t(empty)}</p>
        <a href="#quick-entry" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-brand px-3.5 py-2 font-heading text-[12px] font-semibold text-graphite outline-none hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand">{t('Saisir une opération')}</a>
      </div>
    );
  }

  return (
    <div className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft px-3 sm:px-4">
      {groups.map((group) => {
        const spent = group.items.filter((m) => m.type === 'expense').reduce((s, m) => s + m.amount, 0);
        return (
          <section key={group.date} className="border-b border-paper-line py-2 last:border-0">
                <header className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-paper px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-paper-soft text-brand-deep">
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-heading text-[13px] font-semibold text-ink first-letter:uppercase">{dayLabel(group.date)}</h3>
                      <p className="font-body text-[10px] text-ink-muted">{t('{count} transaction(s)', { count: group.items.length })}</p>
                    </div>
                  </div>
                  {spent > 0 && (
                    <div className="text-right">
                      <p className="font-heading text-[12px] font-semibold tabular-nums text-ink">{fmtDZD(spent)}</p>
                      <p className="font-body text-[10px] text-ink-muted">{t('dépenses du jour')}</p>
                    </div>
                  )}
                </header>
                <ul className="mt-1 divide-y divide-paper-line/70">
              {group.items.map((m, index) => {
                const category = categories.find((c) => c.id === m.categoryId);
                const color = category?.color || (m.type === 'income' ? '#2F7D5B' : m.type.startsWith('savings') ? '#547D8C' : '#E96820');
                return (
                  <motion.li
                    key={m.id}
                    initial={reduce ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={reduce ? undefined : { x: 3 }}
                    transition={{ duration: 0.25, delay: reduce ? 0 : index * 0.035, ease: EASE }}
                    className="flex flex-wrap items-center gap-x-3 rounded-lg px-2 py-3 transition-colors hover:bg-paper/70"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper">
                      <span className="h-3 w-3 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: color }} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-body text-[13px] font-medium text-ink">{m.label}</p>
                      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="truncate font-body text-[11px] text-ink-muted">{category?.name || t(flowLabel(m))}</span>
                        {category && <span className="rounded bg-paper px-1.5 py-0.5 font-body text-[9px] text-ink-faint">{t(flowLabel(m))}</span>}
                      </div>
                    </div>
                    <div className="ml-auto flex shrink-0 items-center gap-1.5">
                      <span className={`mr-1 whitespace-nowrap font-heading text-[13px] font-semibold tabular-nums ${TONE[m.type]}`}>
                        {SIGN[m.type]} {fmtDZD(m.amount)}
                      </span>
                      <button type="button" disabled={busyId === m.id} onClick={() => onRepeat(m)} className={iconButton} title={t("Refaire aujourd'hui")} aria-label={t("Refaire {label} aujourd'hui", { label: m.label })}>
                        <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => onEdit(m)} className={iconButton} title={t('Modifier')} aria-label={t('Modifier {label}', { label: m.label })}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button type="button" disabled={busyId === m.id} onClick={() => onDelete(m)} className={iconButton} title={t('Supprimer')} aria-label={t('Supprimer {label}', { label: m.label })}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
