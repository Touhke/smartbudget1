import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, TriangleAlert } from 'lucide-react';
import { EASE } from '@/components/dash/motion';
import { useAppText } from '@/lib/i18n';

const NOTES = {
  unavailable: "L'IA est indisponible : ces chiffres sont calculés par SmartBudget, sans analyse.",
  calc: 'Réponse calculée directement par SmartBudget, sans rédaction IA.',
};

export default function ChatMessage({ message, last, onPick }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const mine = message.role === 'user';
  const meta = message.meta || {};

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE }}
      className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}
    >
      {!mine && (
        <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand-deep" aria-label={t('Assistant SmartBudget')}>
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      )}
      <div
        className={`max-w-[88%] break-words rounded-2xl px-4 py-3 font-body text-[14px] leading-relaxed sm:max-w-[78%] ${
          mine ? 'rounded-br-md bg-graphite text-ondark' : 'rounded-bl-md border border-paper-line bg-paper-soft text-ink shadow-[0_1px_2px_rgba(23,23,23,0.04)]'
        }`}
      >
        <p className="whitespace-pre-line">{message.content}</p>

        {NOTES[meta.origin] && (
          <p className={`mt-2.5 flex gap-1.5 text-[12px] ${meta.origin === 'unavailable' ? 'text-negative' : 'text-ink-muted'}`}>
            {meta.origin === 'unavailable' && <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            {t(NOTES[meta.origin])}
          </p>
        )}

        {meta.assumptions?.length > 0 && (
          <div className="mt-3 border-t border-paper-line pt-2.5 text-[12px] text-ink-muted">
            <p className="font-heading text-ink">{t('Hypothèses')}</p>
            <ul className="mt-1 space-y-1">
              {meta.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        )}

        {meta.links?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {meta.links.map((l) => (
              <Link key={l.to} to={l.to} className="group inline-flex items-center gap-1 text-[12px] text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand">
                {l.label}
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}

        {meta.sources?.length > 0 && (
          <p className="mt-2 text-[11px] text-ink-faint">
            {t('Sources :')} {meta.sources.map((source) => t(source)).join(', ')}
            {meta.period ? `. ${t('Période :')} ${meta.period}` : ''}
          </p>
        )}

        {last && meta.options?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {meta.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => onPick(o)}
                className="min-h-9 rounded-lg border border-brand/60 px-3 py-1.5 text-[13px] text-ink outline-none transition-colors hover:bg-brand hover:text-graphite focus-visible:ring-2 focus-visible:ring-brand"
              >
                {o}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
