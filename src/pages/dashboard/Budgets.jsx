import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Copy, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/dash/PageHeader';
import Reveal from '@/components/dash/Reveal';
import { brandButton, lineButton } from '@/components/dash/formStyles';
import BudgetDialog from '@/components/budgets/BudgetDialog';
import BudgetPulse from '@/components/budgets/BudgetPulse';
import EnvelopeCard from '@/components/budgets/EnvelopeCard';
import { budgetUsage, fmtDZD, fmtMonthLabel } from '@/lib/finance';
import { ofMonth } from '@/lib/planning';

export default function Budgets() {
  const { finance } = useOutletContext();
  const { budgets, categories, movements, loading, selectedMonth, monthRange, today, reload } = finance;
  const { toast } = useToast();
  const [editing, setEditing] = useState(null); // null, 'new' ou une enveloppe
  const [busy, setBusy] = useState(false);
  const monthLabel = fmtMonthLabel(monthRange.start);

  const rows = useMemo(
    () =>
      budgets
        .filter((b) => b.month === selectedMonth)
        .map((budget) => ({
          budget,
          usage: budgetUsage(budget, movements),
          category: categories.find((c) => c.id === budget.categoryId),
        })),
    [budgets, categories, movements, selectedMonth]
  );

  const previousMonth = budgets.map((b) => b.month).filter((m) => m < selectedMonth).sort().pop();

  const pace = useMemo(() => {
    if (selectedMonth !== today.slice(0, 7)) return null;
    const day = Number(today.slice(8));
    const total = Number(monthRange.end.slice(8));
    return { elapsed: day / total, daysLeft: total - day + 1 };
  }, [selectedMonth, today, monthRange]);

  const run = async (action, title, description) => {
    setBusy(true);
    try {
      await action();
      await reload();
      toast({ title, description });
    } catch {
      toast({ title: 'Modification impossible', description: 'Réessayez dans un instant.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const copyPrevious = () =>
    run(
      () =>
        base44.entities.Budget.bulkCreate(
          budgets
            .filter((b) => b.month === previousMonth)
            .map(({ categoryId, limit, alertAt }) => ({ categoryId, limit, alertAt, month: selectedMonth }))
        ),
      'Enveloppes reprises',
      `Votre budget ${ofMonth(monthLabel)} est prêt.`
    );

  // L'enveloppe la mieux garnie qui peut absorber tout le dépassement.
  const donorFor = (row) => {
    if (!row.usage.exceeded) return null;
    const need = -row.usage.remaining;
    return rows.filter((r) => r.usage.remaining >= need && r.budget.limit > need).sort((a, b) => b.usage.remaining - a.usage.remaining)[0];
  };

  const cover = (row, donor) => {
    const need = -row.usage.remaining;
    return run(
      () =>
        base44.entities.Budget.bulkUpdate([
          { id: row.budget.id, limit: row.budget.limit + need },
          { id: donor.budget.id, limit: donor.budget.limit - need },
        ]),
      'Enveloppes rééquilibrées',
      `${fmtDZD(need)} déplacés, budget total inchangé.`
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Budgets" subtitle={`Vos enveloppes ${ofMonth(monthLabel)}. Suivez les dépenses et le montant disponible dans chaque catégorie.`}>
        {!loading && (
          <button type="button" className={brandButton} onClick={() => setEditing('new')}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Nouvelle enveloppe
          </button>
        )}
      </PageHeader>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-paper-line/40" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-paper-soft px-6 py-12 text-center">
          <h2 className="font-heading text-[18px] font-semibold text-ink">Préparez {monthLabel}</h2>
          <p className="mx-auto mt-2 max-w-md font-body text-[13px] leading-relaxed text-ink-muted">
            Répartissez votre argent par catégorie pour savoir combien vous pouvez dépenser chaque jour.
          </p>
          {previousMonth && (
            <button type="button" disabled={busy} onClick={copyPrevious} className={`mt-5 ${lineButton}`}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Reprendre les enveloppes {ofMonth(fmtMonthLabel(`${previousMonth}-01`))}
            </button>
          )}
        </div>
      ) : (
        <>
          <Reveal y={14}>
            <BudgetPulse
              limit={rows.reduce((s, r) => s + r.budget.limit, 0)}
              spent={rows.reduce((s, r) => s + r.usage.spent, 0)}
              pace={pace}
            />
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((row, index) => {
              const donor = donorFor(row);
              return (
                <Reveal key={row.budget.id} delay={index * 0.05} className="h-full">
                  <EnvelopeCard
                    {...row}
                    pace={pace}
                    busy={busy}
                    donor={donor && { name: donor.category?.name || 'Sans catégorie' }}
                    onEdit={() => setEditing(row.budget)}
                    onCover={() => cover(row, donor)}
                    onDelete={() => run(() => base44.entities.Budget.delete(row.budget.id), 'Enveloppe supprimée', `${row.category?.name || 'Sans catégorie'} retirée du budget ${monthLabel}.`)}
                  />
                </Reveal>
              );
            })}
          </div>
        </>
      )}

      {editing && (
        <BudgetDialog
          budget={editing === 'new' ? null : editing}
          month={selectedMonth}
          monthLabel={monthLabel}
          monthBudgets={rows.map((r) => r.budget)}
          categories={categories}
          movements={movements}
          onSaved={reload}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}