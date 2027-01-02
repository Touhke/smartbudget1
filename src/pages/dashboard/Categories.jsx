import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useOutletContext } from 'react-router-dom';
import { Pencil, Plus } from 'lucide-react';
import { brandButton, iconButton } from '@/components/dash/formStyles';
import CategoryDialog from '@/components/dash/CategoryDialog';
import PageHeader from '@/components/dash/PageHeader';
import Reveal from '@/components/dash/Reveal';
import { expenseByCategory, fmtDZD } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

export default function Categories() {
  const { finance } = useOutletContext();
  const t = useAppText();
  const { categories, movements, budgets, monthRange, loading, reload } = finance;
  const [editing, setEditing] = useState(null);
  const reduce = useReducedMotion();

  const { usage, totalSpent, counts } = useMemo(() => {
    const map = new Map();
    expenseByCategory(movements, monthRange, categories).forEach((row) => map.set(row.id, row.total));
    movements.forEach((m) => {
      if (m.type !== 'income' || !m.categoryId) return;
      const date = m.date || '';
      if (date < monthRange.start || date > monthRange.end) return;
      map.set(m.categoryId, (map.get(m.categoryId) || 0) + (Number(m.amount) || 0));
    });
    let spent = 0;
    expenseByCategory(movements, monthRange, categories).forEach((r) => {
      spent += r.total;
    });
    const countMap = new Map();
    movements.forEach((m) => {
      if (!m.categoryId) return;
      countMap.set(m.categoryId, (countMap.get(m.categoryId) || 0) + 1);
    });
    return { usage: map, totalSpent: spent, counts: countMap };
  }, [movements, categories, monthRange]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={t('Organisation')}
        title={t('Catégories')}
        subtitle={t('Chaque opération est rattachée à une catégorie pour garder des comptes lisibles.')}
      >
        {!loading && (
          <button type="button" className={brandButton} onClick={() => setEditing('new')}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t('Nouvelle catégorie')}
          </button>
        )}
      </PageHeader>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-paper-line/40" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.length === 0 ? (
            <div className="rounded-2xl border border-paper-line bg-paper-soft px-6 py-10 text-center sm:col-span-2 xl:col-span-3">
              <h2 className="font-heading text-[17px] font-semibold text-ink">{t('Aucune catégorie pour le moment.')}</h2>
              <p className="mt-2 font-body text-[13px] text-ink-muted">{t('Créez une catégorie pour classer vos opérations.')}</p>
              <button type="button" className={`mt-4 ${brandButton}`} onClick={() => setEditing('new')}><Plus className="h-3.5 w-3.5" aria-hidden="true" />{t('Créer une catégorie')}</button>
            </div>
          ) : categories.map((category, index) => {
            const total = usage.get(category.id) || 0;
            return (
              <Reveal key={category.id} delay={index * 0.05} y={14}>
                <motion.div
                  whileHover={reduce ? undefined : { y: -4 }}
                  transition={{ duration: 0.24 }}
                  className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-t-2 border-paper-line bg-paper-soft p-4 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)]"
                  style={{ borderTopColor: category.color || '#8A8A8A' }}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper">
                    <span className="h-3.5 w-3.5 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: category.color || '#8A8A8A' }} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-body text-[13px] text-ink">{category.name}</p>
                    <p className="font-body text-[11px] text-ink-faint">
                      {t(category.kind === 'income' ? 'Revenu' : 'Dépense')} · {counts.get(category.id) || 0} {t('opération(s)')}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-heading text-[13px] text-ink">{fmtDZD(total)}</span>
                    {category.kind === 'expense' && totalSpent > 0 && total > 0 && (
                      <p className="mt-0.5 font-heading text-[10px] text-brand-deep">
                        {Math.round((total / totalSpent) * 100)} % {t('du total')}
                      </p>
                    )}
                  </div>
                  <button type="button" onClick={() => setEditing(category)} className={iconButton} aria-label={`Modifier ${category.name}`}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      )}

      {editing && (
        <CategoryDialog
          category={editing === 'new' ? null : editing}
          categories={categories}
          movements={movements}
          budgets={budgets}
          onSaved={reload}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
