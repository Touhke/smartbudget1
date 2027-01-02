import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAppText } from '@/lib/i18n';

const LABELS = { transactions: 'Voir les transactions', budgets: 'Ouvrir les budgets', objectifs: 'Ouvrir les objectifs' };

export default function ReportActions({ suggestions, end }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const month = end.slice(0, 7);
  return (
    <motion.section whileHover={reduce ? undefined : { y: -3 }} transition={{ duration: 0.25 }} className="rounded-xl bg-graphite p-4 text-ondark shadow-[0_12px_30px_-26px_rgba(23,23,23,0.65)] sm:p-5">
      <h3 className="font-heading text-[15px] font-semibold">{t('Pistes pour la suite')}</h3>
      <ul className="mt-2 divide-y divide-graphite-line">
        {suggestions.map((s) => (
          <li key={s.title} className="py-3.5">
            <p className="font-heading text-[14px]">{s.title}</p>
            <p className="mt-1 font-body text-[13px] leading-relaxed text-ondark-muted">{s.text}</p>
            <Link
              to={s.target === 'objectifs' ? '/objectifs' : `/${s.target}?month=${month}`}
              className="group mt-1.5 inline-flex items-center gap-1 font-body text-[12px] text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand"
            >
              {t(LABELS[s.target])}
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}
