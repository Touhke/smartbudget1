// Règles de calcul côté serveur. Elles reprennent celles de src/lib/finance.js :
// un transfert vers l'épargne n'est pas une dépense, un retrait n'est pas un revenu.

const parts = (s) => s.split('-').map(Number);
const iso = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const sum = (list) => Math.round(list.reduce((s, m) => s + (Number(m.amount) || 0), 0));

export function isDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = parts(s);
  return iso(y, m - 1, d) === s;
}

export const addDays = (s, n) => {
  const [y, m, d] = parts(s);
  return iso(y, m - 1, d + n);
};

export const addMonths = (s, n) => {
  const [y, m, d] = parts(s);
  const last = parts(iso(y, m + n, 0))[2];
  return iso(y, m - 1 + n, Math.min(d, last));
};

export const monthRange = (key) => {
  const [y, m] = parts(key);
  return { start: iso(y, m - 1, 1), end: iso(y, m, 0) };
};

export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

export function monthsIn(range) {
  const list = [];
  for (let d = `${range.start.slice(0, 7)}-01`; d <= range.end; d = addMonths(d, 1)) list.push(d.slice(0, 7));
  return list;
}

export const isFullMonths = (r) => r.start === monthRange(r.start.slice(0, 7)).start && r.end === monthRange(r.end.slice(0, 7)).end;

// Période précédente de durée comparable. Un mois en cours est comparé aux mêmes jours du mois d'avant.
export function comparableRange(range, today) {
  if (isFullMonths(range)) {
    const n = monthsIn(range).length;
    const inProgress = today >= range.start && today < range.end;
    return { start: addMonths(range.start, -n), end: inProgress ? addMonths(today, -n) : addDays(range.start, -1) };
  }
  const days = daysBetween(range.start, range.end) + 1;
  return { start: addDays(range.start, -days), end: addDays(range.start, -1) };
}

const within = (m, r) => m.date >= r.start && m.date <= r.end;

export function flows(movements, range) {
  const list = movements.filter((m) => within(m, range));
  const of = (type) => sum(list.filter((m) => m.type === type));
  const income = of('income');
  const expense = of('expense');
  const savingsIn = of('savings_in');
  const savingsOut = of('savings_out');
  return {
    count: list.length,
    income,
    expense,
    net: income - expense,
    savings_in: savingsIn,
    savings_out: savingsOut,
    after_savings: income - expense - savingsIn + savingsOut,
  };
}

export function balances(movements) {
  let available = 0;
  let savings = 0;
  for (const m of movements) {
    const a = Number(m.amount) || 0;
    if (m.type === 'income') available += a;
    else if (m.type === 'expense' && m.source === 'savings') savings -= a;
    else if (m.type === 'expense') available -= a;
    else if (m.type === 'savings_in') { available -= a; savings += a; }
    else if (m.type === 'savings_out') { available += a; savings -= a; }
  }
  return { available: Math.round(available), savings: Math.round(savings) };
}

export function allocated(movements, goalId) {
  const own = movements.filter((m) => m.goalId === goalId);
  return (
    sum(own.filter((m) => m.type === 'savings_in')) -
    sum(own.filter((m) => m.type === 'savings_out' || (m.type === 'expense' && m.source === 'savings')))
  );
}

export function byCategory(ledger, range, type = 'expense') {
  const total = new Map();
  for (const m of ledger.movements) {
    if (m.type === type && within(m, range)) total.set(m.categoryId, (total.get(m.categoryId) || 0) + (Number(m.amount) || 0));
  }
  return [...total.entries()]
    .map(([id, value]) => {
      const c = ledger.categories.find((x) => x.id === id);
      return { id, name: c?.name || 'Sans catégorie', icon: c?.icon || 'autre', total: Math.round(value) };
    })
    .sort((a, b) => b.total - a.total);
}

