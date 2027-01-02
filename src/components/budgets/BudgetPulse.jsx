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
  const exceeded = remaining < 0;
  const elapsed = pace ? pace.elapsed * 100 : null;
  const tone = exceeded
    ? 'hsl(var(--negative))'
    : pct >= 80
      ? 'hsl(var(--warning))'
      : 'hsl(var(--positive))';

  let verdict = remaining < 0 ? t('Le budget total est dépassé.') : t('Le mois se termine dans le budget.');
  if (pace && remaining >= 0) {
    verdict = pct > elapsed ? t('Vous dépensez plus vite que le mois avance.') : t('Vous dépensez moins vite que le mois avance.');
  }

  return (
    <section className={`sb-hover-card rounded-2xl border p-4 text-ink sm:p-5 ${exceeded ? 'border-negative/25 bg-negative/5' : pct >= 80 ? 'border-warning/25 bg-warning-soft' : 'border-paper-line bg-paper-soft'}`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-body text-[12px] text-ink-muted">{t(exceeded ? 'Dépassement total' : 'Encore disponible dans vos enveloppes')}</p>
          <p className="mt-1 font-heading text-[2rem] font-semibold leading-none tabular-nums sm:text-[2.5rem]" style={{ color: tone }}>
            <CountUp value={Math.abs(remaining)} format={(v) => fmtDZD(v)} />
          </p>
        </div>
        <p className="max-w-[16rem] font-body text-[13px] leading-relaxed text-ink-muted">{verdict}</p>
      </div>
      <div className="relative mt-6 pb-6">
        <div className="h-3 overflow-hidden rounded-full bg-ink/10">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: tone }}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${Math.min(100, pct)}%` }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        </div>
        {pace && (
            <div className="absolute -top-1 h-5 w-0.5 bg-ink" style={{ left: `${Math.min(99.5, elapsed)}%` }}>
            <span className={`absolute top-6 whitespace-nowrap font-body text-[11px] text-ink-muted ${elapsed > 50 ? 'right-0' : 'left-0'}`}>
              {t("Aujourd'hui")}
            </span>
          </div>
        )}
      </div>
      <p className="font-body text-[12px] text-ink-muted">
        {t('{spent} dépensés sur {limit}', { spent: fmtDZD(spent), limit: fmtDZD(limit) })}
      </p>
    </section>
  );
}
