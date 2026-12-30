// Système de motion du dashboard : mêmes courbes partout.
export const EASE = [0.16, 1, 0.3, 1];
export const DUR = 0.55;

export const fadeUp = (delay = 0, y = 18, duration = DUR) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration, delay, ease: EASE },
});

export const staggerParent = (staggerChildren = 0.07, delayChildren = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
});

export const riseItem = (y = 14, duration = 0.5) => ({
  hidden: { opacity: 0, y, scale: 0.99 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration, ease: EASE } },
});

export const slideItem = (x = -14) => ({
  hidden: { opacity: 0, x },
  show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
});

export const viewportOnce = { once: true, amount: 0.2 };

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.22, ease: EASE } },
};