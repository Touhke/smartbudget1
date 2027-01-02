// Règles métier partagées du prototype SmartBudget.
// Toutes les vues (tableau de bord, transactions, budgets, épargne, bilans)
// passent par ces mêmes fonctions : un résultat identique partout.

const pad = (n) => String(n).padStart(2, '0');

export const isoLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s) => new Date(`${s}T12:00:00`);

export function appLanguage() {
  if (typeof window === 'undefined') return 'fr';
  return window.localStorage.getItem('sb_lang') === 'en' ? 'en' : 'fr';
}

export const appLocale = (lang = appLanguage()) => (lang === 'en' ? 'en-US' : 'fr-FR');

export function toAmount(v) {
  if (v === '' || v === null || v === undefined) return NaN;
  const n = Number(String(v).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

export function fmtNumber(v, lang = appLanguage()) {
  return new Intl.NumberFormat(appLocale(lang), { maximumFractionDigits: 0 }).format(Math.round(Number(v) || 0));
}
export function fmtDZD(v, lang = appLanguage()) {
  return lang === 'en' ? `DA ${fmtNumber(v, 'en')}` : `${fmtNumber(v, 'fr')} DA`;
}
export function fmtDZDPrecise(v, lang = appLanguage()) {
  return lang === 'en'
    ? `DA ${new Intl.NumberFormat(appLocale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v) || 0)}`
    : `${new Intl.NumberFormat(appLocale(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(v) || 0)} DA`;
}
export function fmtDate(iso) {
  return iso ? parseISO(iso).toLocaleDateString(appLocale(), { day: '2-digit', month: 'long', year: 'numeric' }) : '';
}
export function fmtDateShort(iso) {
  return iso ? parseISO(iso).toLocaleDateString(appLocale(), { day: '2-digit', month: 'short' }) : '';
}
export function fmtMonthLabel(iso) {
  return iso ? parseISO(iso).toLocaleDateString(appLocale(), { month: 'long', year: 'numeric' }) : '';
}

// RM01 / RM02 — modèle de calcul du solde disponible et de l'épargne affectée.
export function derive(movements, initial) {
  let available = Number(initial) || 0;
  let savings = 0;
  let income = 0;
  let expense = 0;
  for (const m of movements) {
    const a = Number(m.amount) || 0;
    if (m.type === 'income') {
      available += a;
      income += a;
    } else if (m.type === 'expense') {
      expense += a;
      if (m.source === 'savings') savings -= a; // ne touche pas deux fois le disponible
      else available -= a;
    } else if (m.type === 'savings_in') {
      available -= a;
      savings += a;
    } else if (m.type === 'savings_out') {
      available += a;
      savings -= a;
    }
  }
  return { available, savings, netWorth: available + savings, income, expense };
}

// RM04 / RM05 — progression réelle d'un objectif.
export function goalAllocated(movements, goalId) {
  let total = 0;
  for (const m of movements) {
    if (m.goalId !== goalId) continue;
    const a = Number(m.amount) || 0;
    if (m.type === 'savings_in') total += a;
    else if (m.type === 'savings_out') total -= a;
    else if (m.type === 'expense' && m.source === 'savings') total -= a;
  }
  return total;
}

export const PERIODS = [
  { key: 'day', label: 'Jour' },
  { key: 'week', label: 'Semaine' },
  { key: 'month', label: 'Mois' },
  { key: 'quarter', label: 'Trimestre' },
  { key: 'year', label: 'Année' },
];

// RM11 — bornes de période : début inclus, fin incluse dans cette démonstration.
export function rangeFor(kind, anchor) {
  const d = parseISO(anchor);
  const y = d.getFullYear();
  const m = d.getMonth();
  if (kind === 'day') return { start: isoLocal(d), end: isoLocal(d) };
  if (kind === 'week') {
    const shift = (d.getDay() + 6) % 7; // semaine du lundi au dimanche
    const s = new Date(y, m, d.getDate() - shift);
    const e = new Date(y, m, d.getDate() - shift + 6);
    return { start: isoLocal(s), end: isoLocal(e) };
  }
  if (kind === 'month') return { start: isoLocal(new Date(y, m, 1)), end: isoLocal(new Date(y, m + 1, 0)) };
  if (kind === 'quarter') {
    const q = Math.floor(m / 3);
    return { start: isoLocal(new Date(y, q * 3, 1)), end: isoLocal(new Date(y, q * 3 + 3, 0)) };
  }
  return { start: isoLocal(new Date(y, 0, 1)), end: isoLocal(new Date(y, 11, 31)) };
}

// Mois précédent d'une plage mensuelle — pour les tendances réelles des cartes.
export function monthRangeBefore(range) {
  const d = parseISO(range.start);
  const prev = new Date(d.getFullYear(), d.getMonth(), 0); // dernier jour du mois précédent
  return rangeFor('month', isoLocal(prev));
}

// Clé de mois AAAA-MM à partir d'une date ISO.
export function monthKey(iso) {
  if (!iso) return '';
  return String(iso).slice(0, 7);
}

// Bornes d'un mois identifié par sa clé AAAA-MM.
export function rangeForMonthKey(key) {
  const [y, m] = String(key).split('-').map(Number);
  return { start: isoLocal(new Date(y, m - 1, 1)), end: isoLocal(new Date(y, m, 0)) };
}

// Liste des mois à proposer dans le sélecteur : mois en cours + tous les mois
// contenant au moins une opération, du plus récent au plus ancien.
export function availableMonths(movements, today) {
  const set = new Set();
  set.add(monthKey(today));
  for (const m of movements || []) {
    if (m.date) set.add(monthKey(m.date));
  }
  return [...set]
    .sort((a, b) => (a < b ? 1 : -1))
    .map((key) => {
      const r = rangeForMonthKey(key);
      return {
        key,
        label: parseISO(r.start).toLocaleDateString(appLocale(), { month: 'long', year: 'numeric' }),
        current: key === monthKey(today),
        range: r,
      };
    });
}

// Période précédente de même durée qu'une plage donnée (mois, trimestre, année
// ou intervalle personnalisé) — pour les comparaisons des rapports.
export function previousRangeFor(range) {
  const s = parseISO(range.start);
  const e = parseISO(range.end);
  const spanDays = Math.round((e - s) / 86400000) + 1;
  const prevEnd = new Date(s.getFullYear(), s.getMonth(), s.getDate() - 1);
  const prevStart = new Date(prevEnd.getFullYear(), prevEnd.getMonth(), prevEnd.getDate() - spanDays + 1);
  return { start: isoLocal(prevStart), end: isoLocal(prevEnd) };
}

// Période de comparaison, identique à celle des bilans calculés sur le serveur
// (base44/shared/ledger.ts) : une période en cours est comparée aux mêmes jours
// de la période d'avant, pas à une période complète.
export function comparableRange(range, today) {
  const s = parseISO(range.start);
  const e = parseISO(range.end);
  const fullMonths = s.getDate() === 1 && new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1).getDate() === 1;
  if (!fullMonths) return previousRangeFor(range);
  const n = (e.getFullYear() - s.getFullYear()) * 12 + e.getMonth() - s.getMonth() + 1;
  const start = isoLocal(new Date(s.getFullYear(), s.getMonth() - n, 1));
  if (today < range.start || today >= range.end) {
    return { start, end: isoLocal(new Date(s.getFullYear(), s.getMonth(), 0)) };
  }
  const t = parseISO(today);
  const lastDay = new Date(t.getFullYear(), t.getMonth() - n + 1, 0).getDate();
  return { start, end: isoLocal(new Date(t.getFullYear(), t.getMonth() - n, Math.min(t.getDate(), lastDay))) };
}

// Compare les mouvements réellement réalisés sur deux plages de même durée.
export function periodTrends(movements, currentRange, previousRange) {
  const rows = movements || [];
  const inRange = (range) => derive(rows.filter((m) => m.date >= range.start && m.date <= range.end), 0);
  const current = inRange(currentRange);
  const previous = inRange(previousRange);
  const pct = (value, baseline) => {
    const base = Math.abs(baseline);
    if (!Number.isFinite(base) || base === 0) return value === 0 ? 0 : null;
    return Math.round(((value - baseline) / base) * 100);
  };
  return {
    available: { pct: pct(current.available, previous.available), positive: current.available >= previous.available },
    income: { pct: pct(current.income, previous.income), positive: current.income >= previous.income },
    expense: { pct: pct(current.expense, previous.expense), positive: current.expense <= previous.expense },
    savings: { pct: pct(current.savings, previous.savings), positive: current.savings >= previous.savings },
  };
}

// Même empreinte que sur le serveur : signale qu'un bilan enregistré n'est plus à jour.
export function dataVersion({ movements, budgets, goals, categories }) {
  const all = [...movements, ...budgets, ...goals, ...categories];
  const latest = all.reduce((max, r) => ((r.updated_date || '') > max ? r.updated_date : max), '');
  return `${latest.slice(0, 19)}|${movements.length}.${budgets.length}.${goals.length}.${categories.length}`;
}

// Série journalière (revenus/dépenses) pour une plage donnée — utilisée par le
// graphique quand un mois (ou une période personnalisée courte) est sélectionné.
export function dailySeries(movements, range) {
  const s = parseISO(range.start);
  const e = parseISO(range.end);
  const rows = [];
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    const iso = isoLocal(d);
    const f = flowsInRange(movements, { start: iso, end: iso });
    rows.push({
      label: d.toLocaleDateString(appLocale(), { day: '2-digit', month: 'short' }),
      income: f.income,
      expense: f.expense,
    });
  }
  return rows;
}

