import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { fmtDZD, goalAllocated } from '@/lib/finance';
import CountUp from './CountUp';
import { EASE } from './motion';
import { goalProgressColor } from './icons';
import { useAppText } from '@/lib/i18n';

export default function SavingsGoals({ movements, goals, intro = false, compact = false }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const list = (goals || []).slice(0, compact ? 2 : 3);

  return (
    <div className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-[15px] font-semibold tracking-tight text-ink">{t("Objectifs d'épargne")}</h2>
        <Link
          to="/objectifs"
          className="inline-flex items-center gap-1 font-body text-[11px] text-ink-faint outline-none transition-colors hover:text-ink focus-visible:text-ink"
        >
          {t('Gérer')}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ul className={`mt-3 ${compact ? 'space-y-3' : 'space-y-5'}`}>
        {list.length === 0 && (
          <li className="py-4 text-center">
            <p className="font-body text-[12px] text-ink-faint">{t('Aucun objectif pour le moment.')}</p>
            <Link to="/objectifs" className="mt-2 inline-flex font-heading text-[11px] text-brand-ink underline-offset-4 hover:underline">{t('Créer un objectif')}</Link>
          </li>
        )}

        {list.map((goal, index) => {
          const allocated = goalAllocated(movements || [], goal.id);
          const pct = goal.target > 0 ? Math.max(0, Math.min(100, Math.round((allocated / goal.target) * 100))) : 0;
          const accent = goalProgressColor(pct);
          const delay = reduce ? 0 : intro ? 1.2 + index * 0.09 : index * 0.07;

          return (
            <li key={goal.id}>
              <div className="flex items-center gap-2.5">
                <motion.span
                  className="flex h-7 w-7 items-center justify-center rounded-md bg-paper"
                  initial={reduce ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.45, delay, ease: EASE }}
                  aria-hidden="true"
                >
                  <span className="h-3 w-3 rounded-full ring-2 ring-white shadow-sm" style={{ backgroundColor: accent }} />
                </motion.span>

                <p className="min-w-0 flex-1 truncate font-body text-[13px] text-ink">{goal.name}</p>
                <span className="font-heading text-[11px]" style={{ color: accent }}>
                  <CountUp value={pct} delay={delay + 0.1} format={(v) => `${Math.round(v)} %`} />
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper-line">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: accent }}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.9, delay: delay + 0.15, ease: EASE }}
                />
              </div>

              <p className="mt-1.5 font-body text-[11px] text-ink-faint">
                {fmtDZD(allocated)} {t('sur')} {fmtDZD(goal.target)}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
