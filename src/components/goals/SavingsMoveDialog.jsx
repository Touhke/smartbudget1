import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { base44 } from '@/api/base44Client';
import FormDialog from '@/components/dash/FormDialog';
import { fieldClass, labelClass } from '@/components/dash/formStyles';
import { fmtDZD, toAmount, validateMovement } from '@/lib/finance';

/* Verser vers un objectif ou en retirer, avec les règles habituelles du solde. */
export default function SavingsMoveDialog({ goal, plan, mode, available, movements, goals, today, onSaved, onClose }) {
  const adding = mode === 'savings_in';
  const [amount, setAmount] = useState('');

  const save = async () => {
    const value = toAmount(amount);
    const draft = { label: goal.name, amount: value, type: mode, source: 'account', goalId: goal.id, date: today };
    const check = validateMovement(movements, 0, draft, goals);
    if (!check.ok) return check.reason;
    await base44.entities.Movement.create(draft);
    await onSaved();
    if (adding && plan.remaining > 0 && value >= plan.remaining) {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors: ['#FF781F', '#171717', '#F5F3EF'], disableForReducedMotion: true });
    }
    return '';
  };

  return (
    <FormDialog
      title={adding ? `Verser vers « ${goal.name} »` : `Retirer de « ${goal.name} »`}
      description={adding ? `Solde disponible : ${fmtDZD(available)}` : `Épargné sur cet objectif : ${fmtDZD(plan.allocated)}`}
      submitLabel={adding ? 'Verser' : 'Retirer'}
      onClose={onClose}
      onSubmit={save}
    >
      <label className="block">
        <span className={labelClass}>Montant (DA)</span>
        <input autoFocus required inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className={fieldClass} />
      </label>
      {adding && plan.monthly > 0 && (
        <button type="button" onClick={() => setAmount(String(plan.monthly))} className="font-body text-[12px] text-brand-ink underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand">
          Verser la mensualité conseillée : {fmtDZD(plan.monthly)}
        </button>
      )}
    </FormDialog>
  );
}