export const inRange = (iso, range) => iso >= range.start && iso <= range.end;

export function flowsInRange(movements, range) {
  const acc = { income: 0, expense: 0, savingsIn: 0, savingsOut: 0, savingsFunded: 0, count: 0 };
  for (const m of movements) {
    if (!inRange(m.date, range)) continue;
    const a = Number(m.amount) || 0;
    acc.count += 1;
    if (m.type === 'income') acc.income += a;
    else if (m.type === 'expense') {
      acc.expense += a;
      if (m.source === 'savings') acc.savingsFunded += a;
    } else if (m.type === 'savings_in') acc.savingsIn += a;
    else if (m.type === 'savings_out') acc.savingsOut += a;
  }
  acc.net = acc.income - acc.expense - acc.savingsIn + acc.savingsOut;
  return acc;
}

export function balanceUpTo(movements, initial, endIso) {
  return derive(movements.filter((m) => m.date <= endIso), initial).available;
}

export function expenseByCategory(movements, range, categories) {
  const totals = new Map();
  for (const m of movements) {
    if (m.type !== 'expense' || !inRange(m.date, range)) continue;
    totals.set(m.categoryId, (totals.get(m.categoryId) || 0) + (Number(m.amount) || 0));
  }
  return [...totals.entries()]
    .map(([id, total]) => {
      const c = categories.find((x) => x.id === id) || { name: 'Sans catégorie', color: '#8A8A8A', mark: '—' };
      return { id, name: c.name, color: c.color, mark: c.mark, total };
    })
    .sort((a, b) => b.total - a.total);
}

