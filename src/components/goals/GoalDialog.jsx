import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import FormDialog from '@/components/dash/FormDialog';
import { GOAL_ICONS } from '@/components/dash/icons';
import { fieldClass, labelClass } from '@/components/dash/formStyles';
import { fmtDZD, goalAllocated, toAmount } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

const ICON_LABELS = { voyage: 'Voyage', ordinateur: 'Ordinateur', voiture: 'Voiture', maison: 'Maison', objectif: 'Autre' };

export default function GoalDialog({ goal, movements, onSaved, onClose }) {
  const t = useAppText();
  const [form, setForm] = useState({
    name: goal?.name || '',
    target: goal ? String(goal.target) : '',
    deadline: goal?.deadline || '',
    icon: goal?.icon || 'objectif',
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async () => {
    const target = toAmount(form.target);
    if (!form.name.trim()) return t('Donnez un nom à votre projet.');
    if (!(target > 0)) return t('Le montant visé doit être supérieur à zéro.');
    const data = { name: form.name.trim(), target, icon: form.icon, deadline: form.deadline || null };
    if (goal) await base44.entities.Goal.update(goal.id, data);
    else {
      if (!data.deadline) delete data.deadline;
      await base44.entities.Goal.create(data);
    }
    await onSaved();
    return '';
  };

  const remove = async () => {
    const allocated = goalAllocated(movements, goal.id);
    if (allocated > 0) return t('Retirez d’abord les {amount} de cet objectif pour les remettre dans votre solde.', { amount: fmtDZD(allocated) });
    await base44.entities.Goal.delete(goal.id);
    await onSaved();
    return '';
  };

  return (
    <FormDialog
      title={t(goal ? "Modifier l'objectif" : 'Nouvel objectif')}
      description={t('Un projet, un montant, une date si vous en avez une.')}
      onClose={onClose}
      onSubmit={save}
      onDelete={goal ? remove : undefined}
    >
      <label className="block">
        <span className={labelClass}>{t('Nom du projet')}</span>
        <input required value={form.name} onChange={set('name')} className={fieldClass} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={labelClass}>{t('Montant visé (DA)')}</span>
          <input required inputMode="decimal" value={form.target} onChange={set('target')} className={fieldClass} />
        </label>
        <label className="block">
          <span className={labelClass}>{t('Échéance (optionnel)')}</span>
          <input type="date" value={form.deadline} onChange={set('deadline')} className={fieldClass} />
        </label>
      </div>
      <fieldset>
        <legend className={labelClass}>{t('Icône')}</legend>
        <div className="flex gap-2">
          {Object.entries(GOAL_ICONS).map(([key, Icon]) => (
            <button
              key={key}
              type="button"
              aria-label={t(ICON_LABELS[key])}
              aria-pressed={form.icon === key}
              onClick={() => setForm((f) => ({ ...f, icon: key }))}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand ${
                form.icon === key ? 'border-brand bg-brand text-graphite' : 'border-paper-line text-ink-muted hover:border-brand/60'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </fieldset>
    </FormDialog>
  );
}