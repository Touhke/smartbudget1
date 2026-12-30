import React, { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion, useReducedMotion } from 'framer-motion';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import SmartReportDetail from '@/components/report/SmartReportDetail';
import PageHeader from '@/components/dash/PageHeader';
import Reveal from '@/components/dash/Reveal';
import CountUp from '@/components/dash/CountUp';
import {
  comparableRange,
  fmtDate,
  fmtDZD,
  flowsInRange,
  isoLocal,
  parseISO,
  rangeFor,
} from '@/lib/finance';
import { EASE } from '@/components/dash/motion';

const MODES = [
  { key: 'month', label: 'Mois' },
  { key: 'quarter', label: 'Trimestre' },
  { key: 'year', label: 'Année' },
  { key: 'custom', label: 'Période' },
];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl border border-paper-line bg-paper-soft px-3 py-2 shadow-md">
      <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-ink-faint">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="mt-1 flex items-center gap-2 font-body text-[12px] text-ink">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry.stroke }} aria-hidden="true" />
          <span className="text-ink-muted">{entry.dataKey === 'income' ? 'Revenus' : 'Dépenses'}</span>
          <span className="ml-auto font-heading">{fmtDZD(entry.value)}</span>
        </p>
      ))}
    </div>
  );
}

// Découpe la plage en buckets adaptés à sa durée : jour, semaine ou mois.
function bucketSeries(movements, range) {
  const s = parseISO(range.start);
  const e = parseISO(range.end);
  const spanDays = Math.round((e - s) / 86400000) + 1;
  const step = spanDays <= 45 ? 'day' : spanDays <= 200 ? 'week' : 'month';
  const rows = [];
  const cur = new Date(s.getFullYear(), s.getMonth(), s.getDate());

  const fmtLabel = (d) => {
    if (step === 'month') return d.toLocaleDateString('fr-FR', { month: 'short' });
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  };

  while (cur <= e) {
    let bucketEnd;
    if (step === 'day') bucketEnd = new Date(cur);
    else if (step === 'week') bucketEnd = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 6);
    else bucketEnd = new Date(cur.getFullYear(), cur.getMonth() + 1, 0);
    if (bucketEnd > e) bucketEnd = new Date(e);
    const f = flowsInRange(movements, { start: isoLocal(cur), end: isoLocal(bucketEnd) });
    rows.push({ label: fmtLabel(cur), income: f.income, expense: f.expense });
    cur.setDate(cur.getDate() + (step === 'day' ? 1 : step === 'week' ? 7 : 1));
    if (step === 'month') cur.setMonth(cur.getMonth() + 1, 1);
  }
  return rows;
}

