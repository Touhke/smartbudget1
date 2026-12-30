import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { fmtDZD } from '@/lib/finance';
import { interpolate, useI18n } from '@/lib/i18n';
import BrandButton from './BrandButton';
import { EASE_OUT, fadeUp, viewportOnce } from './motionPresets';

const START_BALANCE = 32300;
const ENTRY_AMOUNTS = [2400, 1800, 3200];
const CHIPS = [1200, 2400, 35000];

const buildEntries = (labels) => labels.map((label, index) => ({ id: index + 1, label, amount: ENTRY_AMOUNTS[index] }));

export default function SandboxSection() {
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  const money = (value) => fmtDZD(value, lang);
  const [balance, setBalance] = useState(START_BALANCE);
  const [entries, setEntries] = useState(() => buildEntries(t.sandbox.entries));
  const [amount, setAmount] = useState('2400');
  const [label, setLabel] = useState('');
  const [feedback, setFeedback] = useState(null);

  const submit = (event) => {
    event.preventDefault();
    const value = Number(String(amount).replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setFeedback({ id: Date.now(), type: 'error', key: 'invalid', vars: {} });
      return;
    }
    if (value > balance) {
      setFeedback({
        id: Date.now(),
        type: 'error',
        key: 'refused',
        vars: { amount: money(value), balance: money(balance) },
      });
      return;
    }
    setBalance(balance - value);
    setEntries(
      [{ id: Date.now(), label: label.trim() || t.sandbox.defaultLabel, amount: value }, ...entries].slice(0, 4),
    );
    setLabel('');
    setFeedback({ id: Date.now(), type: 'success', key: 'success', vars: { amount: money(value) } });
  };

  const reset = () => {
    setBalance(START_BALANCE);
    setEntries(buildEntries(t.sandbox.entries));
    setAmount('2400');
    setLabel('');
    setFeedback(null);
  };

  return (
    <section id="essai" className="relative mx-auto w-full max-w-6xl px-6 pb-24 pt-8">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <motion.div {...fadeUp(0, 22)}>
          <p className="font-heading text-[11px] uppercase tracking-[0.3em] text-brand-ink">{t.sandbox.eyebrow}</p>
          <h2 className="mt-4 font-heading text-[2.1rem] leading-tight text-ink sm:text-[2.6rem]">
            {t.sandbox.title} <span className="font-display italic text-brand-deep">{t.sandbox.accent}</span>{' '}
            {t.sandbox.title2}
          </h2>
          <p className="mt-4 max-w-md font-body text-[0.95rem] leading-relaxed text-ink-muted">{t.sandbox.body}</p>
          <button
            type="button"
            onClick={reset}
            className="group mt-6 inline-flex items-center gap-2 font-heading text-[11px] uppercase tracking-[0.22em] text-ink-faint transition-colors duration-300 hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-rotate-180" />
            {t.sandbox.reset}
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: 0.75, ease: EASE_OUT }}
          className="relative rounded-[28px] border border-graphite-line bg-graphite p-6 text-ondark shadow-[0_50px_110px_-70px_rgba(23,23,23,0.9)] sm:p-7"
        >
          <div className="flex items-end justify-between border-b border-white/10 pb-5">
            <div>
              <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-ondark-faint">{t.sandbox.available}</p>
              <motion.p
                key={balance}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: EASE_OUT }}
                className="mt-2 font-display text-3xl text-ondark"
              >
                {money(balance)}
              </motion.p>
            </div>
            <span className="font-body text-[10px] text-ondark-faint">
              {interpolate(t.sandbox.opsCount, { n: entries.length })}
            </span>
          </div>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setAmount(String(chip))}
                  className={`rounded-full border px-3 py-1.5 font-body text-[12px] transition-colors duration-300 ${
                    amount === String(chip)
                      ? 'border-brand bg-brand text-graphite'
                      : 'border-graphite-line text-ondark-muted hover:border-brand/60 hover:text-ondark'
                  }`}
                >
                  {money(chip)}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_1.2fr]">
              <label className="block">
                <span className="font-heading text-[9px] uppercase tracking-[0.22em] text-ondark-faint">
                  {t.sandbox.amountLabel}
                </span>
                <input
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  inputMode="decimal"
                  aria-invalid={feedback?.type === 'error'}
                  className="mt-1.5 w-full rounded-xl border border-graphite-line bg-white/[0.06] px-3 py-2.5 font-body text-sm text-ondark outline-none transition-colors duration-300 focus:border-brand"
                />
              </label>
              <label className="block">
                <span className="font-heading text-[9px] uppercase tracking-[0.22em] text-ondark-faint">
                  {t.sandbox.descLabel}
                </span>
                <input
                  value={label}
                  onChange={(event) => setLabel(event.target.value)}
                  placeholder={t.sandbox.descPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-graphite-line bg-white/[0.06] px-3 py-2.5 font-body text-sm text-ondark outline-none transition-colors duration-300 placeholder:text-ondark-faint/70 focus:border-brand"
                />
              </label>
            </div>

            <BrandButton type="submit" size="md" block className="mt-1">
              {t.sandbox.submit}
            </BrandButton>
          </form>

          <AnimatePresence mode="wait">
            {feedback && (
              <motion.div
                key={feedback.id}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className={`mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 font-body text-[12px] leading-relaxed ${
                  feedback.type === 'error'
                    ? 'border-negative-soft/40 bg-negative-soft/10 text-negative-soft'
                    : 'border-positive-soft/40 bg-positive-soft/10 text-positive-soft'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span>{interpolate(t.sandbox[feedback.key], feedback.vars)}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
            <AnimatePresence initial={false}>
              {entries.map((entry) => (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 14 }}
                  transition={{ duration: 0.32, ease: EASE_OUT }}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 font-body text-[13px] text-ondark-muted"
                >
                  <span className="truncate pr-4">{entry.label}</span>
                  <span className="shrink-0 text-ondark-faint">− {money(entry.amount)}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}