export const EASE_OUT = [0.16, 1, 0.3, 1];
export const EASE_SOFT = [0.33, 1, 0.68, 1];

export const SPRING_SOFT = { type: 'spring', stiffness: 210, damping: 26, mass: 0.9 };
export const SPRING_QUICK = { type: 'spring', stiffness: 340, damping: 30 };

export const viewportOnce = { once: true, amount: 0.22, margin: '0px 0px -60px 0px' };

export const fadeUp = (delay = 0, distance = 22, duration = 0.66) => ({
  initial: { opacity: 0, y: distance },
  whileInView: { opacity: 1, y: 0 },
  viewport: viewportOnce,
  transition: { duration, delay, ease: EASE_OUT },
});

export const fadeSide = (delay = 0, distance = 40, rotate = 0, duration = 0.7) => ({
  initial: { opacity: 0, x: distance, rotate },
  whileInView: { opacity: 1, x: 0, rotate: 0 },
  viewport: viewportOnce,
  transition: { duration, delay, ease: EASE_OUT },
});

export const staggerParent = (stagger = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

export const childRise = (distance = 22, duration = 0.62) => ({
  hidden: { opacity: 0, y: distance },
  show: { opacity: 1, y: 0, transition: { duration, ease: EASE_OUT } },
});

export const maskLine = (duration = 0.8) => ({
  hidden: { y: '110%', opacity: 0 },
  show: { y: '0%', opacity: 1, transition: { duration, ease: EASE_OUT } },
});

/* Filet orange qui se déploie au défilement : sert de transition entre sections */
export const revealRule = (delay = 0) => ({
  initial: { scaleX: 0, opacity: 0 },
  whileInView: { scaleX: 1, opacity: 1 },
  viewport: viewportOnce,
  transition: { duration: 1.1, delay, ease: EASE_OUT },
});

export const glowShadow = '0 40px 100px -60px var(--shadow-color)';