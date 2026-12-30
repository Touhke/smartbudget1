import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { fmtDZD, goalAllocated } from '@/lib/finance';
import CountUp from './CountUp';
import { EASE } from './motion';
import { goalIcon } from './icons';

export default function SavingsGoals({ movements, goals, intro = false, compact = false }) {
  const reduce = useReducedMotion();
  const list = (goals || []).slice(0, compact ? 2 : 3);

  return (
    <div className="rounded-2xl border border-paper-line bg-paper-soft p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-[15px] font-semibold tracking-tight text-ink">Objectifs d'épargne</h2>
        <Link
          to="/objectifs"
          className="inline-flex items-center gap-1 font-body text-[11px] text-ink-faint outline-none transition-colors hover:text-ink focus-visible:text-ink"
        >
          Gérer
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <ul className={`mt-3 ${compact ? 'space-y-3' : 'space-y-5'}`}>
        {list.length === 0 && (
          <li className="py-4 text-center font-body text-[12px] text-ink-faint">Aucun objectif pour le moment.</li>
        )}

        {list.map((goal, index) => {
          const allocated = goalAllocated(movements || [], goal.id);
          const pct = goal.target > 0 ? Math.min(100, Math.round((allocated / goal.target) * 100)) : 0;
          const Icon = goalIcon(goal.icon);
          const done = pct >= 100;
          const delay = reduce ? 0 : intro ? 1.2 + index * 0.09 : index * 0.07;

          return (
            <li key={goal.id}>
              <div className="flex items-center gap-2.5">
                <motion.span
                  className={`flex h-7 w-7 items-center justify-center rounded-md border ${
                    done ? 'border-brand bg-brand/10 text-brand-deep' : 'border-paper-line text-ink-muted'
                  }`}
                  initial={reduce ? false : { scale: 0.85, rotate: -8, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.45, delay, ease: EASE }}
                  aria-hidden="true"
                >
                  <Icon className="h-3.5 w-3.5" />
                </motion.span>

                <p className="min-w-0 flex-1 truncate font-body text-[13px] text-ink">{goal.name}</p>
                <span className={`font-heading text-[11px] ${done ? 'text-brand-deep' : 'text-ink-muted'}`}>
                  <CountUp value={pct} delay={delay + 0.1} format={(v) => `${Math.round(v)} %`} />
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper-line">
                <motion.div
                  className={`h-full rounded-full ${done ? 'bg-brand' : 'bg-graphite'}`}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.9, delay: delay + 0.15, ease: EASE }}
                />
              </div>

              <p className="mt-1.5 font-body text-[11px] text-ink-faint">
                {fmtDZD(allocated)} sur {fmtDZD(goal.target)}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}