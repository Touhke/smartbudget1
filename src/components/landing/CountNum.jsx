import React, { useEffect, useState } from 'react';

export default function CountNum({ value, play, duration = 1500, format = (v) => Math.round(v), className = '' }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!play) {
      setShown(0);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(value * (1 - (1 - t) ** 3));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, play, duration]);

  return <span className={className}>{format(shown)}</span>;
}