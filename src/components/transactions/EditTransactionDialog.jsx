import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import FormDialog from '@/components/dash/FormDialog';
import { fieldClass, labelClass } from '@/components/dash/formStyles';
import { derive, flowLabel, toAmount, validateMovement } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

export default function EditTransactionDialog({ movement, movements, categories, onSaved, onClose }) {
  const t = useAppText();
  const [form, setForm] = useState({
    label: movement.label,
    amount: String(movement.amount),
    date: movement.date,
    categoryId: movement.categoryId || '',
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const hasCategory = movement.type === 'income' || movement.type === 'expense';

  const save = async () => {
    const others = movements.filter((m) => m.id !== movement.id);
    const next = {
      label: form.label.trim() || movement.label,
      amount: toAmount(form.amount),
      date: form.date,
      ...(hasCategory ? { categoryId: form.categoryId } : {}),
    };
    const draft = { ...movement, ...next };
    const check = validateMovement(others, 0, draft);
    if (!check.ok) return t(check.reason);
    if (derive([...others, draft], 0).available < 0) return t('Cette modification rendrait votre solde négatif.');
    await base44.functions.invoke('manageMovement', { action: 'update', id: movement.id, movement: next });
    await onSaved();
    return '';
  };

  return (
    <FormDialog title={t("Modifier l'opération")} description={flowLabel(movement)} onClose={onClose} onSubmit={save}>
      <label className="block">
        <span className={labelClass}>{t('Libellé')}</span>
        <input value={form.label} onChange={set('label')} className={fieldClass} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={labelClass}>{t('Montant (DA)')}</span>
          <input inputMode="decimal" required value={form.amount} onChange={set('amount')} className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{t('Date')}</span>
          <input type="date" required value={form.date} onChange={set('date')} className={fieldClass} />
        </label>
      </div>
      {hasCategory && (
        <label className="block">
          <span className={labelClass}>{t('Catégorie')}</span>
          <select value={form.categoryId} onChange={set('categoryId')} className={fieldClass}>
            <option value="">{t('Choisir une catégorie')}</option>
            {categories.filter((c) => c.kind === movement.type).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      )}
    </FormDialog>
  );
}
