import React, { useState } from 'react';
import { fmtDZD, fmtMonthLabel, isoLocal, parseISO } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

/* Avance le temps : quel mois l'objectif sera atteint selon l'effort mensuel. */
export default function FutureSimulator({ items, today }) {
  const t = useAppText();
  const open = items.filter((i) => i.plan.remaining > 0);
  const [goalId, setGoalId] = useState('');
  const [amounts, setAmounts] = useState({});
  if (open.length === 0) return null;

  const { goal, plan } = open.find((i) => i.goal.id === goalId) || open.find((i) => i.plan.months > 0) || open[0];
  const step = plan.remaining > 100000 ? 1000 : 500;
  const max = Math.max(step, Math.ceil(plan.remaining / 2 / step) * step);
  const suggested = Math.ceil((plan.monthly || plan.remaining / 12) / step) * step;
  const monthly = Math.min(max, amounts[goal.id] ?? suggested);

  const months = Math.ceil(plan.remaining / monthly);
  const now = parseISO(today);
  const arrival = isoLocal(new Date(now.getFullYear(), now.getMonth() + months, 1));
  const onTime = goal.deadline ? arrival.slice(0, 7) <= goal.deadline.slice(0, 7) : null;

  return (
    <section className="grid gap-6 rounded-2xl bg-graphite p-5 text-ondark sm:p-6 md:grid-cols-2 md:items-center">
      <div>
        <h2 className="font-heading text-[16px] font-semibold">{t('Et si vous versiez chaque mois…')}</h2>
        <label className="mt-4 block font-body text-[12px] text-ondark-muted">
          {t('Projet')}
          <select
            value={goal.id}
            onChange={(e) => setGoalId(e.target.value)}
            className="mt-1.5 block w-full rounded-lg border border-graphite-line bg-graphite-soft px-3 py-2 text-[13px] text-ondark outline-none focus:border-brand"
          >
            {open.map((i) => (
              <option key={i.goal.id} value={i.goal.id}>{i.goal.name}</option>
            ))}
          </select>
        </label>
        <label className="mt-4 block">
          <span className="flex justify-between font-body text-[12px] text-ondark-muted">
            {t('Versement mensuel')}
            <strong className="font-heading text-[14px] tabular-nums text-ondark">{fmtDZD(monthly)}</strong>
          </span>
          <input
            type="range"
            min={step}
            max={max}
            step={step}
            value={monthly}
            onChange={(e) => setAmounts((a) => ({ ...a, [goal.id]: Number(e.target.value) }))}
            className="mt-3 w-full accent-brand"
          />
        </label>
      </div>
      <div aria-live="polite" className="md:border-l md:border-graphite-line md:pl-6">
        <p className="font-body text-[12px] text-ondark-muted">{t('« {goal} » financé en', { goal: goal.name })}</p>
        <p className="mt-1 font-heading text-[1.9rem] font-semibold leading-tight text-brand first-letter:uppercase">{fmtMonthLabel(arrival)}</p>
        <p className="mt-2 font-body text-[13px] leading-relaxed text-ondark">
          {t('{months} versement(s) mensuel(s).', { months })}{' '}
          {onTime === true && t('Votre échéance est tenue.')}
          {onTime === false && t('Trop tard pour votre échéance : augmentez le versement ou décalez la date.')}
        </p>
      </div>
    </section>
  );
}
