import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { base44 } from '@/api/base44Client';
import FormDialog from '@/components/dash/FormDialog';
import { fieldClass, labelClass } from '@/components/dash/formStyles';
import { fmtDZD, toAmount, validateMovement } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

/* Verser vers un objectif ou en retirer, avec les règles habituelles du solde. */
export default function SavingsMoveDialog({ goal, plan, mode, available, movements, goals, today, onSaved, onClose }) {
  const t = useAppText();
  const adding = mode === 'savings_in';
  const [amount, setAmount] = useState('');

  const save = async () => {
    const value = toAmount(amount);
    const draft = { label: goal.name, amount: value, type: mode, source: 'account', goalId: goal.id, date: today };
    const check = validateMovement(movements, 0, draft, goals);
    if (!check.ok) return check.reason;
    await base44.functions.invoke('createMovement', draft);
    await onSaved();
    if (adding && plan.remaining > 0 && value >= plan.remaining) {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors: ['#FF781F', '#171717', '#F5F3EF'], disableForReducedMotion: true });
    }
    return '';
  };

  return (
    <FormDialog
      title={adding ? t('Verser vers « {goal} »', { goal: goal.name }) : t('Retirer de « {goal} »', { goal: goal.name })}
      description={adding ? t('Solde disponible : {amount}', { amount: fmtDZD(available) }) : t('Épargné sur cet objectif : {amount}', { amount: fmtDZD(plan.allocated) })}
      submitLabel={adding ? t('Verser') : t('Retirer')}
      onClose={onClose}
      onSubmit={save}
    >
      <label className="block">
        <span className={labelClass}>{t('Montant (DA)')}</span>
        <input autoFocus required inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className={fieldClass} />
      </label>
      {adding && plan.monthly > 0 && (
        <button type="button" onClick={() => setAmount(String(plan.monthly))} className="font-body text-[12px] text-brand-ink underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand">
          {t('Verser la mensualité conseillée : {amount}', { amount: fmtDZD(plan.monthly) })}
        </button>
      )}
    </FormDialog>
  );
}
