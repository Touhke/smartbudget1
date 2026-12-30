import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from '@/components/dash/motion';

const STEPS = Array.from({ length: 10 }, (_, i) => i);

/* Dix marches de 10 % : chaque versement fait monter vers le projet. */
/** @param {{ pct: number, accent?: string }} props */
export default function GoalStairs({ pct, accent = '#E96820' }) {
  const reduce = useReducedMotion();

  return (
    <div role="img" aria-label={`${Math.round(pct)} % de l'objectif atteint`} className="relative flex h-28 items-end gap-1">
      <span className="absolute left-0 top-1 h-3 w-3 rounded-full ring-4 ring-paper-soft" style={{ backgroundColor: accent }} aria-hidden="true" />
      {STEPS.map((i) => {
        const fill = Math.max(0, Math.min(1, (pct - i * 10) / 10));
        return (
          <div key={i} className="relative flex-1 overflow-hidden rounded-sm bg-paper-line" style={{ height: `${(i + 1) * 10}%` }}>
            <motion.div
              className="absolute inset-0 origin-left"
              style={{ backgroundColor: accent }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: fill }}
              transition={{ duration: 0.35, delay: reduce ? 0 : 0.15 + i * 0.07, ease: EASE }}
            />
          </div>
        );
      })}
    </div>
  );
}