import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pencil } from 'lucide-react';
import GoalStairs from './GoalStairs';
import { brandButton, iconButton, lineButton } from '@/components/dash/formStyles';
import { fmtDate, fmtDZD } from '@/lib/finance';
import { goalProgressColor } from '@/components/dash/icons';
import { EASE } from '@/components/dash/motion';
import { useAppText } from '@/lib/i18n';

/**
 * @typedef {{ name: string, target: number, deadline?: string | null }} GoalCardGoal
 * @typedef {{ allocated: number, remaining: number, pct: number, late: boolean, months: number, monthly: number, estimatedDate?: string | null }} GoalCardPlan
 * @param {{ goal: GoalCardGoal, plan: GoalCardPlan, onEdit: () => void, onAdd: () => void, onWithdraw: () => void }} props
 */
export default function GoalCard({ goal, plan, onEdit, onAdd, onWithdraw }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const accent = goalProgressColor(plan.pct);
  let advice = t('Vous pouvez alimenter cet objectif à votre rythme.');
  if (plan.remaining === 0) advice = t('Objectif atteint. Votre projet est financé.');
  else if (plan.late) advice = t('Échéance passée. Il reste {amount} à financer.', { amount: fmtDZD(plan.remaining) });

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ duration: 0.25, ease: EASE }}
      className={`sb-hover-card relative flex h-full flex-col overflow-hidden rounded-xl border border-t-2 p-4 shadow-[0_8px_24px_-22px_rgba(23,23,23,0.3)] ${plan.remaining === 0 ? 'border-positive/30 bg-positive/5' : 'border-paper-line bg-paper-soft'}`}
      style={{ borderTopColor: accent }}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-[16px] font-semibold text-ink">{goal.name}</h3>
          <p className="font-body text-[12px] text-ink-muted">{goal.deadline ? t('Pour le {date}', { date: fmtDate(goal.deadline) }) : t('Sans échéance')}</p>
        </div>
        <span className="font-heading text-[1.4rem] font-semibold leading-none tabular-nums" style={{ color: accent }}>{Math.round(plan.pct)} %</span>
        <button type="button" onClick={onEdit} className={`-mt-1 ${iconButton}`} aria-label={t('Modifier {goal}', { goal: goal.name })}>
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4">
        <GoalStairs pct={plan.pct} accent={accent} />
      </div>

      <p className="mt-3 font-body text-[13px] tabular-nums text-ink">
        {fmtDZD(plan.allocated)} <span className="text-ink-muted">{t('sur')} {fmtDZD(goal.target)}</span>
      </p>
      <p className={`mt-1 font-body text-[12px] leading-relaxed ${plan.late ? 'text-negative' : 'text-ink-muted'}`}>{advice}</p>
      <div className="mt-3 flex flex-wrap gap-1.5" aria-label={t('Jalons de progression')}>
        {[25, 50, 75, 100].map((milestone) => <span key={milestone} className={`rounded-full border px-2 py-0.5 font-body text-[10px] tabular-nums ${plan.pct >= milestone ? 'border-positive/25 bg-positive/5 text-positive' : 'border-paper-line text-ink-faint'}`}>{milestone}%</span>)}
      </div>
      {plan.estimatedDate && plan.remaining > 0 && !plan.late && <p className="mt-2 font-body text-[11px] text-ink-muted">{t('Au rythme actuel, objectif estimé pour le {date}.', { date: fmtDate(plan.estimatedDate) })}</p>}

      <div className="mt-auto flex gap-2 pt-4">
        <button type="button" onClick={onAdd} className={`flex-1 ${brandButton}`}>{t('Verser')}</button>
        <button type="button" onClick={onWithdraw} disabled={plan.allocated <= 0} className={lineButton}>{t('Retirer')}</button>
      </div>
    </motion.article>
  );
}
