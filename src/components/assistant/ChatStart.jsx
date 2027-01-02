import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { riseItem, staggerParent } from '@/components/dash/motion';
import { useAppText } from '@/lib/i18n';

const QUESTIONS = [
  'Que peux-tu faire et ne pas faire comme assistant IA ?',
  'Résume mes finances ce mois-ci.',
  'Pourquoi ai-je davantage dépensé ce mois-ci que le mois dernier ?',
  'Quelles dépenses reviennent régulièrement ?',
  'Une catégorie a-t-elle augmenté de façon inhabituelle ?',
  'Quel budget prévoir pour l’alimentation ?',
  'Si je mets 10 000 DA de côté chaque mois, quand atteindrai-je mon objectif ?',
];

export default function ChatStart({ onPick }) {
  const reduce = useReducedMotion();
  const t = useAppText();

  return (
    <div className="my-auto py-4">
      <h2 className="font-heading text-[1.35rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.6rem]">
        {t('Que voulez-vous savoir sur votre argent ?')}
      </h2>
      <p className="mt-2 max-w-xl font-body text-[13px] leading-relaxed text-ink-muted">
        {t('Je réponds à partir de vos opérations, budgets et objectifs. Les questions de suivi tiennent compte des 6 derniers messages.')}
      </p>
      <motion.ul
        className="mt-5 divide-y divide-paper-line border-y border-paper-line"
        variants={staggerParent(0.07, 0.1)}
        initial={reduce ? false : 'hidden'}
        animate="show"
      >
        {QUESTIONS.map((question) => (
          <motion.li key={question} variants={riseItem(10)}>
            <button
              type="button"
              onClick={() => onPick(t(question))}
              className="group flex w-full items-center justify-between gap-4 py-3.5 text-left font-body text-[14px] text-ink outline-none transition-colors hover:text-brand-ink focus-visible:ring-2 focus-visible:ring-brand"
            >
              {t(question)}
              <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-brand-deep" aria-hidden="true" />
            </button>
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}