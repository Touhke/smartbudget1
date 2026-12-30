import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from './motion';

export default function PageHeader({ eyebrow, title, subtitle, children }) {
  const reduce = useReducedMotion();

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <motion.p
            className="font-heading text-[10px] uppercase tracking-[0.28em] text-ink-faint"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {eyebrow}
          </motion.p>
        )}
        <div className="mt-2 overflow-hidden">
          <motion.h1
            className="font-heading text-[1.55rem] font-semibold leading-tight tracking-tight text-ink sm:text-[1.75rem]"
            initial={reduce ? false : { y: '100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {title}
          </motion.h1>
        </div>
        {subtitle && (
          <motion.p
            className="mt-1.5 font-body text-[13px] text-ink-muted"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
          >
            {subtitle}
          </motion.p>
        )}
      </div>

      {children && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2, ease: EASE }}
          className="flex items-center gap-2"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}