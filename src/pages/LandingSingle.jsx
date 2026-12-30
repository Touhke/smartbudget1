/**
 * ============================================================================
 * SmartBudget — landing page « Sérénité » (nuit profonde)
 * FICHIER UNIQUE — tout est ici : données, animations, sections, styles.
 * ============================================================================
 *
 * Dépendances :  react · framer-motion · lucide-react · tailwindcss
 *
 * Installation dans un projet neuf :
 *   1. npm create vite@latest mon-projet -- --template react
 *   2. npm i framer-motion lucide-react
 *   3. npm i -D tailwindcss postcss autoprefixer && npx tailwindcss init -p
 *      → dans tailwind.config.js : content: ["./index.html", "./src/**\/*.{js,jsx}"]
 *      → dans src/index.css : @tailwind base; @tailwind components; @tailwind utilities;
 *   4. copier ce fichier dans src/, importer et rendre <SmartBudgetLanding />.
 *
 * Les polices (Space Grotesk, Fraunces, Inter) sont chargées par le bloc
 * <style> ci-dessous ; les couleurs de la palette sont écrites en dur
 * (nuit profonde + aurora menthe + lilas + brume).
 *
 * APP_URL : destination des boutons « Ouvrir l'application ».
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Gauge,
  Menu,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* 1. Réglages & utilitaires                                          */
/* ------------------------------------------------------------------ */

const APP_URL = '#essai'; // destination des CTA
const INTRO_KEY = 'sb_intro_seen';

const fmtNumber = (v) =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(Number(v) || 0));
const fmtDZD = (v) => `${fmtNumber(v)} DA`;

const EASE_OUT = [0.16, 1, 0.3, 1];
const viewportOnce = { once: true, amount: 0.3 };

const fadeUp = (delay = 0, distance = 34, duration = 0.9) => ({
  initial: { opacity: 0, y: distance },
  whileInView: { opacity: 1, y: 0 },
  viewport: viewportOnce,
  transition: { duration, delay, ease: EASE_OUT },
});

const fadeSide = (delay = 0, distance = 48, rotate = 0, duration = 0.95) => ({
  initial: { opacity: 0, x: distance, rotate },
  whileInView: { opacity: 1, x: 0, rotate: 0 },
  viewport: viewportOnce,
  transition: { duration, delay, ease: EASE_OUT },
});

