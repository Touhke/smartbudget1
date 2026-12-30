import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const WORD = 'SmartBudget';
const LETTERS = WORD.split('');
const CURTAIN = [0.76, 0, 0.24, 1];

/* Écran d'ouverture : un plein aplat orange, rien d'autre que le nom qui s'écrit. */
export default function IntroOverlay({ exiting, onSkip }) {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(reduce ? LETTERS.length : 0);

  useEffect(() => {
    if (reduce) {
      setTyped(LETTERS.length);
      return undefined;
    }
    const id = setInterval(() => setTyped((n) => (n < LETTERS.length ? n + 1 : n)), 68);
    return () => clearInterval(id);
  }, [reduce]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSkip]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-brand px-3"
      initial={false}
      animate={exiting ? (reduce ? { opacity: 0 } : { y: '-100%' }) : reduce ? { opacity: 1 } : { y: 0 }}
      transition={{ duration: reduce ? 0.25 : 0.72, ease: CURTAIN }}
    >
      <motion.h1
        aria-label={WORD}
        animate={exiting && !reduce ? { y: -14, opacity: 0.9 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-w-full text-center font-display text-[clamp(3.2rem,15vw,12rem)] font-semibold leading-[0.9] tracking-[-0.045em] text-graphite"
      >
        <span aria-hidden="true" className="inline-flex items-baseline">
          {LETTERS.slice(0, typed).map((char, index) => (
            <motion.span
              key={`${char}-${index}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="inline-block"
            >
              {char}
            </motion.span>
          ))}

          <motion.span
            className="ml-[0.05em] inline-block w-[0.05em] bg-graphite"
            style={{ height: '0.78em' }}
            animate={exiting ? { opacity: 0 } : { opacity: [1, 1, 0, 0] }}
            transition={{ duration: 1, repeat: exiting ? 0 : Infinity, ease: 'linear' }}
          />

          <span className="opacity-0">{LETTERS.slice(typed).join('')}</span>
        </span>
      </motion.h1>
    </motion.div>
  );
}