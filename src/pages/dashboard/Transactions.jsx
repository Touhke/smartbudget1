import React, { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/dash/PageHeader';
import AddTransactionButton from '@/components/dash/AddTransactionButton';
import Reveal from '@/components/dash/Reveal';
import QuickEntry from '@/components/transactions/QuickEntry';
import DayJournal from '@/components/transactions/DayJournal';
import RecurringPanel from '@/components/transactions/RecurringPanel';
import EditTransactionDialog from '@/components/transactions/EditTransactionDialog';
import PotentialDuplicate from '@/components/transactions/PotentialDuplicate';
import { fieldClass } from '@/components/dash/formStyles';
import { findDuplicateMovement, fmtDZD, fmtMonthLabel, inRange, validateMovement } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

const FILTERS = [
  { key: 'all', label: 'Tout', types: null },
  { key: 'expense', label: 'Dépenses', types: ['expense'] },
  { key: 'income', label: 'Revenus', types: ['income'] },
  { key: 'savings', label: 'Épargne', types: ['savings_in', 'savings_out'] },
];

export default function Transactions() {
  const { finance } = useOutletContext();
  const { movements, categories, goals, reload, loading, today, monthRange } = finance;
  const { toast } = useToast();
  const t = useAppText();
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const initialType = params.get('type');
  const [filter, setFilter] = useState(FILTERS.some((item) => item.key === initialType) ? initialType : 'all');
  const [categoryId, setCategoryId] = useState(params.get('category') || '');
  const [dateFrom, setDateFrom] = useState(params.get('start') || '');
  const [dateTo, setDateTo] = useState(params.get('end') || '');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [editing, setEditing] = useState(null);
  const [repeatCandidate, setRepeatCandidate] = useState(null);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    const type = params.get('type');
    setFilter(FILTERS.some((item) => item.key === type) ? type : 'all');
    setCategoryId(params.get('category') || '');
    setDateFrom(params.get('start') || '');
    setDateTo(params.get('end') || '');
  }, [params]);

  const normalizedQuery = q.trim().toLocaleLowerCase();
  const base = q
    ? movements.filter((movement) => {
        const category = categories.find((item) => item.id === movement.categoryId)?.name || '';
        const queryAmount = normalizedQuery.replace(/[\s,.]/g, '');
        return `${movement.label} ${category}`.toLocaleLowerCase().includes(normalizedQuery)
          || String(Math.round(Number(movement.amount) || 0)).includes(queryAmount);
      })
    : movements.filter((movement) => (dateFrom || dateTo ? true : inRange(movement.date, monthRange)));
  const types = FILTERS.find((item) => item.key === filter).types;
  const rows = base.filter((movement) => {
    if (types && !types.includes(movement.type)) return false;
    if (categoryId && movement.categoryId !== categoryId) return false;
    if (dateFrom && movement.date < dateFrom) return false;
    if (dateTo && movement.date > dateTo) return false;
    if (minAmount !== '' && Number(movement.amount) < Number(minAmount)) return false;
    if (maxAmount !== '' && Number(movement.amount) > Number(maxAmount)) return false;
    return true;
  });

  const act = async (movement, action, title) => {
    setBusyId(movement.id);
    try {
      await action();
      await reload();
      toast({ title, description: `${movement.label}, ${fmtDZD(movement.amount)}` });
    } catch {
      toast({ title: t('Action impossible'), description: t('Réessayez dans un instant.'), variant: 'destructive' });
    } finally {
      setBusyId('');
    }
  };

  const repeat = (movement) => {
    const draft = { label: movement.label, amount: movement.amount, type: movement.type, source: movement.source, date: today };
    if (movement.categoryId) draft.categoryId = movement.categoryId;
    if (movement.goalId) draft.goalId = movement.goalId;
    const check = validateMovement(movements, 0, draft, goals);
    if (!check.ok) {
      toast({ title: t('Opération refusée'), description: check.reason, variant: 'destructive' });
      return;
    }
    const duplicate = findDuplicateMovement(movements, draft);
    if (duplicate) {
      setRepeatCandidate({ movement, draft, duplicate });
      return;
    }
    act(movement, () => base44.functions.invoke('createMovement', draft), t("Refaite à la date d'aujourd'hui"));
  };

  const scope = q
    ? t('pour « {query} »', { query: q })
    : dateFrom || dateTo
      ? t('dans la période choisie')
      : t('en {month}', { month: fmtMonthLabel(monthRange.start) });
  const clearFilters = () => {
    setCategoryId('');
    setDateFrom('');
    setDateTo('');
    setMinAmount('');
    setMaxAmount('');
    setFilter('all');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t('Transactions')}
        subtitle={`${rows.length} ${t(rows.length === 1 ? 'opération' : 'opérations')} ${scope}`}
      >
        <AddTransactionButton variant="line" movements={movements} categories={categories} goals={goals} onSaved={reload} />
      </PageHeader>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-paper-line/40" />
      ) : (
        <>
          <Reveal y={14}>
            <QuickEntry movements={movements} categories={categories} today={today} onSaved={reload} />
          </Reveal>

          <RecurringPanel items={finance.recurring} categories={categories} movements={movements} today={today} onSaved={reload} />

          <div className="min-w-0 space-y-2.5">
            <section className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-3">
              <div className="mb-3 flex items-center gap-2 text-ink-muted">
                <SlidersHorizontal className="h-3.5 w-3.5 text-brand-deep" aria-hidden="true" />
                <span className="font-heading text-[10px] uppercase tracking-[0.18em]">{t('Filtrer les opérations')}</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                <label className="block">
                  <span className="mb-1 block font-body text-[10px] text-ink-muted">{t('Du')}</span>
                  <input type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => setDateFrom(event.target.value)} className={fieldClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block font-body text-[10px] text-ink-muted">{t('au')}</span>
                  <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => setDateTo(event.target.value)} className={fieldClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block font-body text-[10px] text-ink-muted">{t('Catégorie')}</span>
                  <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={fieldClass}>
                    <option value="">{t('Toutes les catégories')}</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block font-body text-[10px] text-ink-muted">{t('Montant min. (DA)')}</span>
                  <input type="number" min="0" value={minAmount} onChange={(event) => setMinAmount(event.target.value)} placeholder="0" className={fieldClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block font-body text-[10px] text-ink-muted">{t('Montant max. (DA)')}</span>
                  <input type="number" min={minAmount || 0} value={maxAmount} onChange={(event) => setMaxAmount(event.target.value)} placeholder={t('Sans limite')} className={fieldClass} />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg border border-paper-line bg-paper p-1">
                  {FILTERS.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setFilter(item.key)}
                      aria-pressed={filter === item.key}
                      className={`relative min-h-10 rounded-md px-3 py-1.5 font-heading text-[12px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand ${filter === item.key ? 'text-graphite' : 'text-ink-muted hover:text-ink'}`}
                    >
                      {filter === item.key && <motion.span layoutId="sb-tx-filter" className="absolute inset-0 rounded-md bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                      <span className="relative z-10">{t(item.label)}</span>
                    </button>
                  ))}
                </div>
                <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 font-body text-[11px] text-ink-muted transition-colors hover:bg-brand/10 hover:text-brand-ink">
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  {t('Réinitialiser')}
                </button>
              </div>
            </section>
            <PotentialDuplicate
              movement={repeatCandidate?.duplicate}
              onContinue={() => {
                const pending = repeatCandidate;
                setRepeatCandidate(null);
                if (pending) act(pending.movement, () => base44.functions.invoke('createMovement', pending.draft), t("Refaite à la date d'aujourd'hui"));
              }}
              onCancel={() => setRepeatCandidate(null)}
            />
            <DayJournal
              rows={rows}
              categories={categories}
              busyId={busyId}
              onEdit={setEditing}
              onRepeat={repeat}
              onDelete={(movement) => act(movement, () => base44.functions.invoke('manageMovement', { action: 'delete', id: movement.id }), t('Opération supprimée'))}
              empty={t('Aucune opération {scope}.', { scope })}
            />
          </div>
        </>
      )}

      {editing && (
        <EditTransactionDialog movement={editing} movements={movements} categories={categories} onSaved={reload} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
