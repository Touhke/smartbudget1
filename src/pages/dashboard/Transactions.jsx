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
import EditTransactionDialog from '@/components/transactions/EditTransactionDialog';
import { fieldClass } from '@/components/dash/formStyles';
import { fmtDZD, fmtMonthLabel, inRange, validateMovement } from '@/lib/finance';

const FILTERS = [
  { key: 'all', label: 'Tout', types: null },
  { key: 'expense', label: 'Dépenses', types: ['expense'] },
  { key: 'income', label: 'Revenus', types: ['income'] },
  { key: 'savings', label: 'Épargne', types: ['savings_in', 'savings_out'] },
];

export default function Transactions() {
  const { finance } = useOutletContext();
  const { movements, categories, goals, reload, loading, today, monthRange, userId } = finance;
  const { toast } = useToast();
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [filter, setFilter] = useState('all');
  const [categoryId, setCategoryId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [found, setFound] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState('');

  // movements en dépendance : les résultats restent à jour après une modification.
  useEffect(() => {
    if (!q) {
      setFound(null);
      return undefined;
    }
    let alive = true;
    base44.entities.Movement.filter({ created_by_id: userId, label: { $regex: q, $options: 'i' } }, { sort: '-date', limit: 100 }).then((page) => {
      if (alive) setFound(page.items ?? []);
    });
    return () => {
      alive = false;
    };
  }, [q, movements, userId]);

  const base = q
    ? found ?? []
    : movements.filter((m) => (dateFrom || dateTo ? true : inRange(m.date, monthRange)));
  const types = FILTERS.find((f) => f.key === filter).types;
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
      toast({ title: 'Action impossible', description: 'Réessayez dans un instant.', variant: 'destructive' });
    } finally {
      setBusyId('');
    }
  };

  const repeat = (m) => {
    const draft = { label: m.label, amount: m.amount, type: m.type, source: m.source, date: today };
    if (m.categoryId) draft.categoryId = m.categoryId;
    if (m.goalId) draft.goalId = m.goalId;
    const check = validateMovement(movements, 0, draft, goals);
    if (!check.ok) {
      toast({ title: 'Opération refusée', description: check.reason, variant: 'destructive' });
      return;
    }
    act(m, () => base44.entities.Movement.create(draft), "Refaite à la date d'aujourd'hui");
  };

  const scope = q ? `pour « ${q} »` : dateFrom || dateTo ? 'dans la période choisie' : `en ${fmtMonthLabel(monthRange.start)}`;
  const clearFilters = () => {
    setCategoryId('');
    setDateFrom('');
    setDateTo('');
    setMinAmount('');
    setMaxAmount('');
    setFilter('all');
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Transactions" subtitle={`${rows.length} opération${rows.length > 1 ? 's' : ''} ${scope}`}>
        <AddTransactionButton variant="line" movements={movements} categories={categories} goals={goals} onSaved={reload} />
      </PageHeader>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-paper-line/40" />
      ) : (
        <>
          <Reveal y={14}>
            <QuickEntry movements={movements} categories={categories} today={today} onSaved={reload} />
          </Reveal>

          <div className="min-w-0 space-y-3">
              <div className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-3 sm:p-4">
                <div className="mb-3 flex items-center gap-2 text-ink-muted">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-brand-deep" aria-hidden="true" />
                  <span className="font-heading text-[10px] uppercase tracking-[0.18em]">Filtrer les opérations</span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                  <label className="block">
                    <span className="mb-1 block font-body text-[10px] text-ink-muted">Du</span>
                    <input type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => setDateFrom(event.target.value)} className={fieldClass} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-body text-[10px] text-ink-muted">Au</span>
                    <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => setDateTo(event.target.value)} className={fieldClass} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-body text-[10px] text-ink-muted">Catégorie</span>
                    <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={fieldClass}>
                      <option value="">Toutes les catégories</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-body text-[10px] text-ink-muted">Montant min. (DA)</span>
                    <input type="number" min="0" value={minAmount} onChange={(event) => setMinAmount(event.target.value)} placeholder="0" className={fieldClass} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block font-body text-[10px] text-ink-muted">Montant max. (DA)</span>
                    <input type="number" min={minAmount || 0} value={maxAmount} onChange={(event) => setMaxAmount(event.target.value)} placeholder="Sans limite" className={fieldClass} />
                  </label>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg border border-paper-line bg-paper p-1">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFilter(f.key)}
                    aria-pressed={filter === f.key}
                    className={`relative rounded-md px-3 py-1.5 font-heading text-[12px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand ${
                      filter === f.key ? 'text-graphite' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {filter === f.key && (
                      <motion.span layoutId="sb-tx-filter" className="absolute inset-0 rounded-md bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                ))}
                  </div>
                  <button type="button" onClick={clearFilters} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 font-body text-[11px] text-ink-muted transition-colors hover:bg-brand/10 hover:text-brand-ink">
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Réinitialiser
                  </button>
                </div>
              </div>
              <DayJournal
                rows={rows}
                categories={categories}
                busyId={busyId}
                onEdit={setEditing}
                onRepeat={repeat}
                onDelete={(m) => act(m, () => base44.entities.Movement.delete(m.id), 'Opération supprimée')}
                empty={q && !found ? 'Recherche en cours…' : `Aucune opération ${scope}.`}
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