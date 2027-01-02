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
import { useAppText, useI18n } from '@/lib/i18n';

export default function Budgets() {
  const { finance } = useOutletContext();
  const { budgets, categories, movements, loading, selectedMonth, monthRange, today, reload } = finance;
  const { toast } = useToast();
  const t = useAppText();
  const { lang } = useI18n();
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
      toast({ title: t('Modification impossible'), description: t('Réessayez dans un instant.'), variant: 'destructive' });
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
      t('Enveloppes reprises'),
      t('Votre budget {month} est prêt.', { month: lang === 'en' ? monthLabel : ofMonth(monthLabel) })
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
      t('Enveloppes rééquilibrées'),
      t('{amount} déplacés, budget total inchangé.', { amount: fmtDZD(need) })
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader title={t('Budgets')} subtitle={t('Vos enveloppes {month}. Suivez les dépenses et le montant disponible dans chaque catégorie.', { month: lang === 'en' ? monthLabel : ofMonth(monthLabel) })}>
        {!loading && (
          <button type="button" className={brandButton} onClick={() => setEditing('new')}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t('Nouvelle enveloppe')}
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
          <h2 className="font-heading text-[18px] font-semibold text-ink">{t('Préparez {month}', { month: monthLabel })}</h2>
          <p className="mx-auto mt-2 max-w-md font-body text-[13px] leading-relaxed text-ink-muted">
            {t('Répartissez votre argent par catégorie pour savoir combien vous pouvez dépenser chaque jour.')}
          </p>
          <button type="button" onClick={() => setEditing('new')} className={`mt-5 ${brandButton}`}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t('Créer une première enveloppe')}
          </button>
          {previousMonth && (
            <button type="button" disabled={busy} onClick={copyPrevious} className={`mt-5 ${lineButton}`}>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              {t('Reprendre les enveloppes {month}', { month: lang === 'en' ? fmtMonthLabel(`${previousMonth}-01`) : ofMonth(fmtMonthLabel(`${previousMonth}-01`)) })}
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
                    onDelete={() => run(() => base44.entities.Budget.delete(row.budget.id), t('Enveloppe supprimée'), t('{category} retirée du budget {month}.', { category: row.category?.name || t('Sans catégorie'), month: monthLabel }))}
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
