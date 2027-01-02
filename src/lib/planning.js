import { appLanguage, fmtDZD, goalAllocated, budgetUsage, expenseByCategory, inRange, monthKey, monthRangeBefore, parseISO } from './finance';

// « de mars », mais « d'octobre ».
export const ofMonth = (label) => (/^[ao]/i.test(label) ? `d'${label}` : `de ${label}`);

// Moyenne mensuelle par catégorie sur les 3 derniers mois avec dépenses, avant beforeKey (AAAA-MM).
export function averageExpenses(movements, categories, beforeKey) {
  const past = movements.filter((m) => m.type === 'expense' && monthKey(m.date) < beforeKey);
  const months = [...new Set(past.map((m) => monthKey(m.date)))].sort().slice(-3);
  if (months.length === 0) return [];
  return categories
    .filter((c) => c.kind === 'expense')
    .map((c) => {
      const total = past
        .filter((m) => m.categoryId === c.id && months.includes(monthKey(m.date)))
        .reduce((sum, m) => sum + m.amount, 0);
      return { ...c, average: Math.round(total / months.length) };
    })
    .filter((c) => c.average > 0)
    .sort((a, b) => b.average - a.average);
}

// Nombre de mois restants avant une échéance ; 0 si elle est absente ou passée.
export function monthsUntil(deadline, today) {
  if (!deadline || deadline <= today) return 0;
  const a = parseISO(today);
  const b = parseISO(deadline);
  return Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth());
}

// Effort mensuel nécessaire pour tenir l'échéance d'un objectif.
export function goalPlan(goal, movements, today) {
  const allocated = goalAllocated(movements, goal.id);
  const remaining = Math.max(0, goal.target - allocated);
  const months = monthsUntil(goal.deadline, today);
  const pct = goal.target > 0 ? Math.max(0, Math.min(100, (allocated / goal.target) * 100)) : 0;
  const late = Boolean(goal.deadline) && goal.deadline <= today && remaining > 0;
  const recentStart = new Date(parseISO(today).getFullYear(), parseISO(today).getMonth() - 3, 1);
  const recentStartIso = `${recentStart.getFullYear()}-${String(recentStart.getMonth() + 1).padStart(2, '0')}-01`;
  let recentNet = 0;
  for (const movement of movements) {
    if (movement.goalId !== goal.id || movement.date < recentStartIso || movement.date > today) continue;
    if (movement.type === 'savings_in') recentNet += Number(movement.amount) || 0;
    else if (movement.type === 'savings_out' || (movement.type === 'expense' && movement.source === 'savings')) recentNet -= Number(movement.amount) || 0;
  }
  const averageMonthly = Math.max(0, recentNet / 3);
  const estimatedMonths = remaining === 0 ? 0 : months || (averageMonthly > 0 ? Math.ceil(remaining / averageMonthly) : 0);
  const estimated = estimatedMonths ? new Date(parseISO(today).getFullYear(), parseISO(today).getMonth() + estimatedMonths, 1) : null;
  const estimatedDate = estimated ? `${estimated.getFullYear()}-${String(estimated.getMonth() + 1).padStart(2, '0')}-${String(Math.min(parseISO(today).getDate(), new Date(estimated.getFullYear(), estimated.getMonth() + 1, 0).getDate())).padStart(2, '0')}` : null;
  return {
    allocated,
    remaining,
    months,
    monthly: months > 0 ? Math.ceil(remaining / months) : 0,
    estimatedMonths,
    estimatedDate,
    pct,
    late,
  };
}

