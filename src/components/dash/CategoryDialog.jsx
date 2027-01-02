import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import FormDialog from '@/components/dash/FormDialog';
import { fieldClass, labelClass } from '@/components/dash/formStyles';
import { useAppText } from '@/lib/i18n';

const COLORS = ['#E96820', '#2F7D5B', '#4F7C8A', '#B4553C', '#6B7A8F', '#8A7A62', '#5B8C5A', '#171717'];
export default function CategoryDialog({ category, categories, movements, budgets, onSaved, onClose }) {
  const t = useAppText();
  const [form, setForm] = useState({
    name: category?.name || '',
    kind: category?.kind || 'expense',
    color: category?.color || COLORS[0],
  });
  const used = Boolean(category) && (movements.some((movement) => movement.categoryId === category.id)
    || budgets.some((budget) => budget.categoryId === category.id));
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const save = async () => {
    const name = form.name.trim();
    if (!name) return t('Donnez un nom à cette catégorie.');
    if (name.length > 40) return t('Le nom doit contenir 40 caractères maximum.');
    if (categories.some((item) => item.id !== category?.id && item.kind === form.kind && item.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
      return t('Une catégorie de ce type porte déjà ce nom.');
    }
    if (used && form.kind !== category?.kind) return t('Le type ne peut pas changer car cette catégorie est déjà utilisée.');

    const data = { name, kind: form.kind, icon: category?.icon || 'autre', color: form.color };
    if (category) await base44.entities.Category.update(category.id, data);
    else await base44.entities.Category.create(data);
    await onSaved();
    return '';
  };

  const remove = async () => {
    if (used) return t('Cette catégorie est liée à des transactions ou des budgets et ne peut pas être supprimée.');
    if (categories.length <= 1) return t('Conservez au moins une catégorie. Vous pouvez la modifier ou en créer une autre.');
    await base44.entities.Category.delete(category.id);
    await onSaved();
    return '';
  };

  return (
    <FormDialog
      title={t(category ? 'Modifier la catégorie' : 'Nouvelle catégorie')}
      description={t('Choisissez un nom, un type et une couleur pour vos opérations.')}
      onClose={onClose}
      onSubmit={save}
      onDelete={category ? remove : undefined}
    >
      <label className="block">
        <span className={labelClass}>{t('Nom')}</span>
        <input required maxLength={40} value={form.name} onChange={set('name')} className={fieldClass} />
      </label>
      <label className="block">
        <span className={labelClass}>{t('Type')}</span>
        <select value={form.kind} onChange={set('kind')} disabled={used} className={fieldClass}>
          <option value="expense">{t('Dépense')}</option>
          <option value="income">{t('Revenu')}</option>
        </select>
      </label>
      <fieldset>
        <legend className={labelClass}>{t('Couleur')}</legend>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={t('Choisir la couleur {color}', { color })}
              aria-pressed={form.color === color}
              onClick={() => setForm((current) => ({ ...current, color }))}
              className={`h-10 w-10 rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-brand ${form.color === color ? 'ring-2 ring-brand' : ''}`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </fieldset>
    </FormDialog>
  );
}