import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Pencil, Plus } from 'lucide-react';
import { brandButton, iconButton } from '@/components/dash/formStyles';
import CategoryDialog from '@/components/dash/CategoryDialog';
import PageHeader from '@/components/dash/PageHeader';
import Reveal from '@/components/dash/Reveal';
import { categoryIcon } from '@/components/dash/icons';
import { expenseByCategory, fmtDZD } from '@/lib/finance';

export default function Categories() {
  const { finance } = useOutletContext();
  const { categories, movements, budgets, monthRange, loading, reload } = finance;
  const [editing, setEditing] = useState(null);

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
        eyebrow="Organisation"
        title="Catégories"
        subtitle="Chaque opération est rattachée à une catégorie pour garder des comptes lisibles."
      >
        {!loading && (
          <button type="button" className={brandButton} onClick={() => setEditing('new')}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nouvelle catégorie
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
          {categories.map((category, index) => {
            const Icon = categoryIcon(category.icon);
            const total = usage.get(category.id) || 0;
            return (
              <Reveal key={category.id} delay={index * 0.05} y={14}>
                <div className="group flex items-center gap-3 rounded-2xl border border-paper-line bg-paper-soft p-4 transition-colors duration-300 hover:border-brand/45">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-paper-line transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
                    style={{ color: category.color || '#8A8A8A' }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-body text-[13px] text-ink">{category.name}</p>
                    <p className="font-body text-[11px] text-ink-faint">
                      {category.kind === 'income' ? 'Revenu' : 'Dépense'} · {counts.get(category.id) || 0} opération(s)
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-heading text-[13px] text-ink">{fmtDZD(total)}</span>
                    {category.kind === 'expense' && totalSpent > 0 && total > 0 && (
                      <p className="mt-0.5 font-heading text-[10px] text-brand-deep">
                        {Math.round((total / totalSpent) * 100)} % du total
                      </p>
                    )}
                  </div>
                  <button type="button" onClick={() => setEditing(category)} className={iconButton} aria-label={`Modifier ${category.name}`}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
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