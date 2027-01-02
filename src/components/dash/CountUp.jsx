import React, { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { EASE } from './motion';

/* Compteur animé : la valeur finale reste toujours la valeur réelle. */
export default function CountUp({ value = 0, format = (v) => Math.round(v), duration = 0.6, delay = 0, className = '' }) {
  const reduce = useReducedMotion();
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(reduce ? target : 0);
  const from = useRef(reduce ? target : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(target);
      from.current = target;
      return undefined;
    }
    const controls = animate(from.current, target, {
      duration,
      delay,
      ease: EASE,
      onUpdate: (v) => setDisplay(v),
    });
    from.current = target;
    return () => controls.stop();
  }, [target, duration, delay, reduce]);

  return <span className={className}>{format(display)}</span>;
}
