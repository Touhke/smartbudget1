import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { fmtDZD } from '@/lib/finance';
import Bar from './Bar';
import { useAppText } from '@/lib/i18n';

/* Avant / maintenant pour les catégories qui ont le plus varié. */
export default function ReportChanges({ figures, text }) {
  const t = useAppText();
  const rows = figures.changes.slice(0, 5);
  const max = Math.max(1, ...rows.flatMap((c) => [c.total, c.previous]));

  return (
    <section className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-4 sm:p-5">
      <h3 className="font-heading text-[15px] font-semibold text-ink">{t('Ce qui a changé')}</h3>
      <p className="mt-2 font-body text-[13px] leading-relaxed text-ink-muted">{text}</p>
      {rows.length > 0 && (
        <>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-body text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />{figures.period.label}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-graphite" aria-hidden="true" />{figures.previous.label}</span>
          </p>
          <ul className="mt-4 space-y-4">
            {rows.map((c, i) => (
              <li key={c.id || c.name} className="rounded-lg border border-paper-line bg-paper/70 px-3 py-3">
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 font-body text-[13px]">
                  {c.id ? (
                    <Link
                      to={`/transactions?type=expense&category=${encodeURIComponent(c.id)}&start=${figures.period.start}&end=${figures.period.end}`}
                      className="text-ink underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      {c.name}
                    </Link>
                  ) : <span className="text-ink">{c.name}</span>}
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-heading text-[11px] tabular-nums ${c.delta > 0 ? 'bg-warning-soft text-warning-foreground' : 'bg-positive/10 text-positive'}`}>
                    {c.delta > 0 ? <ArrowUpRight className="h-3 w-3" aria-hidden="true" /> : <ArrowDownRight className="h-3 w-3" aria-hidden="true" />}
                    {c.delta > 0 ? '+' : '−'} {fmtDZD(Math.abs(c.delta))}
                    {c.pct !== null && ` · ${Math.abs(c.pct)} %`}
                  </span>
                </div>
                <div className="space-y-1">
                  <Bar thin pct={(c.total / max) * 100} delay={i * 0.07} />
                  <Bar thin pct={(c.previous / max) * 100} delay={i * 0.07 + 0.05} className="bg-graphite" />
                </div>
                <p className="mt-1 font-body text-[11px] tabular-nums text-ink-muted">{fmtDZD(c.previous)} {t('avant')}, {fmtDZD(c.total)} {t('maintenant')}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
