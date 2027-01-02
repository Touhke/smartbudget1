import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus } from 'lucide-react';
import PageHeader from '@/components/dash/PageHeader';
import Reveal from '@/components/dash/Reveal';
import CountUp from '@/components/dash/CountUp';
import { brandButton } from '@/components/dash/formStyles';
import GoalCard from '@/components/goals/GoalCard';
import GoalDialog from '@/components/goals/GoalDialog';
import SavingsMoveDialog from '@/components/goals/SavingsMoveDialog';
import { fmtDZD } from '@/lib/finance';
import { goalPlan } from '@/lib/planning';
import { useAppText } from '@/lib/i18n';

export default function Goals() {
  const { finance } = useOutletContext();
  const t = useAppText();
  const { goals, movements, reload, loading, today, totals } = finance;
  const [editing, setEditing] = useState(null); // null, 'new' ou un objectif
  const [moving, setMoving] = useState(null); // { goal, plan, mode }

  const items = useMemo(() => goals.map((goal) => ({ goal, plan: goalPlan(goal, movements, today) })), [goals, movements, today]);
  const saved = items.reduce((s, i) => s + i.plan.allocated, 0);

  return (
    <div className="space-y-5">
      <PageHeader title={t('Épargne & objectifs')} subtitle={t('Chaque versement vous fait monter une marche vers vos projets.')}>
        <button type="button" className={brandButton} onClick={() => setEditing('new')}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {t('Nouvel objectif')}
        </button>
      </PageHeader>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-paper-line/40" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-2xl border border-paper-line bg-paper-soft px-6 py-12 text-center">
          <h2 className="font-heading text-[18px] font-semibold text-ink">{t('Quel est votre prochain projet ?')}</h2>
          <p className="mt-2 font-body text-[13px] text-ink-muted">{t('Créez un objectif pour commencer à lui réserver de l’argent.')}</p>
          <button type="button" className={`mt-5 ${brandButton}`} onClick={() => setEditing('new')}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {t('Créer un objectif')}
          </button>
        </div>
      ) : (
        <>
          <p className="font-body text-[13px] text-ink-muted">
            <strong className="mr-1.5 font-heading text-[1.6rem] font-semibold tabular-nums text-ink">
              <CountUp value={saved} format={(v) => fmtDZD(v)} />
            </strong>
            {t('réservés, et {amount} encore disponibles sur votre solde.', { amount: fmtDZD(totals.available) })}
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map(({ goal, plan }, index) => (
              <Reveal key={goal.id} delay={index * 0.06} className="h-full">
                <GoalCard
                  goal={goal}
                  plan={plan}
                  onEdit={() => setEditing(goal)}
                  onAdd={() => setMoving({ goal, plan, mode: 'savings_in' })}
                  onWithdraw={() => setMoving({ goal, plan, mode: 'savings_out' })}
                />
              </Reveal>
            ))}
          </div>
        </>
      )}

      {editing && (
        <GoalDialog goal={editing === 'new' ? null : editing} movements={movements} onSaved={reload} onClose={() => setEditing(null)} />
      )}
      {moving && (
        <SavingsMoveDialog {...moving} available={totals.available} movements={movements} goals={goals} today={today} onSaved={reload} onClose={() => setMoving(null)} />
      )}
    </div>
  );
}
