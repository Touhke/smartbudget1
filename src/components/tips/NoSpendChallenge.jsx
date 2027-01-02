import React from 'react';
import { noSpendDays } from '@/lib/planning';
import { useAppText } from '@/lib/i18n';

const STATE = {
  free: 'bg-positive text-ondark',
  spent: 'bg-paper-line text-ink-muted',
  future: 'border border-dashed border-paper-line text-ink-faint',
};
const LABEL = { free: 'sans dépense', spent: 'avec dépense', future: 'à venir' };

/* Défi : garder le plus de journées vertes possible. */
export default function NoSpendChallenge({ movements, range, today, hasActivity }) {
  const t = useAppText();
  const { days, best, free } = noSpendDays(movements, range, today);

  return (
    <section className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-5">
      <h2 className="font-heading text-[16px] font-semibold text-ink">{t('Défi zéro dépense')}</h2>
      {hasActivity ? (
        <>
          <p className="mt-1 font-body text-[13px] text-ink-muted">
            {t('{free} jours sans dépense. Meilleure série : {best} jours.', { free, best })}
          </p>
          <div className="mt-4 grid grid-cols-8 gap-1.5">
            {days.map((d) => (
              <span key={d.iso} title={`${d.day}, ${t(LABEL[d.state])}`} className={`flex aspect-square items-center justify-center rounded-full font-heading text-[11px] tabular-nums ${STATE[d.state]}`}>
                {d.day}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p className="mt-1 font-body text-[13px] leading-relaxed text-ink-muted">
          {t('Notez une première opération ce mois-ci pour lancer le défi. Chaque journée sans dépense passera au vert.')}
        </p>
      )}
    </section>
  );
}
