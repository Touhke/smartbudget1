import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import CountUp from '@/components/dash/CountUp';
import { EASE } from '@/components/dash/motion';
import { fmtDZD } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

/* Synthèse : la part dépensée face à la part du mois écoulée. */
export default function BudgetPulse({ limit, spent, pace }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  const remaining = limit - spent;
  const elapsed = pace ? pace.elapsed * 100 : null;
  const tone = remaining < 0
    ? 'hsl(var(--negative-soft))'
    : pct >= 80
      ? 'hsl(var(--brand-soft))'
      : 'hsl(var(--positive-soft))';

  let verdict = remaining < 0 ? t('Le budget total est dépassé.') : t('Le mois se termine dans le budget.');
  if (pace && remaining >= 0) {
    verdict = pct > elapsed ? t('Vous dépensez plus vite que le mois avance.') : t('Vous dépensez moins vite que le mois avance.');
  }

  return (
    <section className="sb-hover-card rounded-xl border border-graphite-line bg-graphite p-4 text-ondark sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-body text-[12px] text-ondark-muted">{t(remaining < 0 ? 'Dépassement total' : 'Encore disponible dans vos enveloppes')}</p>
          <p className="mt-1 font-heading text-[2rem] font-semibold leading-none tabular-nums sm:text-[2.5rem]" style={{ color: tone }}>
            <CountUp value={Math.abs(remaining)} format={(v) => fmtDZD(v)} />
          </p>
        </div>
        <p className="max-w-[16rem] font-body text-[13px] leading-relaxed text-ondark-muted">{verdict}</p>
      </div>
      <div className="relative mt-6 pb-6">
        <div className="h-3 overflow-hidden rounded-full bg-white/15">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: tone }}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${Math.min(100, pct)}%` }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        </div>
        {pace && (
          <div className="absolute -top-1 h-5 w-0.5 bg-ondark" style={{ left: `${Math.min(99.5, elapsed)}%` }}>
            <span className={`absolute top-6 whitespace-nowrap font-body text-[11px] text-ondark-muted ${elapsed > 50 ? 'right-0' : 'left-0'}`}>
              {t("Aujourd'hui")}
            </span>
          </div>
        )}
      </div>
      <p className="font-body text-[12px] text-ondark-muted">
        {t('{spent} dépensés sur {limit}', { spent: fmtDZD(spent), limit: fmtDZD(limit) })}
      </p>
    </section>
  );
}