export function monthlySeries(movements, initial, count, anchor) {
  const end = parseISO(anchor);
  const rows = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(end.getFullYear(), end.getMonth() - i, 1);
    const key = isoLocal(d);
    const f = flowsInRange(movements, rangeFor('month', key));
    rows.push({
      key,
      label: d.toLocaleDateString(appLocale(), { month: 'short' }),
      income: f.income,
      expense: f.expense,
      net: f.net,
      available: 0,
    });
  }
  const firstKey = rows[0] ? rows[0].key : anchor;
  let running = balanceUpTo(movements, initial, firstKey);
  rows.forEach((r) => {
    running += r.net;
    r.available = running;
  });
  return rows;
}

export function budgetUsage(budget, movements) {
  const range = rangeFor('month', `${budget.month}-01`);
  const spent = movements
    .filter((m) => m.type === 'expense' && m.categoryId === budget.categoryId && inRange(m.date, range))
    .reduce((s, m) => s + (Number(m.amount) || 0), 0);
  const ratio = budget.limit > 0 ? spent / budget.limit : 0;
  return { spent, remaining: budget.limit - spent, ratio, exceeded: spent > budget.limit, alert: ratio * 100 >= budget.alertAt };
}

export const MOVE_LABEL = {
  income: 'Revenu',
  expense: 'Dépense',
  savings_in: 'Transfert vers épargne',
  savings_out: "Retrait d'épargne",
};

