import React, { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/dash/PageHeader';
import AddTransactionButton from '@/components/dash/AddTransactionButton';
import Reveal from '@/components/dash/Reveal';
import QuickEntry from '@/components/transactions/QuickEntry';
import SpendingCalendar from '@/components/transactions/SpendingCalendar';
import DayJournal from '@/components/transactions/DayJournal';
import EditTransactionDialog from '@/components/transactions/EditTransactionDialog';
import { fmtDate, fmtDZD, fmtMonthLabel, inRange, validateMovement } from '@/lib/finance';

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
  const [day, setDay] = useState('');
  const [found, setFound] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState('');

  useEffect(() => setDay(''), [monthRange]);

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

  const base = q ? found ?? [] : movements.filter((m) => (day ? m.date === day : inRange(m.date, monthRange)));
  const types = FILTERS.find((f) => f.key === filter).types;
  const rows = types ? base.filter((m) => types.includes(m.type)) : base;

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

  const scope = q ? `pour « ${q} »` : day ? `le ${fmtDate(day)}` : `en ${fmtMonthLabel(monthRange.start)}`;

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

          <div className={`grid items-start gap-5 ${q ? '' : 'lg:grid-cols-[270px_minmax(0,1fr)]'}`}>
            {!q && (
              <SpendingCalendar movements={movements} range={monthRange} today={today} selected={day} onSelect={setDay} />
            )}
            <div className="min-w-0 space-y-3">
              <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg border border-paper-line bg-paper-soft p-1">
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
          </div>
        </>
      )}

      {editing && (
        <EditTransactionDialog movement={editing} movements={movements} categories={categories} onSaved={reload} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}