import React, { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import PageHeader from '@/components/dash/PageHeader';
import Reveal from '@/components/dash/Reveal';
import TipCard from '@/components/dash/TipCard';
import MoneyWeather from '@/components/tips/MoneyWeather';
import InsightList from '@/components/tips/InsightList';
import WhatIf from '@/components/tips/WhatIf';
import NoSpendChallenge from '@/components/tips/NoSpendChallenge';
import { averageExpenses, buildInsights, goalPlan } from '@/lib/planning';
import { useAppText } from '@/lib/i18n';

export default function Tips() {
  const { finance } = useOutletContext();
  const t = useAppText();
  const { month, monthRange, movements, categories, goals, today, loading } = finance;

  const insights = useMemo(() => buildInsights(finance), [finance]);
  const averages = useMemo(() => averageExpenses(movements, categories, today.slice(0, 7)), [movements, categories, today]);
  const nearest = useMemo(
    () =>
      goals
        .map((goal) => ({ goal, remaining: goalPlan(goal, movements, today).remaining }))
        .filter((g) => g.remaining > 0)
        .sort((a, b) => a.remaining - b.remaining)[0],
    [goals, movements, today]
  );

  return (
    <div className="space-y-5">
      <PageHeader title={t('Conseils & astuces')} subtitle={t('Des conseils calculés sur vos propres opérations.')} />
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-paper-line/40" />
      ) : (
        <>
          <Reveal y={14}>
            <MoneyWeather month={month} monthStart={monthRange.start} />
          </Reveal>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <div className="space-y-5">
              <InsightList insights={insights} />
              <TipCard />
            </div>
            <div className="space-y-5">
              <WhatIf averages={averages} goal={nearest?.goal} remaining={nearest?.remaining} />
              <NoSpendChallenge movements={movements} range={monthRange} today={today} hasActivity={month.count > 0} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}