const staggerParent = (stagger = 0.12, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const childRise = (distance = 30, duration = 0.9) => ({
  hidden: { opacity: 0, y: distance },
  show: { opacity: 1, y: 0, transition: { duration, ease: EASE_OUT } },
});

const maskLine = (duration = 1.05) => ({
  hidden: { y: '114%', opacity: 0 },
  show: { y: '0%', opacity: 1, transition: { duration, ease: EASE_OUT } },
});

/* ------------------------------------------------------------------ */
/* 2. Données de démonstration                                        */
/* ------------------------------------------------------------------ */

const BALANCE = 32300;
const SAVINGS = 56500;
const PATRIMOINE = 88800;
const MONTH_INCOME = 37000;
const MONTH_EXPENSE = 21250;

const CATEGORIES = [
  { label: 'Logement', amount: 12000 },
  { label: 'Alimentation', amount: 9400 },
  { label: 'Loisirs', amount: 3200 },
];

const GOALS = [
  { label: 'Ordinateur portable', pct: 58 },
  { label: "Fonds d'urgence", pct: 45 },
  { label: 'Voyage à Oran', pct: 40 },
];

const FLOW = [
  { month: 'mai', income: 37000, expense: 29800 },
  { month: 'juin', income: 34200, expense: 26100 },
  { month: 'juil.', income: 39500, expense: 31200 },
  { month: 'août', income: 36800, expense: 28400 },
  { month: 'sept.', income: 40100, expense: 24700 },
  { month: 'oct.', income: 37000, expense: 21250 },
];

const TICKER = [
  'Registre unifié',
  'Budgets souples',
  'Épargne affectée',
  'Bilans par période',
  'Conseils',
  'Solde recalculé',
  'Dinar algérien',
];

const FEATURES = [
  {
    id: 'registre',
    title: 'Un registre unique',
    text: "Revenus, dépenses et transferts d'épargne : une seule chronologie, jamais de copie divergente.",
    points: [
      "Chaque écriture conserve sa date, sa catégorie et son moyen de paiement.",
      "Filtres et tri s'appliquent à l'historique conservé, jamais à une copie.",
    ],
  },
  {
    id: 'budgets',
    title: 'Des budgets souples',
    text: 'Des repères mensuels par catégorie qui alertent sans jamais bloquer une dépense.',
    points: [
      "Un budget dépassé reste visible, il n'empêche aucune saisie.",
      "Les budgets sont facultatifs : aucun n'est imposé au départ.",
    ],
  },
  {
    id: 'epargne',
    title: 'Une épargne affectée',
    text: "Chaque transfert rejoint un objectif nommé. L'épargne réservée n'est jamais confondue avec le solde.",
    points: [
      "Un retrait depuis l'épargne reste rattaché à son objectif.",
      'Le solde disponible et l’épargne ne peuvent pas se contredire.',
    ],
  },
];

const PILLARS = [
  {
    id: 'solde',
    kind: 'ledger',
    label: 'Règle 01',
    title: 'Un solde qui ne ment jamais',
    text: "Le solde disponible n'est pas un chiffre stocké puis corrigé à la main : il est recalculé depuis l'historique complet des opérations, du premier dinar au dernier.",
    note: 'Solde = ouverture + revenus − dépenses − transferts vers épargne',
  },
  {
    id: 'budgets',
    kind: 'gauge',
    label: 'Règle 02',
    title: 'Alerter, jamais interdire',
    text: "Un budget dépassé devient un signal visuel, pas un mur. Vous savez où vous en êtes et vous décidez quand même : aucune dépense légitime ne doit être bloquée par un repère indicatif.",
    note: 'Seul le solde disponible limite réellement une dépense',
  },
  {
    id: 'epargne',
    kind: 'rings',
    label: 'Règle 03',
    title: 'Chaque dinar d’épargne a un nom',
    text: "Un transfert vers l'épargne quitte le solde disponible et rejoint un objectif précis. Une dépense financée par l'épargne ne touche jamais l'argent d'un autre objectif.",
    note: 'Épargne réservée = somme des objectifs alimentés',
  },
];

/* ------------------------------------------------------------------ */
/* 3. Styles globaux (polices) — indispensables au rendu exact        */
/* ------------------------------------------------------------------ */

function FontStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@300;400;500;600&display=swap');
      .font-heading { font-family: 'Space Grotesk', 'Helvetica Neue', Arial, sans-serif; }
      .font-body { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
      .font-display { font-family: 'Fraunces', 'Iowan Old Style', Georgia, serif; }
    `}</style>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Compteur animé                                                  */
/* ------------------------------------------------------------------ */

function CountNum({ value, play, duration = 1500, format = (v) => Math.round(v), className = '' }) {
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

/* ------------------------------------------------------------------ */
/* 5. Couche d'ambiance (décor fixe, animé en continu)                */
/* ------------------------------------------------------------------ */

const BLOBS = [
  {
    className: 'left-[-16%] top-[-14%] h-[46rem] w-[46rem]',
    gradient: 'radial-gradient(circle, hsl(168 64% 58% / 0.22), transparent 62%)',
    duration: 26,
    delay: 0,
    drift: { x: [0, 46, -26, 0], y: [0, -34, 20, 0], scale: [1, 1.1, 0.95, 1] },
  },
  {
    className: 'right-[-18%] top-[4%] h-[40rem] w-[40rem]',
    gradient: 'radial-gradient(circle, hsl(255 58% 76% / 0.2), transparent 64%)',
    duration: 34,
    delay: 2.5,
    drift: { x: [0, -38, 28, 0], y: [0, 26, -22, 0], scale: [1, 0.92, 1.08, 1] },
  },
  {
    className: 'left-[14%] bottom-[-26%] h-[38rem] w-[38rem]',
    gradient: 'radial-gradient(circle, hsl(186 72% 71% / 0.15), transparent 60%)',
    duration: 42,
    delay: 5,
    drift: { x: [0, 30, -34, 0], y: [0, -18, 24, 0], scale: [1, 1.12, 0.96, 1] },
  },
];

const DUST = [
  { left: '12%', top: '24%', size: 4, duration: 9, delay: 0, drift: 26 },
  { left: '27%', top: '68%', size: 3, duration: 12, delay: 1.4, drift: -20 },
  { left: '47%', top: '36%', size: 5, duration: 14, delay: 0.6, drift: 18 },
  { left: '65%', top: '78%', size: 3, duration: 10, delay: 2.2, drift: -24 },
  { left: '81%', top: '30%', size: 4, duration: 16, delay: 1.1, drift: 22 },
  { left: '92%', top: '62%', size: 3, duration: 11, delay: 3, drift: -16 },
];

function AmbientLayer() {
  const reduce = useReducedMotion();
  const idle = reduce ? {} : { repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' };

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        className="absolute -inset-32 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(to right, hsl(216 28% 21% / 0.6) 1px, transparent 1px), linear-gradient(to bottom, hsl(216 28% 21% / 0.6) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(circle at 50% 22%, black, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 22%, black, transparent 72%)',
        }}
        animate={reduce ? {} : { backgroundPositionY: ['0px', '-144px'] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
      />

      {BLOBS.map((blob) => (
        <motion.div
          key={blob.className}
          className={`absolute rounded-full blur-2xl ${blob.className}`}
          style={{ backgroundImage: blob.gradient }}
          animate={reduce ? {} : blob.drift}
          transition={{ duration: blob.duration, delay: blob.delay, ...idle }}
        />
      ))}

      {DUST.map((dot) => (
        <motion.span
          key={dot.left + dot.top}
          className="absolute rounded-full bg-[#80E0EA]"
          style={{ left: dot.left, top: dot.top, width: dot.size, height: dot.size, opacity: 0.35 }}
          animate={reduce ? {} : { y: [0, -dot.drift, 0], opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: dot.duration, delay: dot.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="h-[42rem] w-[42rem]"
          animate={reduce ? {} : { rotate: 360 }}
          transition={{ duration: 140, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <circle
              cx="200"
              cy="200"
              r="196"
              fill="none"
              stroke="hsl(168 64% 58% / 0.12)"
              strokeWidth="0.6"
              strokeDasharray="2 12"
            />
          </svg>
        </motion.div>
      </div>

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="h-[28rem] w-[28rem]"
          animate={reduce ? {} : { rotate: -360 }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 400 400" className="h-full w-full">
            <circle
              cx="200"
              cy="200"
              r="198"
              fill="none"
              stroke="hsl(255 58% 76% / 0.14)"
              strokeWidth="0.5"
              strokeDasharray="40 220"
            />
          </svg>
        </motion.div>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 h-64"
        style={{ backgroundImage: 'linear-gradient(to top, hsl(220 47% 6%), transparent)' }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Écran d'introduction                                            */
/* ------------------------------------------------------------------ */

const LETTERS = 'SmartBudget'.split('');

function IntroOverlay({ exiting, onSkip }) {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(reduce ? LETTERS.length : 0);

  useEffect(() => {
    if (reduce) return undefined;
    const id = setInterval(() => setTyped((n) => (n < LETTERS.length ? n + 1 : n)), 76);
    return () => clearInterval(id);
  }, [reduce]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSkip]);

  const complete = typed >= LETTERS.length;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#080D17]"
      initial={{ opacity: 1 }}
      animate={exiting ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay: exiting ? 0.3 : 0 }}
    >
      <motion.div
        className="absolute h-[34rem] w-[34rem] rounded-full"
        style={{ background: 'radial-gradient(circle, hsl(168 64% 58% / 0.2), transparent 66%)' }}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={exiting ? { scale: 1.6, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: exiting ? 1 : 1.4, ease: EASE_OUT }}
      />

      <div className="absolute flex h-[26rem] w-[26rem] items-center justify-center">
        <motion.div
          className="h-full w-full"
          animate={reduce ? {} : { rotate: 360 }}
          transition={{ duration: 46, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 200 200" className="h-full w-full">
            <circle
              cx="100"
              cy="100"
              r="96"
              fill="none"
              stroke="hsl(168 64% 58% / 0.35)"
              strokeWidth="0.5"
              strokeDasharray="2 10"
            />
          </svg>
        </motion.div>
      </div>
      <div className="absolute flex h-[19rem] w-[19rem] items-center justify-center">
        <motion.div
          className="h-full w-full"
          animate={reduce ? {} : { rotate: -360 }}
          transition={{ duration: 72, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 200 200" className="h-full w-full">
            <circle
              cx="100"
              cy="100"
              r="96"
              fill="none"
              stroke="hsl(255 58% 76% / 0.28)"
              strokeWidth="0.5"
              strokeDasharray="26 150"
            />
          </svg>
        </motion.div>
      </div>

      <div className="relative px-6 text-center">
        <h1 className="font-heading text-[clamp(2.4rem,8vw,5.4rem)] font-medium tracking-tight text-[#F8FAFC]">
          {LETTERS.map((letter, index) => (
            <motion.span
              key={letter + index}
              className={`inline-block ${letter === 'B' ? 'text-[#4FD8BD]' : ''}`}
              initial={{ opacity: 0, y: 26, rotateX: -55 }}
              animate={
                exiting
                  ? { opacity: 0, y: -30, rotateX: 40 }
                  : index < typed
                    ? { opacity: 1, y: 0, rotateX: 0 }
                    : { opacity: 0, y: 26, rotateX: -55 }
              }
              transition={{ duration: exiting ? 0.45 : 0.55, delay: exiting ? index * 0.018 : 0, ease: EASE_OUT }}
            >
              {letter}
            </motion.span>
          ))}
          <motion.span
            className="ml-2 inline-block h-[0.72em] w-[3px] translate-y-[0.06em] bg-[#4FD8BD]"
            animate={reduce ? { opacity: 1 } : { opacity: [1, 0, 1] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          />
        </h1>

        <motion.div
          className="mx-auto mt-6 h-px w-64 origin-left bg-[#4FD8BD]/70"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: complete ? 1 : 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        />

        <motion.p
          className="mx-auto mt-6 max-w-md font-body text-sm leading-relaxed text-[#ADBBCD]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: complete && !exiting ? 1 : 0, y: complete ? 0 : 12 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        >
          Chaque montant recalculé depuis l'historique. Un solde qui ne se contredit jamais.
        </motion.p>
      </div>

      <div className="absolute bottom-12 w-56">
        <div className="h-px w-full overflow-hidden bg-[#273345]">
          <motion.div
            className="h-full bg-[#4FD8BD]"
            initial={{ width: '0%' }}
            animate={{ width: exiting ? '100%' : '88%' }}
            transition={{ duration: exiting ? 0.4 : 2, ease: 'linear' }}
          />
        </div>
      </div>

      <motion.button
        type="button"
        onClick={onSkip}
        className="absolute bottom-10 right-6 font-heading text-[11px] uppercase tracking-[0.28em] text-[#7D8CA1] transition-colors hover:text-[#F8FAFC]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        Passer l'introduction
      </motion.button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. En-tête / navigation                                            */
/* ------------------------------------------------------------------ */

const LINKS = [
  { href: '#fonctionnalites', label: 'Fonctionnalités' },
  { href: '#analyse', label: 'Analyse' },
  { href: '#principe', label: 'Principe' },
  { href: '#essai', label: 'Essayer' },
];

function LandingNav({ start }) {
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={start ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
      transition={{ duration: 0.9, delay: 0.15, ease: EASE_OUT }}
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'border-b border-[#273345]/70 bg-[#080D17]/80 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#top" className="group flex items-center gap-3">
          <motion.span
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#4FD8BD]/40 bg-[#4FD8BD]/10 font-heading text-xs font-semibold text-[#4FD8BD]"
            whileHover={reduce ? {} : { rotate: -8, scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
          >
            SB
          </motion.span>
          <span className="font-heading text-sm font-medium tracking-wide text-[#F8FAFC]">SmartBudget</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative font-heading text-xs uppercase tracking-[0.18em] text-[#ADBBCD] transition-colors hover:text-[#F8FAFC]"
            >
              {link.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-[#4FD8BD] transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <a
            href={APP_URL}
            className="hidden rounded-full border border-[#4FD8BD]/50 px-5 py-2.5 font-heading text-xs uppercase tracking-[0.16em] text-[#4FD8BD] transition-colors duration-300 hover:bg-[#4FD8BD] hover:text-[#080D17] sm:inline-flex"
          >
            Ouvrir l'app
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#273345] text-[#ADBBCD] transition-colors hover:text-[#F8FAFC] md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="overflow-hidden border-t border-[#273345]/60 bg-[#080D17]/95 md:hidden"
          >
            <div className="space-y-1 px-6 py-4">
              {LINKS.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.06, ease: EASE_OUT }}
                  className="block py-2 font-heading text-sm uppercase tracking-[0.16em] text-[#ADBBCD] hover:text-[#F8FAFC]"
                >
                  {link.label}
                </motion.a>
              ))}
              <a
                href={APP_URL}
                className="mt-2 inline-flex rounded-full bg-[#4FD8BD] px-5 py-2.5 font-heading text-xs uppercase tracking-[0.16em] text-[#080D17]"
              >
                Ouvrir l'app
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Carte de solde (héros)                                          */
/* ------------------------------------------------------------------ */

function MiniRing({ value, play }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0">
      <circle cx="32" cy="32" r={r} fill="none" stroke="#273345" strokeWidth="5" />
      <g transform="rotate(-90 32 32)">
        <motion.circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="#4FD8BD"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: play ? c - (value / 100) * c : c }}
          transition={{ duration: 1.4, delay: 1, ease: EASE_OUT }}
        />
      </g>
      <text x="32" y="36" textAnchor="middle" className="fill-[#F8FAFC] font-heading text-[11px]">
        {value}%
      </text>
    </svg>
  );
}

function BalanceCard({ start }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(mx, { stiffness: 120, damping: 20 });
  const rotateX = useSpring(my, { stiffness: 120, damping: 20 });
  const [hovered, setHovered] = useState(false);

  const onMove = (event) => {
    if (reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mx.set(((event.clientX - rect.left) / rect.width - 0.5) * 9);
    my.set(-((event.clientY - rect.top) / rect.height - 0.5) * 7);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
    setHovered(false);
  };

  return (
    <motion.div
      className="relative mx-auto w-full max-w-md lg:max-w-none"
      initial={{ opacity: 0, x: 70, rotate: 6, scale: 0.94 }}
      animate={start ? { opacity: 1, x: 0, rotate: 0, scale: 1 } : { opacity: 0, x: 70, rotate: 6, scale: 0.94 }}
      transition={{ duration: 1.15, delay: 0.5, ease: EASE_OUT }}
    >
      <motion.div
        className="absolute inset-x-0 -bottom-8 -top-8 rounded-[42px] sm:-inset-8"
        style={{ background: 'radial-gradient(circle at 60% 40%, hsl(168 64% 58% / 0.2), transparent 66%)' }}
        animate={reduce ? {} : { opacity: [0.55, 1, 0.55], scale: [1, 1.04, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        className="absolute -right-2 -top-10 hidden w-40 rounded-2xl border border-[#273345] bg-[#111927]/90 p-4 backdrop-blur-md sm:block"
        initial={{ opacity: 0, y: 24, rotate: 6 }}
        animate={start ? { opacity: 1, y: 0, rotate: 4 } : { opacity: 0, y: 24, rotate: 6 }}
        transition={{ duration: 0.9, delay: 1.1, ease: EASE_OUT }}
      >
        <motion.div
          animate={reduce ? {} : { y: [0, -7, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <p className="font-heading text-[9px] uppercase tracking-[0.22em] text-[#7D8CA1]">Patrimoine suivi</p>
          <p className="mt-1 font-display text-lg text-[#F8FAFC]">{fmtDZD(PATRIMOINE)}</p>
        </motion.div>
      </motion.div>

      <motion.div
        animate={reduce ? {} : { y: [0, -12, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.div
          onMouseMove={onMove}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={onLeave}
          style={{ rotateX, rotateY, transformPerspective: 1100 }}
          className="relative rounded-[28px] border border-[#273345] bg-[#111927]/85 p-7 shadow-[0_50px_120px_-50px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-colors duration-500 hover:border-[#4FD8BD]/45"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="font-heading text-[10px] uppercase tracking-[0.26em] text-[#7D8CA1]">Solde disponible</p>
              <p className="mt-3 flex items-baseline gap-1.5">
                <CountNum
                  value={BALANCE}
                  play={start}
                  format={fmtDZD}
                  className="font-display text-[2.4rem] leading-none text-[#F8FAFC]"
                />
              </p>
              <p className="mt-2 font-body text-[11px] text-[#7D8CA1]">Recalculé depuis 12 opérations · 23 oct. 2026</p>
            </div>
            <span className="relative mt-1 flex h-2.5 w-2.5">
              <motion.span
                className="absolute inset-0 rounded-full bg-[#4FD8BD]"
                animate={reduce ? {} : { scale: [1, 2.4, 1], opacity: [0.7, 0, 0.7] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }}
              />
              <span className="relative h-2.5 w-2.5 rounded-full bg-[#4FD8BD]" />
            </span>
          </div>

          <div className="mt-7 space-y-3">
            {CATEGORIES.map((category, index) => (
              <div key={category.label}>
                <div className="flex items-center justify-between font-body text-[11px]">
                  <span className="text-[#ADBBCD]">{category.label}</span>
                  <span className="text-[#7D8CA1]">{fmtDZD(category.amount)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#273345]/70">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#4FD8BD] to-[#B09EE5]"
                    initial={{ width: 0 }}
                    animate={start ? { width: `${(category.amount / 12000) * 100}%` } : { width: 0 }}
                    transition={{ duration: 1.3, delay: 0.8 + index * 0.14, ease: EASE_OUT }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 flex items-center justify-between rounded-2xl border border-[#273345]/80 bg-[#080D17]/60 px-4 py-3">
            <div>
              <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-[#7D8CA1]">Épargne réservée</p>
              <p className="mt-1 font-display text-lg text-[#F8FAFC]">{fmtDZD(SAVINGS)}</p>
              <p className="mt-1 font-body text-[10px] text-[#7D8CA1]">{GOALS.length} objectifs en cours</p>
            </div>
            <MiniRing value={45} play={start} />
          </div>

          <motion.div
            className="pointer-events-none absolute -bottom-4 left-6 flex items-center gap-2 rounded-full border border-[#273345] bg-[#080D17] px-3 py-2 shadow-lg"
            initial={false}
            animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 10 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <ArrowDownRight className="h-3.5 w-3.5 text-[#B09EE5]" />
            <span className="font-body text-[11px] text-[#ADBBCD]">Courses et repas · {fmtDZD(2400)}</span>
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div
        className="mt-5 flex items-center gap-2 pl-1 font-body text-[11px] text-[#7D8CA1]"
        initial={{ opacity: 0 }}
        animate={start ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.8, delay: 1.5 }}
      >
        <Sparkles className="h-3.5 w-3.5 text-[#4FD8BD]" />
        Survolez la carte : elle s'incline et révèle la dernière opération
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Héros                                                           */
/* ------------------------------------------------------------------ */

function Hero({ start }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const parallax = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0.1]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative mx-auto flex min-h-[94vh] w-full max-w-6xl flex-col justify-center px-6 pb-24 pt-36"
    >
      <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div style={reduce ? undefined : { y: parallax, opacity: fade }}>
          <motion.div initial="hidden" animate={start ? 'show' : 'hidden'} variants={staggerParent(0.1, 0.25)}>
            <motion.p
              variants={childRise(16)}
              className="flex items-center gap-3 font-heading text-[10px] uppercase tracking-[0.3em] text-[#7D8CA1]"
            >
              <span className="h-px w-8 bg-[#4FD8BD]" />
              Gestion financière · Dinar algérien
            </motion.p>

            <h1 className="mt-7 font-heading text-[clamp(2.7rem,7vw,4.7rem)] font-medium leading-[0.98] tracking-tight text-[#F8FAFC]">
              <span className="block overflow-hidden pb-1">
                <motion.span variants={maskLine(1.05)} className="block">
                  Votre argent,
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span variants={maskLine(1.05)} className="block">
                  enfin <span className="font-display italic text-[#4FD8BD]">lisible</span>.
                </motion.span>
              </span>
            </h1>

            <motion.p
              variants={childRise(24)}
              className="mt-7 max-w-lg font-body text-[0.95rem] leading-relaxed text-[#ADBBCD]"
            >
              Revenus, dépenses, budgets et épargne dans un registre unique. Chaque montant est recalculé depuis
              l'historique : le solde disponible et l'épargne réservée ne se contredisent jamais.
            </motion.p>

            <motion.div variants={childRise(20)} className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={APP_URL}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#4FD8BD] px-7 py-4 font-heading text-sm font-medium text-[#080D17] transition-colors duration-300 hover:bg-[#80E0EA]"
              >
                <span className="relative z-10">Ouvrir l'application</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                <span
                  className="absolute inset-0 -translate-x-full transition-transform duration-700 group-hover:translate-x-full"
                  style={{ background: 'linear-gradient(100deg, transparent, hsl(210 40% 98% / 0.6), transparent)' }}
                />
              </a>
              <a
                href="#analyse"
                className="group inline-flex items-center gap-2 rounded-full border border-[#273345] px-7 py-4 font-heading text-sm text-[#ADBBCD] transition-all duration-300 hover:border-[#4FD8BD]/50 hover:text-[#F8FAFC]"
              >
                Voir les analyses
                <span className="h-1.5 w-1.5 rounded-full bg-[#B09EE5] transition-transform duration-300 group-hover:scale-150" />
              </a>
            </motion.div>

            <motion.p
              variants={childRise(14)}
              className="mt-8 flex items-center gap-2 font-body text-[11px] text-[#7D8CA1]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#4FD8BD]" />
              Sans inscription · données de démonstration fictives
            </motion.p>
          </motion.div>
        </motion.div>

        <BalanceCard start={start} />
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center"
        initial={{ opacity: 0 }}
        animate={start ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.9, delay: 1.8 }}
      >
        <div className="flex flex-col items-center gap-2">
          <span className="font-heading text-[9px] uppercase tracking-[0.3em] text-[#7D8CA1]">Défiler</span>
          <div className="relative h-12 w-px overflow-hidden bg-[#273345]">
            <motion.span
              className="absolute left-0 top-0 h-4 w-px bg-[#4FD8BD]"
              animate={reduce ? {} : { y: [-16, 48] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: EASE_OUT }}
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Cartes fonctionnalités                                         */
/* ------------------------------------------------------------------ */

const ICONS = { registre: BookOpen, budgets: Gauge, epargne: Target };
const RING = 2 * Math.PI * 28;

const entrance = (index) => {
  const base = { viewport: viewportOnce, transition: { duration: 0.95, delay: index * 0.14, ease: EASE_OUT } };
  if (index === 1)
    return { ...base, initial: { opacity: 0, x: -60, rotate: -2.4 }, whileInView: { opacity: 1, x: 0, rotate: 0 } };
  if (index === 2)
    return { ...base, initial: { opacity: 0, x: 60, rotate: 2.4 }, whileInView: { opacity: 1, x: 0, rotate: 0 } };
  return { ...base, initial: { opacity: 0, y: 48 }, whileInView: { opacity: 1, y: 0 } };
};

function CardVisual({ kind, active }) {
  if (kind === 'registre') {
    const rows = [
      { w: 54, v: '2 400' },
      { w: 38, v: '37 000' },
      { w: 62, v: '1 800' },
    ];
    return (
      <div className="relative mt-6 space-y-2">
        {rows.map((row, index) => (
          <motion.div
            key={row.v}
            className="flex items-center justify-between rounded-xl border bg-[#080D17]/50 px-3 py-2"
            animate={{
              x: active ? 5 + index * 3 : 0,
              borderColor: active ? 'hsl(168 64% 58% / 0.4)' : 'hsl(216 28% 21%)',
            }}
            transition={{ duration: 0.45, delay: index * 0.06, ease: EASE_OUT }}
          >
            <span className="h-1.5 rounded-full bg-[#273345]" style={{ width: `${row.w}%` }} />
            <span className="font-body text-[10px] text-[#7D8CA1]">{row.v}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  if (kind === 'budgets') {
    const bars = [
      { label: 'Logement', base: 62, hover: 84 },
      { label: 'Alimentation', base: 78, hover: 96 },
    ];
    return (
      <div className="relative mt-6 space-y-3">
        {bars.map((bar) => (
          <div key={bar.label}>
            <div className="flex justify-between font-body text-[10px] text-[#7D8CA1]">
              <span>{bar.label}</span>
              <span>{active ? bar.hover : bar.base}%</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#273345]/70">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#4FD8BD] to-[#B09EE5]"
                animate={{ width: `${active ? bar.hover : bar.base}%` }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="relative mt-5 flex items-center gap-4">
      <svg viewBox="0 0 72 72" className="h-16 w-16 shrink-0">
        <circle cx="36" cy="36" r="28" fill="none" stroke="#273345" strokeWidth="5" />
        <g transform="rotate(-90 36 36)">
          <motion.circle
            cx="36"
            cy="36"
            r="28"
            fill="none"
            stroke="#4FD8BD"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={RING}
            animate={{ strokeDashoffset: RING * (1 - (active ? 0.58 : 0.4)) }}
            initial={{ strokeDashoffset: RING }}
            transition={{ duration: 0.8, ease: EASE_OUT }}
          />
        </g>
        <text x="36" y="40" textAnchor="middle" className="fill-[#F8FAFC] font-heading text-[12px]">
          {active ? '58%' : '40%'}
        </text>
      </svg>
      <div className="space-y-1 font-body text-[11px] text-[#7D8CA1]">
        <p className="text-[#ADBBCD]">Ordinateur portable</p>
        <p>Objectif financé par transferts</p>
      </div>
    </div>
  );
}

function FeatureCard({ feature, index, open, onToggle }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const Icon = ICONS[feature.id];
  const active = hovered || open;

  return (
    <motion.div
      {...entrance(index)}
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        whileHover={reduce ? {} : { y: -10 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className={`group relative w-full overflow-hidden rounded-[26px] border p-6 text-left transition-colors duration-500 ${
          open
            ? 'border-[#4FD8BD]/60 bg-[#111927]'
            : 'border-[#273345] bg-[#111927]/60 hover:border-[#4FD8BD]/40'
        }`}
      >
        <motion.span
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(500px circle at 50% 0%, hsl(168 64% 58% / 0.16), transparent 72%)' }}
          animate={{ opacity: active ? 1 : 0 }}
          transition={{ duration: 0.5 }}
        />
        <div className="relative flex items-start justify-between">
          <motion.span
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#4FD8BD]/30 bg-[#4FD8BD]/10"
            animate={reduce ? {} : { rotate: hovered ? -8 : 0, scale: hovered ? 1.06 : 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 18 }}
          >
            <Icon className="h-5 w-5 text-[#4FD8BD]" />
          </motion.span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
            <ChevronDown className="h-4 w-4 text-[#7D8CA1]" />
          </motion.span>
        </div>

        <CardVisual kind={feature.id} active={active} />

        <h3 className="relative mt-5 font-heading text-lg text-[#F8FAFC]">{feature.title}</h3>
        <p className="relative mt-2 font-body text-[13px] leading-relaxed text-[#ADBBCD]">{feature.text}</p>
        <span className="relative mt-4 inline-flex items-center gap-1.5 font-heading text-[10px] uppercase tracking-[0.2em] text-[#4FD8BD]/80">
          {open ? 'Refermer' : 'Voir le détail'}
        </span>
      </motion.button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
              className="mt-4 space-y-2.5 rounded-2xl border-l-2 border-[#4FD8BD]/40 bg-[#080D17]/40 px-5 py-4"
            >
              {feature.points.map((point) => (
                <motion.li
                  key={point}
                  variants={{
                    hidden: { opacity: 0, x: -12 },
                    show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE_OUT } },
                  }}
                  className="flex gap-2.5 font-body text-[12.5px] leading-relaxed text-[#ADBBCD]"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#4FD8BD]" />
                  {point}
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FeatureCards() {
  const [openId, setOpenId] = useState(null);

  return (
    <section id="fonctionnalites" className="relative mx-auto w-full max-w-6xl px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewportOnce}
        transition={{ duration: 0.9, ease: EASE_OUT }}
        className="max-w-2xl"
      >
        <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-[#4FD8BD]/80">Fonctionnalités</p>
        <h2 className="mt-4 font-heading text-3xl leading-tight text-[#F8FAFC] sm:text-4xl">
          Trois gestes, <span className="font-display italic text-[#4FD8BD]">et tout est clair</span>
        </h2>
        <p className="mt-4 font-body text-sm leading-relaxed text-[#ADBBCD]">
          Survolez les cartes, puis ouvrez-en une pour voir le détail. Chaque comportement répond à une règle financière
          précise.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <FeatureCard
            key={feature.id}
            feature={feature}
            index={index}
            open={openId === feature.id}
            onToggle={() => setOpenId(openId === feature.id ? null : feature.id)}
          />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 11. Section analyse (graphique 6 mois)                             */
/* ------------------------------------------------------------------ */

const W = 600;
const H = 260;
const PAD = 34;
const MAX = 44000;

const xAt = (index) => PAD + (index * (W - PAD * 2)) / (FLOW.length - 1);
const yAt = (value) => H - PAD - (value / MAX) * (H - PAD * 2);
const linePath = (key) =>
  FLOW.map((row, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)} ${yAt(row[key]).toFixed(1)}`).join(' ');
const areaPath = `${linePath('expense')} L ${xAt(FLOW.length - 1)} ${H - PAD} L ${xAt(0)} ${H - PAD} Z`;
const TIMES = FLOW.map((_, i) => i / (FLOW.length - 1));
const DX = FLOW.map((_, i) => xAt(i) - xAt(0));
const DY = FLOW.map((row) => yAt(row.expense) - yAt(FLOW[0].expense));

const STATS = [
  { icon: TrendingUp, label: 'Revenus d’octobre', value: MONTH_INCOME, hint: '+8 % sur six mois' },
  { icon: TrendingDown, label: 'Dépenses d’octobre', value: MONTH_EXPENSE, hint: '−29 % sur six mois' },
  { icon: Wallet, label: 'Épargne réservée', value: SAVINGS, hint: '3 objectifs alimentés' },
];

function ChartSection() {
  const reduce = useReducedMotion();

  return (
    <section id="analyse" className="relative mx-auto w-full max-w-6xl px-6 py-24">
      <div className="grid gap-12 lg:grid-cols-[1.45fr_0.55fr] lg:items-center">
        <div>
          <motion.div {...fadeUp(0, 26)}>
            <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-[#B09EE5]/90">Analyse</p>
            <h2 className="mt-4 font-heading text-3xl leading-tight text-[#F8FAFC] sm:text-4xl">
              Six mois, <span className="font-display italic text-[#B09EE5]">tracés d'un trait</span>
            </h2>
          </motion.div>

          <motion.div
            className="relative mt-8 overflow-hidden rounded-[28px] border border-[#273345] bg-[#111927]/60 p-4 backdrop-blur-xl sm:p-6"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 1, ease: EASE_OUT }}
          >
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
              <defs>
                <linearGradient id="sb-flow-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4FD8BD" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#4FD8BD" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[0, 1, 2, 3].map((row) => (
                <motion.line
                  key={row}
                  x1={PAD}
                  x2={W - PAD}
                  y1={PAD + (row * (H - PAD * 2)) / 3}
                  y2={PAD + (row * (H - PAD * 2)) / 3}
                  stroke="#273345"
                  strokeWidth="1"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.6, delay: row * 0.08 }}
                />
              ))}

              <motion.path
                d={areaPath}
                fill="url(#sb-flow-fill)"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={viewportOnce}
                transition={{ duration: 1, delay: 0.7 }}
              />
              <motion.path
                d={linePath('income')}
                fill="none"
                stroke="#B09EE5"
                strokeWidth="2"
                strokeDasharray="6 7"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={viewportOnce}
                transition={{ duration: 1.7, delay: 0.25, ease: EASE_OUT }}
              />
              <motion.path
                d={linePath('expense')}
                fill="none"
                stroke="#4FD8BD"
                strokeWidth="2.6"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={viewportOnce}
                transition={{ duration: 1.7, ease: EASE_OUT }}
              />

              {FLOW.map((row, index) => (
                <motion.circle
                  key={row.month}
                  cx={xAt(index)}
                  cy={yAt(row.expense)}
                  r="4"
                  fill="#080D17"
                  stroke="#4FD8BD"
                  strokeWidth="2"
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.4, delay: 0.5 + index * 0.13, ease: EASE_OUT }}
                />
              ))}

              {!reduce && (
                <motion.g
                  animate={{ x: DX, y: DY }}
                  transition={{ duration: 11, repeat: Infinity, ease: 'linear', times: TIMES }}
                >
                  <circle cx={xAt(0)} cy={yAt(FLOW[0].expense)} r="10" fill="hsl(168 64% 58% / 0.16)" />
                  <circle cx={xAt(0)} cy={yAt(FLOW[0].expense)} r="3.6" fill="#4FD8BD" />
                </motion.g>
              )}

              {FLOW.map((row, index) => (
                <text
                  key={`label-${row.month}`}
                  x={xAt(index)}
                  y={H - 10}
                  textAnchor="middle"
                  className="fill-[#7D8CA1] font-body text-[10px]"
                >
                  {row.month}
                </text>
              ))}
            </svg>

            <div className="mt-2 flex flex-wrap items-center gap-5 font-body text-[11px] text-[#7D8CA1]">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#4FD8BD]" /> Dépenses réelles
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#B09EE5]" /> Revenus
              </span>
              <span>Transferts internes exclus</span>
            </div>
          </motion.div>
        </div>

        <div className="space-y-4">
          {STATS.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} {...fadeUp(0.15 + index * 0.12, 28)}>
                <motion.div
                  whileHover={{ x: 6 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                  className="rounded-2xl border border-[#273345] bg-[#111927]/50 p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-heading text-[10px] uppercase tracking-[0.22em] text-[#7D8CA1]">{stat.label}</p>
                    <Icon className="h-4 w-4 text-[#4FD8BD]/80" />
                  </div>
                  <p className="mt-3 font-display text-2xl text-[#F8FAFC]">{fmtDZD(stat.value)}</p>
                  <p className="mt-1 font-body text-[11px] text-[#7D8CA1]">{stat.hint}</p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 12. Section principe (3 règles + visuels)                          */
/* ------------------------------------------------------------------ */

const BARS = [42, 66, 34, 78, 55, 88, 61];
const ARC = 'M 26 104 A 74 74 0 0 1 174 104';

function PillarVisual({ kind }) {
  const reduce = useReducedMotion();

  if (kind === 'ledger') {
    return (
      <div className="relative h-64 w-full overflow-hidden rounded-[26px] border border-[#273345] bg-[#111927]/50 p-5 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-[#7D8CA1]">Flux récents</p>
          <p className="font-body text-[10px] text-[#7D8CA1]">6 mois</p>
        </div>
        <div className="mt-4 flex h-36 items-end gap-2">
          {BARS.map((height, index) => (
            <motion.div
              key={index}
              className="flex-1 rounded-t-md bg-gradient-to-t from-[#4FD8BD]/15 to-[#4FD8BD]/70"
              initial={{ height: 0 }}
              whileInView={{ height: `${height}%` }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, delay: index * 0.08 }}
            >
              {!reduce && (
                <motion.div
                  className="h-full w-full rounded-t-md bg-[#4FD8BD]/30"
                  animate={{ opacity: [0, 0.5, 0] }}
                  transition={{ duration: 4.5 + index * 0.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
            </motion.div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-[#273345]/70 pt-3">
          <span className="font-body text-[10px] text-[#7D8CA1]">Solde recalculé</span>
          <span className="font-display text-base text-[#4FD8BD]">{fmtDZD(32300)}</span>
        </div>
      </div>
    );
  }

  if (kind === 'gauge') {
    return (
      <div className="relative h-64 w-full overflow-hidden rounded-[26px] border border-[#273345] bg-[#111927]/50 p-5 backdrop-blur-sm">
        <div className="relative mx-auto h-40 w-56">
          <svg viewBox="0 0 200 120" className="h-full w-full">
            <path d={ARC} fill="none" stroke="#273345" strokeWidth="9" strokeLinecap="round" />
            <motion.path
              d={ARC}
              fill="none"
              stroke="#4FD8BD"
              strokeWidth="9"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 0.82 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            />
            <line x1="174" y1="104" x2="163" y2="88" stroke="#B09EE5" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <motion.div
            className="absolute bottom-0 left-1/2 h-24 w-[2px] origin-bottom rounded-full bg-[#F8FAFC]/80"
            initial={{ rotate: -62 }}
            animate={reduce ? { rotate: 34 } : { rotate: [-62, 34, 8, -62] }}
            transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="absolute bottom-0 left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1 rounded-full bg-[#F8FAFC]" />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-body text-[10px] text-[#7D8CA1]">Repère indicatif</span>
          <span className="rounded-full border border-[#4FD8BD]/30 bg-[#4FD8BD]/10 px-2.5 py-1 font-heading text-[9px] uppercase tracking-[0.18em] text-[#4FD8BD]">
            jamais bloquant
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-[26px] border border-[#273345] bg-[#111927]/50 backdrop-blur-sm">
      <div className="absolute h-44 w-44 rounded-full border border-[#4FD8BD]/25" />
      <div className="absolute h-32 w-32 rounded-full border border-[#B09EE5]/25" />
      <motion.div
        className="absolute h-44 w-44"
        animate={reduce ? {} : { rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      >
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4FD8BD]" />
      </motion.div>
      <motion.div
        className="absolute h-32 w-32"
        animate={reduce ? {} : { rotate: -360 }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
      >
        <span className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#B09EE5]" />
      </motion.div>
      <div className="relative text-center">
        <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-[#7D8CA1]">Épargne réservée</p>
        <p className="mt-1 font-display text-xl text-[#F8FAFC]">{fmtDZD(SAVINGS)}</p>
        <p className="mt-1 font-body text-[10px] text-[#7D8CA1]">3 objectifs nommés</p>
      </div>
    </div>
  );
}

function Pillar({ pillar, index }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const flip = index % 2 === 1;

  return (
    <div ref={ref} className="grid items-center gap-10 md:grid-cols-2">
      <motion.div {...(flip ? fadeSide(0, 62) : fadeSide(0, -62))} className={flip ? 'md:order-2' : ''}>
        <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-[#4FD8BD]/80">{pillar.label}</p>
        <h3 className="mt-4 font-heading text-2xl leading-snug text-[#F8FAFC] sm:text-3xl">{pillar.title}</h3>
        <p className="mt-4 font-body text-sm leading-relaxed text-[#ADBBCD]">{pillar.text}</p>
        <p className="mt-5 border-l-2 border-[#4FD8BD]/40 pl-4 font-body text-[12px] leading-relaxed text-[#7D8CA1]">
          {pillar.note}
        </p>
      </motion.div>

      <motion.div style={reduce ? undefined : { y: drift }} className={flip ? 'md:order-1' : ''}>
        <motion.div {...(flip ? fadeSide(0.1, -50, -2) : fadeSide(0.1, 50, 2))}>
          <PillarVisual kind={pillar.kind} />
        </motion.div>
      </motion.div>
    </div>
  );
}

function PillarsSection() {
  return (
    <section id="principe" className="relative mx-auto w-full max-w-6xl px-6 py-24">
      <motion.div {...fadeUp(0, 28)} className="mx-auto max-w-2xl text-center">
        <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-[#4FD8BD]/80">Principe</p>
        <h2 className="mt-4 font-heading text-3xl leading-tight text-[#F8FAFC] sm:text-4xl">
          Trois règles qui <span className="font-display italic text-[#4FD8BD]">tiennent tout debout</span>
        </h2>
        <p className="mt-4 font-body text-sm leading-relaxed text-[#ADBBCD]">
          Aucun chiffre affiché n'est saisi à la main : tout descend de l'historique.
        </p>
      </motion.div>

      <div className="mt-16 space-y-24">
        {PILLARS.map((pillar, index) => (
          <Pillar key={pillar.id} pillar={pillar} index={index} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 13. Section démonstration interactive                              */
/* ------------------------------------------------------------------ */

const START_BALANCE = 32300;
const INITIAL_ENTRIES = [
  { id: 1, label: 'Courses et repas', amount: 2400 },
  { id: 2, label: 'Abonnement transport', amount: 1800 },
  { id: 3, label: 'Internet et mobile', amount: 3200 },
];
const CHIPS = [1200, 2400, 35000];

function SandboxSection() {
  const reduce = useReducedMotion();
  const [balance, setBalance] = useState(START_BALANCE);
  const [entries, setEntries] = useState(INITIAL_ENTRIES);
  const [amount, setAmount] = useState('2400');
  const [label, setLabel] = useState('');
  const [feedback, setFeedback] = useState(null);

  const submit = (event) => {
    event.preventDefault();
    const value = Number(String(amount).replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setFeedback({ id: Date.now(), type: 'error', text: 'Saisissez un montant supérieur à zéro.' });
      return;
    }
    if (value > balance) {
      setFeedback({
        id: Date.now(),
        type: 'error',
        text: `Refusé : ${fmtDZD(value)} dépasse le solde disponible de ${fmtDZD(balance)}.`,
      });
      return;
    }
    setBalance(balance - value);
    setEntries([{ id: Date.now(), label: label.trim() || 'Dépense ponctuelle', amount: value }, ...entries].slice(0, 4));
    setLabel('');
    setFeedback({
      id: Date.now(),
      type: 'success',
      text: `Dépense enregistrée : ${fmtDZD(value)} déduits du solde disponible.`,
    });
  };

  const reset = () => {
    setBalance(START_BALANCE);
    setEntries(INITIAL_ENTRIES);
    setAmount('2400');
    setLabel('');
    setFeedback(null);
  };

  return (
    <section id="essai" className="relative mx-auto w-full max-w-6xl px-6 py-24">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <motion.div {...fadeUp(0, 30)}>
          <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-[#4FD8BD]/80">Essayer</p>
          <h2 className="mt-4 font-heading text-3xl leading-tight text-[#F8FAFC] sm:text-4xl">
            Une seule règle <span className="font-display italic text-[#4FD8BD]">bloque</span> une dépense
          </h2>
          <p className="mt-4 max-w-md font-body text-sm leading-relaxed text-[#ADBBCD]">
            Le solde disponible. Tout le reste alerte, informe, signale — mais ne vous empêche jamais rien. Testez :
            enregistrez une dépense valide, puis tentez de dépasser le solde.
          </p>
          <button
            type="button"
            onClick={reset}
            className="group mt-6 inline-flex items-center gap-2 font-heading text-[10px] uppercase tracking-[0.22em] text-[#7D8CA1] transition-colors hover:text-[#F8FAFC]"
          >
            <RotateCcw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-rotate-180" />
            Réinitialiser la démonstration
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 44, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={viewportOnce}
          transition={{ duration: 1, ease: EASE_OUT }}
          className="rounded-[28px] border border-[#273345] bg-[#111927]/70 p-6 backdrop-blur-xl sm:p-7"
        >
          <div className="flex items-end justify-between border-b border-[#273345]/70 pb-5">
            <div>
              <p className="font-heading text-[9px] uppercase tracking-[0.24em] text-[#7D8CA1]">Solde disponible</p>
              <motion.p
                key={balance}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className="mt-2 font-display text-3xl text-[#F8FAFC]"
              >
                {fmtDZD(balance)}
              </motion.p>
            </div>
            <span className="font-body text-[10px] text-[#7D8CA1]">{entries.length} opérations · 23 oct.</span>
          </div>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <div className="flex items-center gap-2">
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setAmount(String(chip))}
                  className={`rounded-full border px-3 py-1.5 font-body text-[11px] transition-colors duration-300 ${
                    amount === String(chip)
                      ? 'border-[#4FD8BD]/60 bg-[#4FD8BD]/15 text-[#4FD8BD]'
                      : 'border-[#273345] text-[#7D8CA1] hover:border-[#4FD8BD]/40 hover:text-[#ADBBCD]'
                  }`}
                >
                  {fmtDZD(chip)}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_1.2fr]">
              <label className="block">
                <span className="font-heading text-[9px] uppercase tracking-[0.22em] text-[#7D8CA1]">Montant (DA)</span>
                <input
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  inputMode="decimal"
                  aria-invalid={feedback?.type === 'error'}
                  className="mt-1.5 w-full rounded-xl border border-[#273345] bg-[#080D17]/60 px-3 py-2.5 font-body text-sm text-[#F8FAFC] outline-none transition-colors focus:border-[#4FD8BD]/60"
                />
              </label>
              <label className="block">
                <span className="font-heading text-[9px] uppercase tracking-[0.22em] text-[#7D8CA1]">Description</span>
                <input
                  value={label}
                  onChange={(event) => setLabel(event.target.value)}
                  placeholder="Ex. Taxi vers le campus"
                  className="mt-1.5 w-full rounded-xl border border-[#273345] bg-[#080D17]/60 px-3 py-2.5 font-body text-sm text-[#F8FAFC] outline-none transition-colors placeholder:text-[#7D8CA1]/60 focus:border-[#4FD8BD]/60"
                />
              </label>
            </div>

            <motion.button
              type="submit"
              whileHover={reduce ? {} : { scale: 1.01 }}
              whileTap={{ scale: 0.985 }}
              className="w-full rounded-xl bg-[#4FD8BD] py-3 font-heading text-xs uppercase tracking-[0.18em] text-[#080D17] transition-colors duration-300 hover:bg-[#80E0EA]"
            >
              Enregistrer la dépense
            </motion.button>
          </form>

          <AnimatePresence mode="wait">
            {feedback && (
              <motion.div
                key={feedback.id}
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                className={`mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 font-body text-[12px] leading-relaxed ${
                  feedback.type === 'error'
                    ? 'border-[#B09EE5]/40 bg-[#B09EE5]/10 text-[#B09EE5]'
                    : 'border-[#4FD8BD]/40 bg-[#4FD8BD]/10 text-[#4FD8BD]'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5 space-y-2 border-t border-[#273345]/70 pt-4">
            <AnimatePresence initial={false}>
              {entries.map((entry) => (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 18 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 font-body text-[12px] text-[#ADBBCD]"
                >
                  <span className="truncate pr-4">{entry.label}</span>
                  <span className="shrink-0 text-[#7D8CA1]">− {fmtDZD(entry.amount)}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 14. Bandeau défilant + clôture + pied de page                      */
/* ------------------------------------------------------------------ */

function ClosingSection() {
  const reduce = useReducedMotion();

  return (
    <>
      <div className="relative overflow-hidden border-y border-[#273345]/70 py-4">
        <motion.div
          className="flex w-max gap-10"
          animate={reduce ? {} : { x: ['0%', '-50%'] }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-10">
              {TICKER.map((word) => (
                <span
                  key={word + copy}
                  className="flex items-center gap-10 font-heading text-[10px] uppercase tracking-[0.3em] text-[#7D8CA1]"
                >
                  {word}
                  <span className="text-[#4FD8BD]/60">·</span>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      <section className="relative mx-auto w-full max-w-6xl px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 1, ease: EASE_OUT }}
          className="relative overflow-hidden rounded-[32px] border border-[#273345] bg-[#111927]/60 px-6 py-16 text-center backdrop-blur-xl sm:px-16"
        >
          <motion.div
            className="pointer-events-none absolute -inset-24"
            style={{ background: 'radial-gradient(circle at 50% 0%, hsl(168 64% 58% / 0.18), transparent 62%)' }}
            animate={reduce ? {} : { opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative">
            <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-[#4FD8BD]/80">Prêt à commencer</p>
            <h2 className="mx-auto mt-5 max-w-2xl font-heading text-3xl leading-tight text-[#F8FAFC] sm:text-[2.6rem]">
              Reprenez la main sur <span className="font-display italic text-[#4FD8BD]">chaque dinar</span>
            </h2>
            <p className="mx-auto mt-5 max-w-lg font-body text-sm leading-relaxed text-[#ADBBCD]">
              Ouvrez le prototype et manipulez un registre complet : ajoutez, corrigez, supprimez — le solde se
              recalcule à chaque geste.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href={APP_URL}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#4FD8BD] px-8 py-4 font-heading text-sm font-medium text-[#080D17] transition-colors duration-300 hover:bg-[#80E0EA]"
              >
                <span className="relative z-10">Ouvrir l'application</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                <span
                  className="absolute inset-0 -translate-x-full transition-transform duration-700 group-hover:translate-x-full"
                  style={{ background: 'linear-gradient(100deg, transparent, hsl(210 40% 98% / 0.6), transparent)' }}
                />
              </a>
              <a
                href="#fonctionnalites"
                className="rounded-full border border-[#273345] px-8 py-4 font-heading text-sm text-[#ADBBCD] transition-colors duration-300 hover:border-[#4FD8BD]/50 hover:text-[#F8FAFC]"
              >
                Revoir les fonctionnalités
              </a>
            </div>
          </div>
        </motion.div>

        <footer className="mt-16 flex flex-col items-center justify-between gap-6 border-t border-[#273345]/60 pt-8 sm:flex-row">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#4FD8BD]/40 bg-[#4FD8BD]/10 font-heading text-[10px] text-[#4FD8BD]">
              SB
            </span>
            <span className="font-heading text-xs tracking-wide text-[#ADBBCD]">SmartBudget · 2026</span>
          </div>
          <div className="flex items-center gap-6 font-body text-[11px] text-[#7D8CA1]">
            <a href="#fonctionnalites" className="transition-colors hover:text-[#F8FAFC]">
              Fonctionnalités
            </a>
            <a href="#principe" className="transition-colors hover:text-[#F8FAFC]">
              Principe
            </a>
            <a href="#essai" className="transition-colors hover:text-[#F8FAFC]">
              Démonstration
            </a>
          </div>
          <p className="font-body text-[10px] text-[#7D8CA1]">Données de démonstration fictives</p>
        </footer>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 15. Page complète                                                  */
/* ------------------------------------------------------------------ */

export default function LandingSingle() {
  const reduce = useReducedMotion();
  const [showIntro, setShowIntro] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const seen = window.sessionStorage.getItem(INTRO_KEY) === '1';
    if (reduce || seen) {
      setExiting(true);
      return;
    }
    setShowIntro(true);
  }, [reduce]);

  useEffect(() => {
    if (!showIntro) return undefined;
    const leave = setTimeout(() => setExiting(true), 2000);
    const close = setTimeout(() => {
      setShowIntro(false);
      window.sessionStorage.setItem(INTRO_KEY, '1');
    }, 2800);
    return () => {
      clearTimeout(leave);
      clearTimeout(close);
    };
  }, [showIntro]);

  useEffect(() => {
    document.body.style.overflow = showIntro ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [showIntro]);

  const skipIntro = () => {
    setExiting(true);
    window.sessionStorage.setItem(INTRO_KEY, '1');
    setTimeout(() => setShowIntro(false), 520);
  };

  const start = exiting;

  return (
    <div className="relative min-h-screen bg-[#080D17] text-[#ADBBCD]">
      <FontStyles />
      <AmbientLayer />
      {showIntro && <IntroOverlay exiting={exiting} onSkip={skipIntro} />}
      <div className="relative z-10">
        <LandingNav start={start} />
        <main>
          <Hero start={start} />
          <FeatureCards />
          <ChartSection />
          <PillarsSection />
          <SandboxSection />
          <ClosingSection />
        </main>
      </div>
    </div>
  );
}