export default function Reports() {
  const { finance, intro } = useOutletContext();
  const { movements, today, loading } = finance;
  const reduce = useReducedMotion();
  const [mode, setMode] = useState('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [params] = useSearchParams();

  // Lien « ?start=…&end=… » depuis le tableau de bord ou l'assistant.
  const linkStart = params.get('start');
  const linkEnd = params.get('end');
  useEffect(() => {
    const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
    if (!isDate(linkStart) || !isDate(linkEnd) || linkStart > linkEnd) return;
    const month = rangeFor('month', today);
    if (linkStart === month.start && linkEnd === month.end) {
      setMode('month');
      return;
    }
    setMode('custom');
    setCustomStart(linkStart);
    setCustomEnd(linkEnd);
  }, [linkStart, linkEnd, today]);

  const range = useMemo(() => {
    if (mode === 'custom') {
      const s = customStart || today;
      const e = customEnd || customStart || today;
      return { start: s, end: e };
    }
    return rangeFor(mode, today);
  }, [mode, today, customStart, customEnd]);

  const prevRange = useMemo(() => comparableRange(range, today), [range, today]);

  const cur = useMemo(() => flowsInRange(movements, range), [movements, range]);
  const prev = useMemo(() => flowsInRange(movements, prevRange), [movements, prevRange]);
  const series = useMemo(() => bucketSeries(movements, range), [movements, range]);

  const pct = (now, before) => {
    const b = Math.abs(before);
    if (!Number.isFinite(b) || b === 0) return now === 0 ? 0 : null;
    return Math.round(((now - before) / b) * 100);
  };

  const cards = [
    {
      label: 'Revenus',
      value: cur.income,
      tone: 'text-positive',
      delta: pct(cur.income, prev.income),
      good: cur.income >= prev.income,
      prevLabel: `${fmtDZD(prev.income)} au trimestre/précédent`,
    },
    {
      label: 'Dépenses',
      value: cur.expense,
      tone: 'text-negative',
      delta: pct(cur.expense, prev.expense),
      good: cur.expense <= prev.expense,
      prevLabel: `${fmtDZD(prev.expense)} au trimestre/précédent`,
    },
    {
      label: 'Reste après épargne',
      value: cur.net,
      tone: 'text-ink',
      // Un pourcentage n'a pas de sens quand le montant change de signe.
      delta: cur.net >= 0 && prev.net > 0 ? pct(cur.net, prev.net) : null,
      good: cur.net >= prev.net,
      prevLabel: `${fmtDZD(prev.net)} au trimestre/précédent`,
    },
  ];

  if (loading) return <div className="h-80 animate-pulse rounded-2xl bg-paper-line/40" />;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Analyse"
        title="Rapports & analyses"
        subtitle={`Comparé à la période du ${fmtDate(prevRange.start)} au ${fmtDate(prevRange.end)}.`}
      />

      <Reveal y={16}>
        <div className="rounded-2xl border border-paper-line bg-paper-soft p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-paper-line bg-paper p-1">
              {MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMode(m.key)}
                  className={`relative rounded-md px-3 py-1.5 font-heading text-[10px] uppercase tracking-[0.12em] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand ${
                    mode === m.key ? 'text-graphite' : 'text-ink-faint hover:text-ink'
                  }`}
                  aria-pressed={mode === m.key}
                >
                  {mode === m.key && (
                    <motion.span
                      layoutId="sb-report-mode"
                      className="absolute inset-0 rounded-md bg-brand"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              ))}
            </div>

            {mode === 'custom' ? (
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 font-body text-[11px] text-ink-muted">
                  Du
                  <input
                    type="date"
                    value={customStart}
                    max={customEnd || undefined}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="rounded-lg border border-paper-line bg-paper px-2 py-1.5 font-body text-[12px] text-ink outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/20"
                  />
                </label>
                <label className="flex items-center gap-2 font-body text-[11px] text-ink-muted">
                  au
                  <input
                    type="date"
                    value={customEnd}
                    min={customStart || undefined}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="rounded-lg border border-paper-line bg-paper px-2 py-1.5 font-body text-[12px] text-ink outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/20"
                  />
                </label>
              </div>
            ) : (
              <p className="font-body text-[11px] text-ink-faint">
                {parseISO(range.start).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })} →{' '}
                {parseISO(range.end).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            )}
          </div>

          <motion.div
            className="mt-4 h-[280px] w-full"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : intro ? 1 : 0.1 }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#E7E2D9" strokeDasharray="3 4" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#8C877E', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={20} />
                <YAxis tick={{ fill: '#8C877E', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#171717', strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey="income" stroke="#2F7D5B" strokeWidth={2} fill="#2F7D5B" fillOpacity={0.08} dot={false} isAnimationActive={!reduce} animationDuration={900} />
                <Area type="monotone" dataKey="expense" stroke="#FF781F" strokeWidth={2} fill="#FF781F" fillOpacity={0.1} dot={false} isAnimationActive={!reduce} animationDuration={900} animationBegin={reduce ? 0 : 80} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((item, index) => (
          <Reveal key={item.label} delay={0.08 + index * 0.06} y={14}>
            <div className="rounded-2xl border border-paper-line bg-paper-soft p-5">
              <p className="font-heading text-[10px] uppercase tracking-[0.22em] text-ink-faint">{item.label}</p>
              <p className={`mt-3 font-heading text-[1.35rem] ${item.tone}`}>
                <CountUp value={item.value} format={(v) => fmtDZD(v)} />
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-body text-[10px] text-ink-faint">vs période précédente</span>
                {item.delta !== null && Number.isFinite(item.delta) && (
                  <span className={`font-heading text-[11px] ${item.good ? 'text-positive' : 'text-negative'}`}>
                    {item.delta >= 0 ? '+' : '−'} {Math.abs(item.delta)} %
                  </span>
                )}
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <SmartReportDetail range={range} finance={finance} />

      <Reveal y={16}>
        <div className="rounded-2xl border border-paper-line bg-graphite p-5">
          <h2 className="font-heading text-[15px] font-semibold tracking-tight text-ondark">Comparatif période précédente</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="font-heading text-[10px] uppercase tracking-[0.22em] text-ondark-faint">Période actuelle</p>
              <div className="mt-3 space-y-2">
                <Row label="Revenus" value={cur.income} tone="text-positive" />
                <Row label="Dépenses" value={cur.expense} tone="text-brand" />
                <Row label="Reste après épargne" value={cur.net} tone="text-ondark" />
              </div>
            </div>
            <div className="sm:border-l sm:border-white/10 sm:pl-5">
              <p className="font-heading text-[10px] uppercase tracking-[0.22em] text-ondark-faint">Période précédente</p>
              {prev.count === 0 ? (
                <p className="mt-3 font-body text-[12px] text-ondark-muted">Aucune opération enregistrée : pas de comparaison possible.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  <Row label="Revenus" value={prev.income} tone="text-positive-soft" />
                  <Row label="Dépenses" value={prev.expense} tone="text-brand-soft" />
                  <Row label="Reste après épargne" value={prev.net} tone="text-ondark-muted" />
                </div>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

function Row({ label, value, tone }) {
  return (
    <div className="flex items-center justify-between font-body text-[12px]">
      <span className="text-ondark-muted">{label}</span>
      <span className={`font-heading ${tone}`}>{fmtDZD(value)}</span>
    </div>
  );
}