// Constats calculés sur les vraies données du mois.
export function buildInsights({ movements, categories, budgets, goals, month, monthRange, selectedMonth, today }) {
  const en = appLanguage() === 'en';
  const list = [];
  const spending = expenseByCategory(movements, monthRange, categories);
  const before = expenseByCategory(movements, monthRangeBefore(monthRange), categories);

  if (month.income > 0) {
    const saved = month.savingsIn - month.savingsOut;
    const rate = Math.round((saved / month.income) * 100);
    list.push(
      rate >= 20
        ? { id: 'rate', tone: 'good', title: en ? `${rate}% of your income saved` : `${rate} % de vos revenus mis de côté`, text: en ? 'You are above the common 20% benchmark. Keep the pace that works for you.' : 'Vous dépassez le repère courant de 20 %. Gardez ce rythme.', to: '/objectifs', action: en ? 'View savings goals' : 'Voir mes objectifs' }
        : { id: 'rate', tone: 'warn', title: en ? `${rate}% of your income saved` : `${rate} % de vos revenus mis de côté`, text: en ? `${fmtDZD(month.income * 0.2 - saved)} more would reach the 20% reference this month.` : `Pour atteindre 20 %, il manque ${fmtDZD(month.income * 0.2 - saved)} ce mois-ci.`, to: '/objectifs', action: en ? 'Add to savings' : "Alimenter l'épargne" }
    );
  }

  const monthBudgets = budgets.filter((b) => b.month === selectedMonth);
  const nameOf = (id) => categories.find((c) => c.id === id)?.name || 'Sans catégorie';
  monthBudgets.forEach((b) => {
    const u = budgetUsage(b, movements);
    if (u.exceeded) {
      list.push({ id: b.id, tone: 'bad', title: en ? `${nameOf(b.categoryId)} budget exceeded` : `Enveloppe ${nameOf(b.categoryId)} dépassée`, text: en ? `Over by ${fmtDZD(-u.remaining)}. Another budget may be able to cover it.` : `Dépassement de ${fmtDZD(-u.remaining)}. Une autre enveloppe peut peut-être le couvrir.`, to: '/budgets', action: en ? 'Rebalance' : 'Rééquilibrer' });
    } else if (u.alert) {
      list.push({ id: b.id, tone: 'warn', title: en ? `${nameOf(b.categoryId)} budget is nearly used` : `Enveloppe ${nameOf(b.categoryId)} presque vide`, text: en ? `${fmtDZD(u.remaining)} remains out of ${fmtDZD(b.limit)}.` : `Il reste ${fmtDZD(u.remaining)} sur ${fmtDZD(b.limit)}.`, to: '/budgets', action: en ? 'View budget' : "Voir l'enveloppe" });
    }
  });
  if (monthBudgets.length === 0) {
    list.push({ id: 'no-budget', tone: 'warn', title: en ? 'No budgets this month' : 'Aucune enveloppe ce mois-ci', text: en ? 'Create one or reuse budgets from a previous month.' : 'Vous pouvez en créer une, ou reprendre celles d’un mois précédent.', to: '/budgets', action: en ? 'Plan the month' : 'Préparer le mois' });
  }

  if (spending[0] && month.expense > 0) {
    list.push({ id: 'top', tone: 'info', title: en ? `${spending[0].name}, top category this month` : `${spending[0].name}, premier poste du mois`, text: en ? `${fmtDZD(spending[0].total)}, or ${Math.round((spending[0].total / month.expense) * 100)}% of your spending.` : `${fmtDZD(spending[0].total)}, soit ${Math.round((spending[0].total / month.expense) * 100)} % de vos dépenses.`, to: '/rapports', action: en ? 'Analyze' : 'Analyser' });
  }

  const rise = spending
    .map((s) => ({ ...s, diff: s.total - (before.find((b) => b.id === s.id)?.total ?? s.total) }))
    .sort((a, b) => b.diff - a.diff)[0];
  if (rise?.diff > 0) {
    list.push({ id: 'rise', tone: 'warn', title: en ? `${rise.name} is up` : `${rise.name} en hausse`, text: en ? `${fmtDZD(rise.diff)} more than the previous month.` : `${fmtDZD(rise.diff)} de plus que le mois précédent.`, to: '/transactions', action: en ? 'View transactions' : 'Voir les opérations' });
  }

  const urgent = goals
    .map((g) => ({ g, plan: goalPlan(g, movements, today) }))
    .filter(({ plan }) => plan.months > 0 && plan.remaining > 0)
    .sort((a, b) => a.plan.months - b.plan.months)[0];
  if (urgent) {
    list.push({ id: 'goal', tone: 'info', title: en ? `Keep moving toward “${urgent.g.name}”` : `Cap sur « ${urgent.g.name} »`, text: en ? `The current plan needs ${fmtDZD(urgent.plan.monthly)} per month for ${urgent.plan.months} months to meet the deadline.` : `${fmtDZD(urgent.plan.monthly)} par mois pendant ${urgent.plan.months} mois pour tenir l'échéance.`, to: '/objectifs', action: en ? 'View goal' : 'Voir l’objectif' });
  }

  return list;
}

// Jours sans dépense : jours écoulés du mois et meilleure série.
export function noSpendDays(movements, range, today) {
  const spent = new Set(movements.filter((m) => m.type === 'expense' && inRange(m.date, range)).map((m) => m.date));
  const last = Number(range.end.slice(8));
  const days = Array.from({ length: last }, (_, i) => {
    const iso = `${range.start.slice(0, 8)}${String(i + 1).padStart(2, '0')}`;
    return { iso, day: i + 1, state: iso > today ? 'future' : spent.has(iso) ? 'spent' : 'free' };
  });
  let best = 0;
  let run = 0;
  days.forEach((d) => {
    run = d.state === 'free' ? run + 1 : 0;
    best = Math.max(best, run);
  });
  return { days, best, free: days.filter((d) => d.state === 'free').length };
}