export function flowLabel(m, lang = appLanguage()) {
  if (m.type === 'expense' && m.source === 'savings') return lang === 'en' ? 'Savings-funded expense' : 'Dépense financée par l’épargne';
  if (lang === 'en') {
    return {
      income: 'Income',
      expense: 'Expense',
      savings_in: 'Transfer to savings',
      savings_out: 'Withdrawal from savings',
    }[m.type] || 'Transaction';
  }
  return MOVE_LABEL[m.type] || 'Opération';
}

// RM03 / RM05 / RM07 — la validation qui protège la cohérence du solde.
export function validateMovement(movements, initial, draft, goals = []) {
  const amount = toAmount(draft.amount);
  if (!Number.isFinite(amount)) return { ok: false, reason: 'Le montant doit être un nombre valide.' };
  if (amount <= 0) return { ok: false, reason: 'Le montant doit être strictement supérieur à zéro.' };
  if (!draft.date) return { ok: false, reason: "La date de l'opération est obligatoire." };

  const kind = draft.type;
  if (kind !== 'savings_in' && kind !== 'savings_out' && !draft.categoryId) {
    return { ok: false, reason: 'Choisissez une catégorie.' };
  }
  if (kind === 'income' && !draft.categoryId) return { ok: false, reason: 'Choisissez une catégorie de revenu.' };

  const state = derive(movements, initial);

  if (kind === 'income') return { ok: true, movement: draft };

  if (kind === 'expense') {
    if (draft.source === 'savings') {
      if (!draft.goalId) return { ok: false, reason: 'Choisissez l’objectif d’épargne qui finance la dépense.' };
      const allocated = goalAllocated(movements, draft.goalId);
      if (amount > allocated) {
        return { ok: false, reason: `Épargne affectée insuffisante sur cet objectif : ${fmtDZD(allocated)} disponibles.` };
      }
      return { ok: true, movement: draft };
    }
    if (amount > state.available) {
      return { ok: false, reason: `Solde disponible insuffisant : ${fmtDZD(state.available)} disponibles. Opération refusée, aucun mouvement enregistré.` };
    }
    return { ok: true, movement: draft };
  }

  if (kind === 'savings_in') {
    if (!draft.goalId) return { ok: false, reason: 'Choisissez un objectif d’épargne.' };
    if (amount > state.available) {
      return { ok: false, reason: `Solde disponible insuffisant : ${fmtDZD(state.available)} disponibles pour l’affectation.` };
    }
    return { ok: true, movement: draft };
  }

  if (kind === 'savings_out') {
    if (!draft.goalId) return { ok: false, reason: 'Choisissez un objectif d’épargne.' };
    const allocated = goalAllocated(movements, draft.goalId);
    if (amount > allocated) {
      return { ok: false, reason: `Retrait supérieur à l’épargne affectée à cet objectif : ${fmtDZD(allocated)}.` };
    }
    return { ok: true, movement: draft };
  }

  void goals;
  return { ok: false, reason: 'Type d’opération inconnu.' };
}

// Détecte une saisie probablement répétée; n'empêche jamais l'utilisateur de
// confirmer une opération légitime de même montant et même jour.
export function findDuplicateMovement(movements, draft, excludeId) {
  const amount = toAmount(draft.amount);
  const normalize = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const label = normalize(draft.label);
  return (movements || []).find((movement) => {
    if (movement.id === excludeId || movement.date !== draft.date || movement.type !== draft.type) return false;
    if (Math.abs((Number(movement.amount) || 0) - amount) > 0.009) return false;
    if ((movement.categoryId || '') !== (draft.categoryId || '') || (movement.goalId || '') !== (draft.goalId || '')) return false;
    return !label || !normalize(movement.label) || normalize(movement.label) === label || Boolean(draft.categoryId || draft.goalId);
  }) || null;
}
