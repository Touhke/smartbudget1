import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import FormDialog from '@/components/dash/FormDialog';
import { fieldClass, labelClass } from '@/components/dash/formStyles';
import { fmtDZD, toAmount } from '@/lib/finance';
import { averageExpenses, ofMonth } from '@/lib/planning';
import { useAppText, useI18n } from '@/lib/i18n';

export default function BudgetDialog({ budget, month, monthLabel, monthBudgets, categories, movements, onSaved, onClose }) {
  const t = useAppText();
  const { lang } = useI18n();
  const used = monthBudgets.filter((b) => b.id !== budget?.id).map((b) => b.categoryId);
  const options = categories.filter((c) => c.kind === 'expense' && !used.includes(c.id));
  const [categoryId, setCategoryId] = useState(budget?.categoryId || options[0]?.id || '');
  const [limit, setLimit] = useState(budget ? String(budget.limit) : '');
  const [alertAt, setAlertAt] = useState(budget?.alertAt ?? 80);
  const average = averageExpenses(movements, categories, month).find((c) => c.id === categoryId)?.average;

  const save = async () => {
    const value = toAmount(limit);
    if (!categoryId) return t('Choisissez une catégorie.');
    if (!(value > 0)) return t('Le plafond doit être supérieur à zéro.');
    const data = { categoryId, limit: value, month, alertAt: Number(alertAt) };
    if (budget) await base44.entities.Budget.update(budget.id, data);
    else await base44.entities.Budget.create(data);
    await onSaved();
    return '';
  };

  const remove = async () => {
    await base44.entities.Budget.delete(budget.id);
    await onSaved();
  };

  return (
    <FormDialog
      title={t(budget ? "Modifier l'enveloppe" : 'Nouvelle enveloppe')}
      description={t('Budget {month}. Un repère, jamais un blocage.', { month: lang === 'en' ? monthLabel : ofMonth(monthLabel) })}
      onClose={onClose}
      onSubmit={save}
      onDelete={budget ? remove : undefined}
    >
      <label className="block">
        <span className={labelClass}>{t('Catégorie')}</span>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={fieldClass}>
          {options.length === 0 && <option value="">{t('Toutes les catégories ont une enveloppe')}</option>}
          {options.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={labelClass}>{t('Plafond (DA)')}</span>
        <input inputMode="decimal" required value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="0" className={fieldClass} />
      </label>
      {average > 0 && (
        <button type="button" onClick={() => setLimit(String(average))} className="font-body text-[12px] text-brand-ink underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand">
          {t('Utiliser ma moyenne récente : {amount}', { amount: fmtDZD(average) })}
        </button>
      )}
      <label className="block">
        <span className={labelClass}>{t('M’alerter à {percent} % du plafond', { percent: alertAt })}</span>
        <input type="range" min="50" max="100" step="5" value={alertAt} onChange={(e) => setAlertAt(e.target.value)} className="w-full accent-brand" />
      </label>
    </FormDialog>
  );
}