export function categoryChanges(ledger, range, previous) {
  const now = byCategory(ledger, range);
  const before = byCategory(ledger, previous);
  const ids = [...new Set([...now, ...before].map((c) => c.id))];
  return ids
    .map((id) => {
      const a = now.find((c) => c.id === id);
      const b = before.find((c) => c.id === id);
      const total = a?.total || 0;
      const prev = b?.total || 0;
      return { ...(a || b), total, previous: prev, delta: total - prev, pct: prev > 0 ? Math.round(((total - prev) / prev) * 100) : null };
    })
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

export function budgetRows(ledger, months) {
  return ledger.budgets
    .filter((b) => months.includes(b.month))
    .map((b) => {
      const spent = sum(ledger.movements.filter((m) => m.type === 'expense' && m.categoryId === b.categoryId && within(m, monthRange(b.month))));
      const ratio = b.limit > 0 ? (spent / b.limit) * 100 : 0;
      const c = ledger.categories.find((x) => x.id === b.categoryId);
      return {
        category_id: b.categoryId,
        category: c?.name || 'Sans catégorie',
        month: b.month,
        limit: b.limit,
        spent,
        remaining: Math.round(b.limit - spent),
        pct: Math.round(ratio),
        status: spent > b.limit ? 'exceeded' : ratio >= (b.alertAt ?? 80) ? 'near' : 'ok',
      };
    });
}

// Rythme observé : moyenne sur les 3 derniers mois, si au moins 2 ont reçu un versement net.
export function goalPace(movements, goalId, end) {
  const months = [0, 1, 2].map((i) => addMonths(`${end.slice(0, 7)}-01`, -i).slice(0, 7));
  const nets = months.map((key) => allocated(movements.filter((m) => m.date.slice(0, 7) === key && m.date <= end), goalId));
  return nets.filter((n) => n > 0).length >= 2 ? Math.max(0, Math.round(nets.reduce((a, b) => a + b, 0) / 3)) : 0;
}

export function goalStatus(ledger, goal, today, monthly) {
  const saved = allocated(ledger.movements.filter((m) => m.date <= today), goal.id);
  const remaining = Math.max(0, Math.round(goal.target - saved));
  const observed = goalPace(ledger.movements, goal.id, today);
  const pace = monthly > 0 ? Math.round(monthly) : observed;
  const months = remaining > 0 && pace > 0 ? Math.ceil(remaining / pace) : null;
  return {
    id: goal.id,
    name: goal.name,
    target: goal.target,
    saved,
    remaining,
    pct: goal.target > 0 ? Math.max(0, Math.min(100, Math.round((saved / goal.target) * 100))) : 0,
    deadline: goal.deadline || null,
    monthly_pace: pace || null,
    pace_source: monthly > 0 ? 'question' : observed > 0 ? 'observed' : null,
    months_needed: months,
    reached_in: months ? addMonths(`${today.slice(0, 7)}-01`, months).slice(0, 7) : null,
  };
}

// Même calcul que dataVersion dans src/lib/finance.js : signale qu'un bilan n'est plus à jour.
export function dataVersion({ movements, budgets, goals, categories }) {
  const all = [...movements, ...budgets, ...goals, ...categories];
  const latest = all.reduce((max, r) => ((r.updated_date || '') > max ? r.updated_date : max), '');
  return `${latest.slice(0, 19)}|${movements.length}.${budgets.length}.${goals.length}.${categories.length}`;
}

async function loadAll(entity, query, sort) {
  const items = [];
  let cursor;
  do {
    const page = await entity.filter(query, { sort, limit: 500, ...(cursor ? { cursor } : {}) });
    items.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return items;
}

// Filtre explicite sur le compte connecté, en plus des règles d'accès de la base.
export async function loadLedger(base44, userId) {
  const own = { created_by_id: userId };
  const e = base44.entities;
  const [movements, categories, goals, budgets] = await Promise.all([
    loadAll(e.Movement, own, '-date'),
    loadAll(e.Category, own, 'name'),
    loadAll(e.Goal, own, 'created_date'),
    loadAll(e.Budget, own, '-month'),
  ]);
  return { movements, categories, goals, budgets };
}

// Date locale du navigateur, acceptée seulement à un jour près de celle du serveur.
export function readToday(value) {
  const server = new Date().toISOString().slice(0, 10);
  return isDate(value) && Math.abs(daysBetween(server, value)) <= 1 ? value : server;
}