import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Lightbulb, RefreshCw } from 'lucide-react';
import { EASE } from './motion';

export const TIPS = [
  "Une dépense notée est une dépense maîtrisée : saisissez-la le jour même, pas en fin de mois.",
  'Réservez 24 heures avant tout achat non prévu : la moitié des envies disparaît.',
  "Affectez l'épargne dès la réception du salaire, jamais sur ce qu'il en reste.",
  'Un budget tient sur trois chiffres : ce qui entre, ce qui sort, ce qui reste.',
  'Pensez à noter même les petites dépenses : elles font une grande différence sur la fin du mois.',
];

export default function TipCard() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const tip = TIPS[index];

  return (
    <motion.div
      whileHover={reduce ? undefined : { y: -3 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-paper-line bg-paper-soft p-5"
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-brand/70" />

      <div className="flex items-center gap-2.5">
        <motion.span
          key={`icon-${index}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand-deep"
          initial={reduce ? false : { rotate: -12, scale: 0.85 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE }}
          aria-hidden="true"
        >
          <Lightbulb className="h-4 w-4" />
        </motion.span>
        <p className="font-heading text-[10px] uppercase tracking-[0.22em] text-brand-deep">Astuce du jour</p>
      </div>

      <div className="relative mt-3 min-h-[3.5rem]">
        <motion.p
          key={index}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="font-body text-[13px] leading-relaxed text-ink"
        >
          {tip}
        </motion.p>
      </div>

      <button
        type="button"
        onClick={() => setIndex((i) => (i + 1) % TIPS.length)}
        className="mt-auto inline-flex items-center gap-2 self-start rounded-lg border border-brand/30 bg-brand/5 px-3 py-1.5 font-body text-[11px] text-brand-ink outline-none transition-colors duration-300 hover:border-brand/60 hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand"
      >
        <RefreshCw className="h-3 w-3 transition-transform duration-500 group-hover:rotate-180" aria-hidden="true" />
        Autre conseil
      </button>
    </motion.div>
  );
}