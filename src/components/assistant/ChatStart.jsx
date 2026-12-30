import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { riseItem, staggerParent } from '@/components/dash/motion';

const QUESTIONS = [
  "Combien me reste-t-il pour l'alimentation ce mois-ci ?",
  'Pourquoi ai-je davantage dépensé ce mois-ci que le mois dernier ?',
  'Quelles sont mes trois catégories de dépenses principales ?',
  'Si je mets 10 000 DA de côté chaque mois, quand atteindrai-je mon objectif ?',
];

export default function ChatStart({ onPick }) {
  const reduce = useReducedMotion();

  return (
    <div className="my-auto py-4">
      <h2 className="font-heading text-[1.35rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.6rem]">
        Que voulez-vous savoir sur votre argent ?
      </h2>
      <motion.ul
        className="mt-5 divide-y divide-paper-line border-y border-paper-line"
        variants={staggerParent(0.07, 0.1)}
        initial={reduce ? false : 'hidden'}
        animate="show"
      >
        {QUESTIONS.map((q) => (
          <motion.li key={q} variants={riseItem(10)}>
            <button
              type="button"
              onClick={() => onPick(q)}
              className="group flex w-full items-center justify-between gap-4 py-3.5 text-left font-body text-[14px] text-ink outline-none transition-colors hover:text-brand-ink focus-visible:ring-2 focus-visible:ring-brand"
            >
              {q}
              <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-brand-deep" aria-hidden="true" />
            </button>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}