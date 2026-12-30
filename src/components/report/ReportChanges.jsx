import React from 'react';
import { fmtDZD } from '@/lib/finance';
import Bar from './Bar';

/* Avant / maintenant pour les catégories qui ont le plus varié. */
export default function ReportChanges({ figures, text }) {
  const rows = figures.changes.slice(0, 5);
  const max = Math.max(1, ...rows.flatMap((c) => [c.total, c.previous]));

  return (
    <section className="sb-hover-card h-full rounded-2xl border border-paper-line bg-paper-soft p-5">
      <h3 className="font-heading text-[15px] font-semibold text-ink">Ce qui a changé</h3>
      <p className="mt-2 font-body text-[13px] leading-relaxed text-ink-muted">{text}</p>
      {rows.length > 0 && (
        <>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-body text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />{figures.period.label}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-graphite" aria-hidden="true" />{figures.previous.label}</span>
          </p>
          <ul className="mt-4 space-y-4">
            {rows.map((c, i) => (
              <li key={c.id || c.name}>
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 font-body text-[13px]">
                  <span className="text-ink">{c.name}</span>
                  <span className="font-heading text-[12px] tabular-nums text-ink">
                    {c.delta > 0 ? '+' : '−'} {fmtDZD(Math.abs(c.delta))}
                    {c.pct !== null && ` (${c.pct > 0 ? '+' : '−'}${Math.abs(c.pct)} %)`}
                  </span>
                </div>
                <div className="space-y-1">
                  <Bar thin pct={(c.total / max) * 100} delay={i * 0.07} />
                  <Bar thin pct={(c.previous / max) * 100} delay={i * 0.07 + 0.05} className="bg-graphite" />
                </div>
                <p className="mt-1 font-body text-[11px] tabular-nums text-ink-muted">{fmtDZD(c.previous)} avant, {fmtDZD(c.total)} maintenant</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}