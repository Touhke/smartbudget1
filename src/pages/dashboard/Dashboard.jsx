import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import AddTransactionButton from '@/components/dash/AddTransactionButton';
import StatCards from '@/components/dash/StatCards';
import FinanceChart from '@/components/dash/FinanceChart';
import ExpenseDonut from '@/components/dash/ExpenseDonut';
import RecentTransactions from '@/components/dash/RecentTransactions';
import SavingsGoals from '@/components/dash/SavingsGoals';
import TipCard from '@/components/dash/TipCard';
import Reveal from '@/components/dash/Reveal';
import SmartReportCard from '@/components/report/SmartReportCard';
import { EASE } from '@/components/dash/motion';
import { fmtDZD, fmtMonthLabel, inRange } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

function Skeleton() {
  return (
    <div className="space-y-3">
      <div className="h-8 w-56 animate-pulse rounded-md bg-paper-line/60" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[132px] animate-pulse rounded-2xl bg-paper-line/50" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="h-[340px] animate-pulse rounded-2xl bg-paper-line/40" />
        <div className="h-[340px] animate-pulse rounded-2xl bg-paper-line/40" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { finance, intro } = useOutletContext();
  const { user } = useAuth();
  const t = useAppText();
  const reduce = useReducedMotion();
  const { totals, month, movements, categories, goals, monthRange, reload, loading } = finance;

  if (loading) return <Skeleton />;

  // Les dernières transactions affichées sont celles du mois sélectionné.
  const monthMovements = movements.filter((m) => inRange(m.date, monthRange));

  const firstName = user?.preferred_name || (user?.full_name || '').split(' ')[0] || t('à vous');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <motion.p
            className="font-heading text-[10px] uppercase tracking-[0.28em] text-ink-faint"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: reduce ? 0 : intro ? 0.45 : 0, ease: EASE }}
          >
            {t("Vue d'ensemble")}
          </motion.p>
          <div className="mt-2 overflow-hidden">
            <motion.h2
              className="font-heading text-[1.55rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.85rem]"
              initial={reduce ? false : { y: '100%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.65, delay: reduce ? 0 : intro ? 0.5 : 0.05, ease: EASE }}
            >
              {t('Bonjour,')} <span className="text-brand-deep">{firstName}</span>
            </motion.h2>
          </div>
          <motion.p
            className="mt-1.5 font-body text-[13px] text-ink-muted"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : intro ? 0.62 : 0.1 }}
          >
            {t('Voici un aperçu de votre situation financière, en un coup d’œil.')}
          </motion.p>
        </div>

        <motion.div
          className="flex items-center gap-2"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: reduce ? 0 : intro ? 0.65 : 0.12, ease: EASE }}
        >
          <AddTransactionButton
            movements={movements}
            categories={categories}
            goals={goals}
            onSaved={reload}
          />
          <Link
            to="/rapports"
            className="group inline-flex items-center gap-2 rounded-lg border border-paper-line px-3.5 py-2.5 font-heading text-[12px] text-ink outline-none transition-colors duration-300 hover:border-brand/45 focus-visible:ring-2 focus-visible:ring-brand"
          >
            {t('Rapports')}
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>

      <StatCards totals={totals} month={month} movements={movements} monthRange={monthRange} today={finance.today} />

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/20 bg-warning-soft/60 px-4 py-3 sm:px-5">
        <div><p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-warning-foreground">{t('Reste à dépenser ce mois')}</p><p className="mt-0.5 font-body text-[11px] text-ink-muted">{t('Après les dépenses enregistrées, les enveloppes et les échéances récurrentes à venir.')}</p></div>
        <p className="font-heading text-[1.4rem] font-semibold tabular-nums text-ink">{fmtDZD(finance.remainingToSpend.amount)}</p>
      </section>

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.85fr)]">
        <Reveal delay={0.04} y={10}>
          <FinanceChart movements={movements} today={finance.today} monthRange={monthRange} compact />
        </Reveal>
        <Reveal delay={0.07} y={10}>
          <ExpenseDonut movements={movements} categories={categories} monthRange={monthRange} intro={false} compact />
        </Reveal>
        <Reveal delay={0.09} y={10}>
          <RecentTransactions
            movements={monthMovements}
            categories={categories}
            onChanged={reload}
            intro={false}
            limit={5}
            title={`Transactions · ${fmtMonthLabel(monthRange.start)}`}
          />
        </Reveal>
        <Reveal delay={0.12} y={10}>
          <SavingsGoals movements={movements} goals={goals} intro={false} compact />
        </Reveal>
      </div>

      <div className="space-y-3">
        <Reveal delay={0.14} y={10}>
          <SmartReportCard finance={finance} />
        </Reveal>
        <Reveal delay={0.17} y={10}>
          <TipCard />
        </Reveal>
      </div>
    </div>
  );
}
