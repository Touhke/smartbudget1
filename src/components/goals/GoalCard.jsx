import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pencil } from 'lucide-react';
import GoalStairs from './GoalStairs';
import { brandButton, iconButton, lineButton } from '@/components/dash/formStyles';
import { fmtDate, fmtDZD } from '@/lib/finance';
import { goalProgressColor } from '@/components/dash/icons';
import { EASE } from '@/components/dash/motion';

/**
 * @typedef {{ name: string, target: number, deadline?: string | null }} GoalCardGoal
 * @typedef {{ allocated: number, remaining: number, pct: number, late: boolean, months: number, monthly: number }} GoalCardPlan
 * @param {{ goal: GoalCardGoal, plan: GoalCardPlan, onEdit: () => void, onAdd: () => void, onWithdraw: () => void }} props
 */
export default function GoalCard({ goal, plan, onEdit, onAdd, onWithdraw }) {
  const reduce = useReducedMotion();
  const accent = goalProgressColor(plan.pct);
  let advice = 'Ajoutez une échéance pour connaître votre effort mensuel.';
  if (plan.remaining === 0) advice = 'Objectif atteint. Votre projet est financé.';
  else if (plan.late) advice = `Échéance passée, il manque ${fmtDZD(plan.remaining)}.`;
  else if (plan.months > 0) advice = `${fmtDZD(plan.monthly)} par mois pendant ${plan.months} mois pour y arriver.`;

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="sb-hover-card relative flex h-full flex-col overflow-hidden rounded-xl border border-t-2 border-paper-line bg-paper-soft p-5 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)]"
      style={{ borderTopColor: accent }}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-[16px] font-semibold text-ink">{goal.name}</h3>
          <p className="font-body text-[12px] text-ink-muted">{goal.deadline ? `Pour le ${fmtDate(goal.deadline)}` : 'Sans échéance'}</p>
        </div>
        <span className="font-heading text-[1.4rem] font-semibold leading-none tabular-nums" style={{ color: accent }}>{Math.round(plan.pct)} %</span>
        <button type="button" onClick={onEdit} className={`-mt-1 ${iconButton}`} aria-label={`Modifier ${goal.name}`}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4">
        <GoalStairs pct={plan.pct} accent={accent} />
      </div>

      <p className="mt-3 font-body text-[13px] tabular-nums text-ink">
        {fmtDZD(plan.allocated)} <span className="text-ink-muted">sur {fmtDZD(goal.target)}</span>
      </p>
      <p className={`mt-1 font-body text-[12px] leading-relaxed ${plan.late ? 'text-negative' : 'text-ink-muted'}`}>{advice}</p>

      <div className="mt-auto flex gap-2 pt-4">
        <button type="button" onClick={onAdd} className={`flex-1 ${brandButton}`}>Verser</button>
        <button type="button" onClick={onWithdraw} disabled={plan.allocated <= 0} className={lineButton}>Retirer</button>
      </div>
    </motion.article>
  );
}