import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from '@/components/dash/motion';

export default function Bar({ pct, className = 'bg-brand', color, delay = 0, thin = false }) {
  const reduce = useReducedMotion();
  return (
    <div className={`w-full overflow-hidden rounded-full bg-paper-line ${thin ? 'h-1.5' : 'h-2.5'}`}>
      <motion.div
        className={`h-full rounded-full ${className}`}
        style={color ? { backgroundColor: color } : undefined}
        initial={reduce ? false : { width: 0 }}
        whileInView={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: EASE }}
      />
    </div>
  );
}