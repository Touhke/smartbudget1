import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const WORD = 'SmartBudget';
const LETTERS = WORD.split('');
const STEP = 115;
const START = 140;

/* Signature typographique : le nom s'écrit en boucle, sans saut ni clignotement. */
export default function FooterSignature({ className = 'text-lg text-ink' }) {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(reduce ? LETTERS.length : 0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (reduce) {
      setTyped(LETTERS.length);
      return undefined;
    }

    let stopped = false;
    let timers = [];

    const cycle = () => {
      if (stopped) return;
      setLeaving(false);
      setTyped(0);
      for (let i = 1; i <= LETTERS.length; i += 1) {
        timers.push(setTimeout(() => setTyped(i), START + i * STEP));
      }
      const done = START + LETTERS.length * STEP;
      timers.push(setTimeout(() => setLeaving(true), done + 1700));
      timers.push(
        setTimeout(() => {
          timers = [];
          cycle();
        }, done + 2250),
      );
    };

    cycle();
    return () => {
      stopped = true;
      timers.forEach(clearTimeout);
    };
  }, [reduce]);

  return (
    <span className={`inline-flex items-baseline font-display font-semibold tracking-tight ${className}`} aria-label={WORD}>
      <motion.span
        aria-hidden="true"
        className="inline-flex items-baseline"
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: 0.45 }}
      >
        <span>{LETTERS.slice(0, typed).join('')}</span>
        <motion.span
          className="ml-[0.06em] inline-block w-[0.06em] bg-brand"
          style={{ height: '0.78em' }}
          animate={leaving ? { opacity: 0 } : { opacity: [1, 1, 0, 0] }}
          transition={{ duration: 0.95, repeat: leaving ? 0 : Infinity, ease: 'linear' }}
        />
        <span className="opacity-0">{LETTERS.slice(typed).join('')}</span>
      </motion.span>
    </span>
  );
}