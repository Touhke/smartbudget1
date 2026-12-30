import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import FormDialog from '@/components/dash/FormDialog';
import { CATEGORY_ICONS } from '@/components/dash/icons';
import { fieldClass, labelClass } from '@/components/dash/formStyles';

const COLORS = ['#E96820', '#2F7D5B', '#4F7C8A', '#B4553C', '#6B7A8F', '#8A7A62', '#5B8C5A', '#171717'];
const ICON_LABELS = {
  logement: 'Logement', alimentation: 'Alimentation', transport: 'Transport', shopping: 'Shopping',
  abonnements: 'Abonnements', loisirs: 'Loisirs', sante: 'Santé', salaire: 'Revenus', autre: 'Autre',
};

export default function CategoryDialog({ category, categories, movements, budgets, onSaved, onClose }) {
  const [form, setForm] = useState({
    name: category?.name || '',
    kind: category?.kind || 'expense',
    icon: category?.icon || 'autre',
    color: category?.color || COLORS[0],
  });
  const used = Boolean(category) && (movements.some((movement) => movement.categoryId === category.id)
    || budgets.some((budget) => budget.categoryId === category.id));
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const save = async () => {
    const name = form.name.trim();
    if (!name) return 'Donnez un nom à cette catégorie.';
    if (name.length > 40) return 'Le nom doit contenir 40 caractères maximum.';
    if (categories.some((item) => item.id !== category?.id && item.kind === form.kind && item.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
      return 'Une catégorie de ce type porte déjà ce nom.';
    }
    if (used && form.kind !== category?.kind) return 'Le type ne peut pas changer car cette catégorie est déjà utilisée.';

    const data = { name, kind: form.kind, icon: form.icon, color: form.color };
    if (category) await base44.entities.Category.update(category.id, data);
    else await base44.entities.Category.create(data);
    await onSaved();
    return '';
  };

  const remove = async () => {
    if (used) return 'Cette catégorie est liée à des transactions ou des budgets et ne peut pas être supprimée.';
    if (categories.length <= 1) return 'Conservez au moins une catégorie. Vous pouvez la modifier ou en créer une autre.';
    await base44.entities.Category.delete(category.id);
    await onSaved();
    return '';
  };

  return (
    <FormDialog
      title={category ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
      description="Choisissez un nom, un type et une couleur pour vos opérations."
      onClose={onClose}
      onSubmit={save}
      onDelete={category ? remove : undefined}
    >
      <label className="block">
        <span className={labelClass}>Nom</span>
        <input required maxLength={40} value={form.name} onChange={set('name')} className={fieldClass} />
      </label>
      <label className="block">
        <span className={labelClass}>Type</span>
        <select value={form.kind} onChange={set('kind')} disabled={used} className={fieldClass}>
          <option value="expense">Dépense</option>
          <option value="income">Revenu</option>
        </select>
      </label>
      <fieldset>
        <legend className={labelClass}>Icône</legend>
        <div className="grid grid-cols-5 gap-2">
          {Object.entries(CATEGORY_ICONS).map(([key, Icon]) => (
            <button
              key={key}
              type="button"
              title={ICON_LABELS[key]}
              aria-label={ICON_LABELS[key]}
              aria-pressed={form.icon === key}
              onClick={() => setForm((current) => ({ ...current, icon: key }))}
              className={`flex h-10 items-center justify-center rounded-lg border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand ${form.icon === key ? 'border-brand bg-brand/10 text-brand-deep' : 'border-paper-line text-ink-muted hover:border-brand/50'}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className={labelClass}>Couleur</legend>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Choisir la couleur ${color}`}
              aria-pressed={form.color === color}
              onClick={() => setForm((current) => ({ ...current, color }))}
              className={`h-7 w-7 rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-brand ${form.color === color ? 'ring-2 ring-brand' : ''}`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </fieldset>
    </FormDialog>
  );
}