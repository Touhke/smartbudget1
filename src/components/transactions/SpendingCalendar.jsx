import React, { useMemo } from 'react';
import { fmtDate, fmtDZD, inRange, parseISO } from '@/lib/finance';
import { useAppText } from '@/lib/i18n';

const WEEK = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const heat = (ratio) => {
  if (ratio === 0) return 'bg-paper text-ink-muted';
  if (ratio < 0.15) return 'bg-brand/20 text-ink';
  if (ratio < 0.4) return 'bg-brand/45 text-ink';
  if (ratio < 0.75) return 'bg-brand/70 text-graphite';
  return 'bg-brand text-graphite';
};

/* Chaque jour se colore selon ses dépenses ; un clic filtre le journal. */
export default function SpendingCalendar({ movements, range, today, selected, onSelect }) {
  const t = useAppText();
  const { days, offset, max } = useMemo(() => {
    const totals = {};
    movements.forEach((m) => {
      if (m.type === 'expense' && inRange(m.date, range)) totals[m.date] = (totals[m.date] || 0) + m.amount;
    });
    const list = Array.from({ length: Number(range.end.slice(8)) }, (_, i) => {
      const iso = `${range.start.slice(0, 8)}${String(i + 1).padStart(2, '0')}`;
      return { iso, day: i + 1, total: totals[iso] || 0 };
    });
    return { days: list, offset: (parseISO(range.start).getDay() + 6) % 7, max: Math.max(1, ...Object.values(totals)) };
  }, [movements, range]);

  return (
    <section className="rounded-2xl border border-paper-line bg-paper-soft p-4">
      <h2 className="font-heading text-[14px] font-semibold text-ink">{t('Le mois en un regard')}</h2>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEK.map((d, i) => (
          <span key={i} className="pb-1 font-body text-[11px] text-ink-faint">{d}</span>
        ))}
        {days.map((d, i) => (
          <button
            key={d.iso}
            type="button"
            aria-pressed={selected === d.iso}
            aria-label={`${fmtDate(d.iso)}, ${fmtDZD(d.total)} dépensés`}
            title={d.total ? fmtDZD(d.total) : undefined}
            onClick={() => onSelect(selected === d.iso ? '' : d.iso)}
            style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
            className={`aspect-square rounded-md font-heading text-[11px] tabular-nums outline-none transition-transform duration-200 hover:scale-110 focus-visible:ring-2 focus-visible:ring-graphite ${heat(d.total / max)} ${
              selected === d.iso ? 'ring-2 ring-graphite' : d.iso === today ? 'ring-1 ring-brand-deep' : ''
            }`}
          >
            {d.day}
          </button>
        ))}
      </div>
      <p className="mt-3 font-body text-[11px] leading-relaxed text-ink-muted">
        {t("Plus la case est orange, plus vous avez dépensé. Touchez un jour pour l'isoler.")}
      </p>
    </section>
  );
}
