import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAppText } from '@/lib/i18n';

const QUESTIONS = [
  'Résume mes finances ce mois-ci.',
  'Pourquoi ai-je davantage dépensé ce mois-ci que le mois dernier ?',
  'Quelles dépenses reviennent régulièrement ?',
  'Si je mets 10 000 DA de côté chaque mois, quand atteindrai-je mon objectif ?',
];

export default function ChatStart({ onPick }) {
  const t = useAppText();

  return (
    <div className="my-auto py-5">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand-deep">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      </div>
      <h2 className="font-heading text-[1.3rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.55rem]">
        {t('Que voulez-vous savoir sur votre argent ?')}
      </h2>
      <p className="mt-2 max-w-xl font-body text-[13px] leading-relaxed text-ink-muted">
        {t('Je réponds à partir de vos opérations, budgets et objectifs. Les questions de suivi tiennent compte des 6 derniers messages.')}
      </p>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {QUESTIONS.map((question) => (
          <li key={question}>
            <button
              type="button"
              onClick={() => onPick(t(question))}
              className="group flex min-h-[76px] w-full items-start justify-between gap-3 rounded-xl border border-paper-line bg-paper-soft p-3.5 text-left font-body text-[13px] leading-relaxed text-ink outline-none transition-[border-color,background-color,transform] duration-150 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span>{t(question)}</span>
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand-deep" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
