import React, { useState } from 'react';
import { fieldClass } from '@/components/dash/formStyles';
import { fmtDZD } from '@/lib/finance';

/* Mesure l'effet d'une petite réduction, à partir des dépenses moyennes réelles. */
export default function WhatIf({ averages, goal, remaining }) {
  const [categoryId, setCategoryId] = useState('');
  const [cut, setCut] = useState(15);
  if (averages.length === 0) return null;

  const category = averages.find((c) => c.id === categoryId) || averages.find((c) => c.icon !== 'logement') || averages[0];
  const monthly = Math.round((category.average * cut) / 100);
  const months = goal && monthly > 0 ? Math.ceil(remaining / monthly) : 0;

  return (
    <section className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-5">
      <h2 className="font-heading text-[16px] font-semibold text-ink">Et si je dépensais un peu moins ?</h2>
      <select aria-label="Catégorie à réduire" value={category.id} onChange={(e) => setCategoryId(e.target.value)} className={`mt-4 ${fieldClass}`}>
        {averages.map((c) => (
          <option key={c.id} value={c.id}>{c.name}, {fmtDZD(c.average)} par mois en moyenne</option>
        ))}
      </select>
      <label className="mt-4 block font-body text-[12px] text-ink-muted">
        Réduire de <strong className="font-heading text-[14px] text-ink">{cut} %</strong>
        <input type="range" min="5" max="50" step="5" value={cut} onChange={(e) => setCut(Number(e.target.value))} className="mt-2 w-full accent-brand" />
      </label>
      <div aria-live="polite" className="mt-4 border-t border-paper-line pt-4">
        <p className="font-heading text-[1.7rem] font-semibold leading-none tabular-nums text-brand-ink">{fmtDZD(monthly * 12)}</p>
        <p className="mt-1.5 font-body text-[13px] leading-relaxed text-ink-muted">
          gagnés en un an, soit {fmtDZD(monthly)} par mois.
          {months > 0 && ` De quoi financer « ${goal.name} » en ${months} mois.`}
        </p>
      </div>
    </section>
  );
}