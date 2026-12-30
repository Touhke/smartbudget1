import { useCallback, useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { loadAll } from '@/lib/loadAll';
import { DEFAULT_CATEGORIES } from '@/lib/defaultCategories';
import {
  availableMonths,
  dataVersion,
  derive,
  flowsInRange,
  isoLocal,
  rangeForMonthKey,
  rangeFor,
} from '@/lib/finance';

const EMPTY = { movements: [], categories: [], goals: [], budgets: [] };

// Partagée entre les montages pour ne jamais créer deux fois les catégories.
let creatingCategories = null;

/* Source unique des données financières du dashboard. */
export default function useFinance() {
  const { user } = useAuth();
  const userId = user?.id;
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);

  // Mois actuellement sélectionné dans le sélecteur partagé (AAAA-MM).
  // Par défaut le mois en cours ; persiste across la navigation grâce au layout.
  const today = useMemo(() => isoLocal(new Date()), []);
  const [selectedMonth, setSelectedMonth] = useState(() => today.slice(0, 7));

  const reload = useCallback(async () => {
    if (!userId) return;
    // Filtre explicite : un administrateur ne doit pas voir les comptes des autres mélangés au sien.
    const own = { created_by_id: userId };
    const e = base44.entities;
    const [movements, saved, goals, budgets] = await Promise.all([
      loadAll(e.Movement, own, '-date'),
      loadAll(e.Category, own, 'name'),
      loadAll(e.Goal, own, 'created_date'),
      loadAll(e.Budget, own, '-month'),
    ]);
    let categories = saved;
    if (categories.length === 0) {
      creatingCategories ??= e.Category.bulkCreate(DEFAULT_CATEGORIES);
      await creatingCategories;
      categories = await loadAll(e.Category, own, 'name');
    }
    setData({ movements, categories, goals, budgets });
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Le mois choisi pilote revenus/dépenses/graphique/budgets/transactions du mois.
  const monthRange = useMemo(() => rangeForMonthKey(selectedMonth), [selectedMonth]);

  // Solde disponible et épargne réservée : toujours calculés sur l'ensemble des
  // opérations (jusqu'à aujourd'hui), sans dépendre du mois sélectionné.
  const totals = useMemo(() => derive(data.movements, 0), [data.movements]);
  const month = useMemo(() => flowsInRange(data.movements, monthRange), [data.movements, monthRange]);
  const version = useMemo(() => dataVersion(data), [data]);

  const months = useMemo(
    () => availableMonths(data.movements, today),
    [data.movements, today]
  );

  const currentMonthRange = useMemo(() => rangeFor('month', today), [today]);

  return {
    ...data,
    userId,
    version,
    loading,
    reload,
    totals,
    month,
    monthRange,
    today,
    selectedMonth,
    setSelectedMonth,
    months,
    currentMonthRange,
  };
}