import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { fmtDateShort, fmtDZD } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';
import { EASE } from './motion';

const amountText = (m) => {
  if (m.type === 'income') return `+ ${fmtDZD(m.amount)}`;
  if (m.type === 'expense') return `− ${fmtDZD(m.amount)}`;
  return `${m.type === 'savings_in' ? '→' : '←'} ${fmtDZD(m.amount)}`;
};

const amountTone = (m) => {
  if (m.type === 'income') return 'text-positive';
  if (m.type === 'expense') return 'text-negative';
  return 'text-brand-deep';
};

export default function RecentTransactions({ movements, categories, limit = 6, onChanged, intro = false, title = 'Dernières transactions' }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const rows = (movements || []).slice(0, limit);

  const remove = async (id) => {
    await base44.functions.invoke('manageMovement', { action: 'delete', id });
    await onChanged?.();
  };

  return (
    <div className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1 font-body text-[11px] text-ink-faint outline-none transition-colors hover:text-ink focus-visible:text-ink"
        >
          {t('Tout voir')}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {rows.length === 0 && (
        <div className="py-6 text-center">
          <p className="font-body text-[12px] text-ink-faint">{t('Aucune opération pour le moment.')}</p>
          <Link to="/transactions" className="mt-2 inline-flex font-heading text-[11px] text-brand-ink underline-offset-4 hover:underline">{t('Ajouter une première opération')}</Link>
        </div>
      )}

      {/* Liste empilée sur mobile */}
      <ul className="mt-3 md:hidden">
        {rows.map((m, index) => {
          const category = (categories || []).find((c) => c.id === m.categoryId);
          const delay = reduce ? 0 : intro ? 1.1 + index * 0.06 : index * 0.04;
          const color = category?.color || (m.type === 'income' ? 'hsl(var(--positive))' : m.type.startsWith('savings') ? 'hsl(var(--savings))' : 'hsl(var(--negative))');
          return (
            <motion.li
              key={m.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: 16 }}
              transition={{ duration: 0.4, delay, ease: EASE }}
              className="group relative flex items-center gap-3 border-b border-paper-line/70 py-3 last:border-0 transition-colors duration-200 hover:bg-paper"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper transition-transform duration-300 group-hover:scale-105" aria-hidden="true">
                <span className="h-3 w-3 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: color }} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-body text-[13px] text-ink">{m.label}</p>
                <p className="mt-0.5 font-body text-[11px] text-ink-faint">
                  {fmtDateShort(m.date)} · {category?.name || t(m.type === 'income' ? 'Revenu' : 'Sans catégorie')}
                </p>
              </div>
              <span className={`shrink-0 font-heading text-[12px] tabular-nums ${amountTone(m)}`}>{amountText(m)}</span>
              <button
                type="button"
                onClick={() => remove(m.id)}
                aria-label={`Supprimer ${m.label}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-ink-faint opacity-0 outline-none transition-all duration-200 hover:bg-negative/10 hover:text-negative focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.li>
          );
        })}
      </ul>

      {/* Tableau structuré sur ordinateur */}
      {rows.length > 0 && (
        <div className="mt-3 hidden md:block">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-paper-line text-left font-heading text-[10px] uppercase tracking-[0.18em] text-ink-faint">
                <th className="pb-2.5 pr-3 font-medium">{t('Description')}</th>
                <th className="pb-2.5 pr-3 font-medium">{t('Catégorie')}</th>
                <th className="pb-2.5 pr-3 font-medium">{t('Date')}</th>
                <th className="pb-2.5 pl-3 text-right font-medium">{t('Montant')}</th>
                <th className="pb-2.5 pl-2" aria-label={t('Actions')} />
              </tr>
            </thead>
            <tbody>
              {rows.map((m, index) => {
                const category = (categories || []).find((c) => c.id === m.categoryId);
                const delay = reduce ? 0 : intro ? 1.1 + index * 0.06 : index * 0.04;
                const color = category?.color || (m.type === 'income' ? 'hsl(var(--positive))' : m.type.startsWith('savings') ? 'hsl(var(--savings))' : 'hsl(var(--negative))');
                return (
                  <motion.tr
                    key={m.id}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.4, delay, ease: EASE }}
                    className="group border-b border-paper-line/60 transition-colors duration-200 hover:bg-paper last:border-0"
                  >
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-paper-line bg-paper text-ink-muted transition-colors duration-300 group-hover:border-brand/40 group-hover:text-brand-deep" aria-hidden="true">
                          <span className="h-3 w-3 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: color }} />
                        </span>
                        <span className="truncate font-body text-[13px] text-ink">{m.label}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-body text-[12px] text-ink-muted">{category?.name || t(m.type === 'income' ? 'Revenu' : 'Sans catégorie')}</td>
                    <td className="py-3 pr-3 font-body text-[12px] text-ink-faint">{fmtDateShort(m.date)}</td>
                    <td className={`py-3 pl-3 text-right font-heading text-[13px] tabular-nums ${amountTone(m)}`}>{amountText(m)}</td>
                    <td className="py-3 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => remove(m.id)}
                        aria-label={`Supprimer ${m.label}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-ink-faint opacity-0 outline-none transition-all duration-200 hover:bg-negative/10 hover:text-negative focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
