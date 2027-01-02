import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { findDuplicateMovement, fmtDZD, isoLocal, toAmount, validateMovement } from '@/lib/finance';
import PotentialDuplicate from '@/components/transactions/PotentialDuplicate';
import { EASE } from './motion';
import { useAppText } from '@/lib/i18n';

const TYPES = [
  { key: 'expense', label: 'Dépense' },
  { key: 'income', label: 'Revenu' },
  { key: 'savings_in', label: "Vers l'épargne" },
];

const fieldClass =
  'w-full rounded-lg border border-paper-line bg-paper px-3 py-2 font-body text-[13px] text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-ink-faint focus:border-brand/60 focus:ring-2 focus:ring-brand/20';

export default function AddTransactionButton({ movements = [], categories = [], goals = [], onSaved, variant = 'solid' }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [duplicate, setDuplicate] = useState(null);
  const [form, setForm] = useState({
    type: 'expense',
    label: '',
    amount: '',
    categoryId: '',
    goalId: '',
    date: isoLocal(new Date()),
  });

  const options = categories.filter((c) => c.kind === (form.type === 'income' ? 'income' : 'expense'));

  const set = (patch) => {
    setDuplicate(null);
    setForm((f) => ({ ...f, ...patch }));
  };

  const reset = () =>
    setForm({ type: 'expense', label: '', amount: '', categoryId: '', goalId: '', date: isoLocal(new Date()) });

  const submit = async (e, allowDuplicate = false) => {
    e?.preventDefault?.();
    if (saving) return;
    setError('');

    const draft = {
      type: form.type,
      amount: form.amount,
      date: form.date,
      categoryId: form.type === 'savings_in' ? undefined : form.categoryId || undefined,
      goalId: form.type === 'savings_in' ? form.goalId || undefined : undefined,
      source: 'account',
    };

    const check = validateMovement(movements, 0, draft, goals);
    if (!check.ok) {
      setError(t(check.reason));
      return;
    }

    const amount = toAmount(form.amount);
    const fallback = form.type === 'savings_in' ? 'Transfert vers épargne' : form.type === 'income' ? 'Revenu' : 'Dépense';
    const category = categories.find((c) => c.id === form.categoryId);
    const goal = goals.find((g) => g.id === form.goalId);
    const label = form.label.trim() || goal?.name || category?.name || fallback;
    const possibleDuplicate = findDuplicateMovement(movements, { ...draft, amount, label });
    if (possibleDuplicate && !allowDuplicate) {
      setDuplicate(possibleDuplicate);
      return;
    }
    setDuplicate(null);

    setSaving(true);
    try {
      await base44.functions.invoke('createMovement', {
        label,
        amount,
        type: form.type,
        source: 'account',
        date: form.date,
        ...(form.type === 'savings_in' ? { goalId: form.goalId } : { categoryId: form.categoryId }),
      });
      await onSaved?.();
      toast({ title: t('Transaction enregistrée'), description: t('{amount} · {date}', { amount: fmtDZD(amount), date: form.date }) });
      reset();
      setOpen(false);
    } catch {
      setError(t("L'enregistrement a échoué. Réessayez dans un instant."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={reduce ? undefined : { y: 0, scale: 0.985 }}
        transition={{ duration: 0.2, ease: EASE }}
        className={
          variant === 'solid'
            ? 'group inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2.5 font-heading text-[12px] font-semibold text-graphite outline-none transition-[background-color,box-shadow] duration-300 hover:bg-brand-soft hover:shadow-[0_12px_28px_-16px_rgba(255,120,31,0.9)] focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2'
            : 'group inline-flex items-center gap-2 rounded-lg border border-brand/30 bg-brand/5 px-3.5 py-2.5 font-heading text-[12px] font-medium text-brand-ink outline-none transition-colors duration-300 hover:border-brand/55 hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand'
        }
      >
        <Plus className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" aria-hidden="true" />
        {t('Ajouter une transaction')}
      </motion.button>

      <Dialog open={open} onOpenChange={(v) => !saving && setOpen(v)}>
        <DialogContent className="border-paper-line bg-paper-soft sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-[17px] tracking-tight text-ink">{t('Nouvelle transaction')}</DialogTitle>
            <DialogDescription className="font-body text-[12px] text-ink-muted">
              {t('Vérifiée par les règles de votre solde avant enregistrement.')}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="mt-2 space-y-4">
            <div className="flex gap-1 rounded-lg border border-paper-line bg-paper p-1">
              {TYPES.map((type) => (
                <button
                  key={type.key}
                  type="button"
                  onClick={() => set({ type: type.key, categoryId: '', goalId: '' })}
                  className={`relative min-h-10 flex-1 rounded-md px-2 py-1.5 font-heading text-[10px] uppercase tracking-[0.12em] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand ${
                    form.type === type.key ? 'text-graphite' : 'text-ink-faint hover:text-ink'
                  }`}
                >
                  {form.type === type.key && (
                    <motion.span
                      layoutId="sb-tx-type"
                      className="absolute inset-0 rounded-md bg-brand"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{t(type.label)}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block font-body text-[11px] text-ink-muted">{t('Montant (DA)')}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  autoFocus
                  value={form.amount}
                  onChange={(e) => set({ amount: e.target.value })}
                  placeholder="0"
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-body text-[11px] text-ink-muted">{t('Date')}</span>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => set({ date: e.target.value })}
                  className={fieldClass}
                />
              </label>
            </div>

            {form.type === 'savings_in' ? (
              <label className="block">
                <span className="mb-1.5 block font-body text-[11px] text-ink-muted">{t('Objectif')}</span>
                <select value={form.goalId} onChange={(e) => set({ goalId: e.target.value })} className={fieldClass}>
                  <option value="">{t('Choisir un objectif')}</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="block">
                <span className="mb-1.5 block font-body text-[11px] text-ink-muted">{t('Catégorie')}</span>
                <select value={form.categoryId} onChange={(e) => set({ categoryId: e.target.value })} className={fieldClass}>
                  <option value="">{t('Choisir une catégorie')}</option>
                  {options.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block font-body text-[11px] text-ink-muted">{t('Libellé (optionnel)')}</span>
              <input
                type="text"
                value={form.label}
                onChange={(e) => set({ label: e.target.value })}
                placeholder={t('Courses, salaire, loyer…')}
                className={fieldClass}
              />
            </label>

            <PotentialDuplicate movement={duplicate} onContinue={() => submit(null, true)} onCancel={() => setDuplicate(null)} />
            {error && <p className="font-body text-[11px] leading-relaxed text-negative">{error}</p>}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={saving}
                className="rounded-lg px-3 py-2 font-body text-[12px] text-ink-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
              >
                {t('Annuler')}
              </button>
              <motion.button
                type="submit"
                disabled={saving}
                whileTap={reduce || saving ? undefined : { scale: 0.985 }}
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 font-heading text-[12px] font-semibold text-graphite outline-none transition-colors duration-300 hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {saving ? t('Enregistrement…') : t('Enregistrer')}
              </motion.button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
