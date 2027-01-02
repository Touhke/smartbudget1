import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Calendar, Check, ChevronDown } from 'lucide-react';
import { EASE } from './motion';
import { useAppText } from '@/lib/i18n';

/* Sélecteur de mois partagé : mois en cours + tous les mois contenant des
   opérations. Le mois choisi pilote revenus/dépenses, graphique, budgets et
   transactions du mois ; le solde et l'épargne restent calculés à aujourd'hui. */
export default function MonthSelector({ months, value, onChange }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = months.find((m) => m.key === value);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex min-h-11 items-center gap-2 rounded-lg border border-paper-line bg-paper-soft px-3 py-2 font-heading text-[12px] text-ink outline-none transition-colors duration-300 hover:border-brand/45 focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Calendar className="h-3.5 w-3.5 text-brand-deep" aria-hidden="true" />
        <span className="capitalize">{current?.label || t('Mois')}</span>
        {current?.current && (
          <span className="rounded-full bg-brand/15 px-1.5 py-0.5 font-body text-[9px] uppercase tracking-[0.14em] text-brand-deep">
            {t('en cours')}
          </span>
        )}
        <ChevronDown className={`h-3.5 w-3.5 text-ink-faint transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="absolute right-0 top-11 z-40 max-h-72 w-60 overflow-auto rounded-xl border border-paper-line bg-paper-soft p-1.5 shadow-lg"
            role="listbox"
          >
            {months.map((m) => (
              <button
                key={m.key}
                type="button"
                role="option"
                aria-selected={m.key === value}
                onClick={() => {
                  onChange(m.key);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left font-body text-[12px] capitalize transition-colors duration-200 ${
                  m.key === value ? 'bg-paper text-ink' : 'text-ink-muted hover:bg-paper hover:text-ink'
                }`}
              >
                <span>{m.label}</span>
                <span className="flex items-center gap-1.5">
                  {m.current && (
                    <span className="rounded-full bg-brand/15 px-1.5 py-0.5 font-body text-[9px] uppercase tracking-[0.12em] text-brand-deep">
                      {t('en cours')}
                    </span>
                  )}
                  {m.key === value && <Check className="h-3.5 w-3.5 text-brand-deep" aria-hidden="true" />}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}