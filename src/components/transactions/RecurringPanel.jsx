import React, { useMemo, useState } from 'react';
import { Bell, CalendarClock, Check, Plus, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { brandButton, fieldClass, lineButton } from '@/components/dash/formStyles';
import { findDuplicateMovement, fmtDZD, fmtDate, parseISO } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';
import PotentialDuplicate from './PotentialDuplicate';

function nextDate(value, frequency, dueDay) {
  const date = parseISO(value);
  if (frequency === 'weekly') date.setDate(date.getDate() + 7);
  else {
    const target = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    const year = target.getFullYear();
    const month = target.getMonth() + 1;
    const day = Math.min(Number(dueDay) || date.getDate(), new Date(year, month, 0).getDate());
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function RecurringPanel({ items = [], categories = [], movements = [], today, onSaved }) {
  const t = useAppText();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [duplicate, setDuplicate] = useState(null);
  const [draft, setDraft] = useState({ label: '', amount: '', type: 'expense', categoryId: '', frequency: 'monthly', nextDate: today, remindDays: '3' });
  const dueSoon = useMemo(() => items.filter((item) => {
    if (item.active === false || !item.nextDate) return false;
    const days = Math.round((parseISO(item.nextDate) - parseISO(today)) / 86400000);
    return days >= 0 && days <= (Number(item.remindDays) || 3);
  }), [items, today]);
  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  const create = async (event) => {
    event.preventDefault();
    if (!draft.label.trim() || Number(draft.amount) <= 0) return;
    setBusy(true);
    setError('');
    try {
      await base44.entities.Recurring.create({ ...draft, label: draft.label.trim(), amount: Number(draft.amount), remindDays: Number(draft.remindDays) || 3, dayOfMonth: draft.frequency === 'monthly' ? Number(draft.nextDate.slice(8, 10)) : undefined, active: true });
      setDraft({ label: '', amount: '', type: 'expense', categoryId: '', frequency: 'monthly', nextDate: today, remindDays: '3' });
      setOpen(false);
      await onSaved();
    } catch {
      setError(t('Impossible d’enregistrer cette récurrence. Vérifiez que les données Base44 sont déployées, puis réessayez.'));
    } finally { setBusy(false); }
  };

  const markPaid = async (item, allowDuplicate = false) => {
    const draft = { label: item.label, amount: item.amount, type: item.type, categoryId: item.categoryId || undefined, date: item.nextDate };
    const possibleDuplicate = findDuplicateMovement(movements, draft);
    if (possibleDuplicate && !allowDuplicate) {
      setDuplicate({ item, movement: possibleDuplicate });
      return;
    }
    setDuplicate(null);
    setBusy(true);
    setError('');
    try {
      await base44.functions.invoke('createMovement', draft);
      await base44.entities.Recurring.update(item.id, { nextDate: nextDate(item.nextDate, item.frequency, item.dayOfMonth) });
      await onSaved();
    } catch {
      setError(t('Cette échéance n’a pas pu être enregistrée. Réessayez avant de la marquer comme payée.'));
    } finally { setBusy(false); }
  };

  const remove = async (item) => {
    setBusy(true);
    try { await base44.entities.Recurring.delete(item.id); await onSaved(); }
    catch { setError(t('Impossible de supprimer cette récurrence.')); }
    finally { setBusy(false); }
  };

  return (
    <section className="rounded-2xl border border-paper-line bg-paper-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-brand-deep" aria-hidden="true" /><div><h2 className="font-heading text-[14px] font-semibold text-ink">{t('Opérations récurrentes')}</h2><p className="font-body text-[11px] text-ink-muted">{t('Rappels dans l’application avant les prochaines échéances.')}</p></div></div>
        <button type="button" className={lineButton} onClick={() => setOpen((value) => !value)}><Plus className="h-3.5 w-3.5" aria-hidden="true" />{t('Ajouter une échéance')}</button>
      </div>
      {dueSoon.length > 0 && <div className="mt-3 flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-soft px-3 py-2 text-warning-foreground"><Bell className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /><p className="font-body text-[12px]">{t('{count} échéance(s) à venir', { count: dueSoon.length })}</p></div>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-negative/5 px-3 py-2 font-body text-[12px] text-negative">{error}</p>}
      <PotentialDuplicate movement={duplicate?.movement} onContinue={() => markPaid(duplicate.item, true)} onCancel={() => setDuplicate(null)} />
      {open && <form onSubmit={create} className="mt-4 grid gap-2 rounded-xl border border-paper-line bg-paper p-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="sm:col-span-2"><span className="mb-1 block text-[11px] text-ink-muted">{t('Libellé')}</span><input required maxLength={80} value={draft.label} onChange={(e) => set('label', e.target.value)} placeholder={t('Loyer, salaire, abonnement…')} className={fieldClass} /></label>
        <label><span className="mb-1 block text-[11px] text-ink-muted">{t('Montant (DA)')}</span><input required type="number" min="1" step="1" value={draft.amount} onChange={(e) => set('amount', e.target.value)} className={fieldClass} /></label>
        <label><span className="mb-1 block text-[11px] text-ink-muted">{t('Type')}</span><select value={draft.type} onChange={(e) => set('type', e.target.value)} className={fieldClass}><option value="expense">{t('Dépense')}</option><option value="income">{t('Revenu')}</option></select></label>
        <label><span className="mb-1 block text-[11px] text-ink-muted">{t('Catégorie')}</span><select required value={draft.categoryId} onChange={(e) => set('categoryId', e.target.value)} className={fieldClass}><option value="">{t('Choisir une catégorie')}</option>{categories.filter((c) => c.kind === (draft.type === 'income' ? 'income' : 'expense')).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label><span className="mb-1 block text-[11px] text-ink-muted">{t('Fréquence')}</span><select value={draft.frequency} onChange={(e) => set('frequency', e.target.value)} className={fieldClass}><option value="monthly">{t('Chaque mois')}</option><option value="weekly">{t('Chaque semaine')}</option></select></label>
        <label><span className="mb-1 block text-[11px] text-ink-muted">{t('Prochaine échéance')}</span><input required type="date" value={draft.nextDate} onChange={(e) => set('nextDate', e.target.value)} className={fieldClass} /></label>
        <label><span className="mb-1 block text-[11px] text-ink-muted">{t('Rappel avant échéance (jours)')}</span><input type="number" min="0" max="30" value={draft.remindDays} onChange={(e) => set('remindDays', e.target.value)} className={fieldClass} /></label>
        <div className="flex items-end sm:col-span-2 lg:col-span-4"><button disabled={busy} className={brandButton}>{busy ? t('Enregistrement…') : t('Enregistrer l’échéance')}</button></div>
      </form>}
      <div className="mt-3 divide-y divide-paper-line">
        {items.length === 0 ? <p className="py-3 font-body text-[12px] text-ink-muted">{t('Ajoutez le loyer, les factures ou les revenus qui reviennent régulièrement.')}</p> : items.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1"><p className="truncate font-body text-[13px] font-medium text-ink">{item.label} <span className="font-normal text-ink-muted">· {fmtDZD(item.amount)}</span></p><p className="font-body text-[11px] text-ink-muted">{fmtDate(item.nextDate)} · {t(item.frequency === 'weekly' ? 'Chaque semaine' : 'Chaque mois')}</p></div>
          <button type="button" disabled={busy} onClick={() => markPaid(item)} className={lineButton}><Check className="h-3.5 w-3.5" aria-hidden="true" />{t('Enregistrer')}</button>
          <button type="button" disabled={busy} onClick={() => remove(item)} className="rounded-md p-2 text-ink-muted hover:bg-negative/5 hover:text-negative" aria-label={t('Supprimer')}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></button>
        </div>)}
      </div>
    </section>
  );
}
