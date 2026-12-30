import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const LANGUAGES = [
  { code: 'fr', label: 'FR', name: 'Français' },
  { code: 'en', label: 'EN', name: 'English' },
];

const STORAGE_KEY = 'sb_lang';

const VALUES = {
  balance: 32300,
  savings: 56500,
  patrimoine: 88800,
  lastOp: 2400,
  ringPct: 45,
};

const fr = {
  values: VALUES,
  nav: {
    links: [
      { href: '#fonctionnalites', label: 'Fonctionnalités' },
      { href: '#analyse', label: 'Analyse' },
      { href: '#principe', label: 'Principe' },
      { href: '#essai', label: 'Essayer' },
    ],
    app: "Ouvrir l'app",
    signIn: 'Sign in',
    signUp: 'Sign up',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    language: 'Langue',
  },
  intro: {
    tagline: "Chaque montant recalculé depuis l'historique. Un solde qui ne se contredit jamais.",
    skip: "Passer l'introduction",
  },
  hero: {
    eyebrow: 'Gestion financière · Dinar algérien',
    title1: 'Votre argent,',
    title2: 'enfin',
    accent: 'lisible',
    body: "Revenus, dépenses, budgets et épargne dans un registre unique. Chaque montant est recalculé depuis l'historique : le solde disponible et l'épargne réservée ne se contredisent jamais.",
    cta: "Ouvrir l'application",
    ctaSecondary: 'Voir les analyses',
    note: 'Vos données restent liées à votre compte',
    scroll: 'Défiler',
  },
  balance: {
    available: 'Solde disponible',
    recomputed: 'Recalculé depuis 12 opérations · 23 oct. 2026',
    savings: 'Épargne réservée',
    goalsCount: '3 objectifs en cours',
    patrimoine: 'Patrimoine suivi',
    variation: '+4,2 % sur 30 jours',
    hint: "Survolez la carte : elle s'incline et révèle la dernière opération",
    lastOp: 'Courses et repas',
    categories: [
      { label: 'Logement', amount: 12000 },
      { label: 'Alimentation', amount: 9400 },
      { label: 'Loisirs', amount: 3200 },
    ],
  },
  features: {
    eyebrow: 'Fonctionnalités',
    title: 'Quatre gestes,',
    accent: 'et tout est clair',
    body: "Survolez les cartes, puis ouvrez-en une pour voir le détail. Chaque comportement répond à une règle financière précise.",
    open: 'Voir le détail',
    close: 'Refermer',
    items: [
      {
        id: 'registre',
        title: 'Un registre unique',
        text: "Revenus, dépenses et transferts d'épargne : une seule chronologie, jamais de copie divergente.",
        points: [
          'Chaque écriture conserve sa date, sa catégorie et son moyen de paiement.',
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
      {
        id: 'assistant',
        title: 'Une assistance IA pour vos finances',
        text: 'Posez vos questions sur les dépenses, les budgets ou vos objectifs et obtenez une réponse de l’assistant IA, reliée à vos données.',
        points: [
          'Les montants sont calculés depuis vos opérations et vos périodes choisies.',
          'L’assistant consulte vos données sans modifier vos transactions ni vos budgets.',
          'Les libellés de vos opérations et vos identifiants ne sont pas transmis à l’IA.',
        ],
      },
    ],
  },
  chart: {
    eyebrow: 'Analyse',
    title: 'Six mois,',
    accent: "tracés d'un trait",
    months: ['mai', 'juin', 'juil.', 'août', 'sept.', 'oct.'],
    legendExpense: 'Dépenses réelles',
    legendIncome: 'Revenus',
    legendNote: 'Transferts internes exclus',
    stats: [
      { key: 'income', label: 'Revenus d’octobre', hint: '+8 % sur six mois', value: 37000 },
      { key: 'expense', label: 'Dépenses d’octobre', hint: '−29 % sur six mois', value: 21250 },
      { key: 'savings', label: 'Épargne réservée', hint: '3 objectifs alimentés', value: 56500 },
    ],
  },
  pillars: {
    eyebrow: 'Principe',
    title: 'Trois règles qui',
    accent: 'tiennent tout debout',
    body: "Aucun chiffre affiché n'est saisi à la main : tout descend de l'historique.",
    items: [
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
    ],
  },
  visual: {
    flows: 'Flux récents',
    sixMonths: '6 mois',
    recomputedBalance: 'Solde recalculé',
    gaugeNote: 'Repère indicatif',
    neverBlocking: 'jamais bloquant',
    savings: 'Épargne réservée',
    goalsNamed: '3 objectifs nommés',
    target: 'Ordinateur portable',
    targetNote: 'Objectif financé par transferts',
  },
  sandbox: {
    eyebrow: 'Essayer',
    title: 'Une seule règle',
    accent: 'bloque',
    title2: 'une dépense',
    body: "Le solde disponible. Tout le reste alerte, informe, signale — mais ne vous empêche jamais rien. Testez : enregistrez une dépense valide, puis tentez de dépasser le solde.",
    reset: 'Recommencer',
    available: 'Solde disponible',
    opsCount: '{n} opérations · 23 oct.',
    amountLabel: 'Montant (DA)',
    descLabel: 'Description',
    descPlaceholder: 'Ex. Taxi vers le campus',
    submit: 'Enregistrer la dépense',
    invalid: 'Saisissez un montant supérieur à zéro.',
    refused: 'Refusé : {amount} dépasse le solde disponible de {balance}.',
    success: 'Dépense enregistrée : {amount} déduits du solde disponible.',
    defaultLabel: 'Dépense ponctuelle',
    entries: ['Courses et repas', 'Abonnement transport', 'Internet et mobile'],
  },
  closing: {
    eyebrow: 'Prêt à commencer',
    title: 'Reprenez la main sur',
    accent: 'chaque dinar',
    body: 'Notez vos opérations, fixez vos budgets, suivez vos projets : le solde se recalcule à chaque geste.',
    cta: "Ouvrir l'application",
    secondary: 'Revoir les fonctionnalités',
    ticker: [
      'Registre unifié',
      'Budgets souples',
      'Épargne affectée',
      'Bilans par période',
      'Conseils',
      'Solde recalculé',
      'Dinar algérien',
    ],
    footerTagline: 'SmartBudget · 2026',
    footerIntro: 'Un seul registre pour vos revenus, vos dépenses, vos budgets et votre épargne — recalculé à chaque geste.',
    footerLinks: [
      { href: '#fonctionnalites', label: 'Fonctionnalités' },
      { href: '#principe', label: 'Principe' },
      { href: '#essai', label: 'Essayer' },
    ],
    footerNote: 'Montants en dinars algériens',
  },
};

const en = {
  values: VALUES,
  nav: {
    links: [
      { href: '#fonctionnalites', label: 'Features' },
      { href: '#analyse', label: 'Analytics' },
      { href: '#principe', label: 'Principles' },
      { href: '#essai', label: 'Try it' },
    ],
    app: 'Open the app',
    signIn: 'Sign in',
    signUp: 'Sign up',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    language: 'Language',
  },
  intro: {
    tagline: 'Every amount recalculated from history. A balance that never contradicts itself.',
    skip: 'Skip intro',
  },
  hero: {
    eyebrow: 'Personal finance · Algerian dinar',
    title1: 'Your money,',
    title2: 'finally',
    accent: 'legible',
    body: 'Income, spending, budgets and savings in a single ledger. Every amount is recalculated from history: the available balance and the reserved savings never contradict each other.',
    cta: 'Open the app',
    ctaSecondary: 'See the analytics',
    note: 'Your data stays tied to your account',
    scroll: 'Scroll',
  },
  balance: {
    available: 'Available balance',
    recomputed: 'Recalculated from 12 entries · Oct 23, 2026',
    savings: 'Reserved savings',
    goalsCount: '3 goals in progress',
    patrimoine: 'Tracked net worth',
    variation: '+4.2% over 30 days',
    hint: 'Hover the card: it tilts and reveals the latest entry',
    lastOp: 'Groceries and meals',
    categories: [
      { label: 'Housing', amount: 12000 },
      { label: 'Food', amount: 9400 },
      { label: 'Leisure', amount: 3200 },
    ],
  },
  features: {
    eyebrow: 'Features',
    title: 'Four gestures,',
    accent: 'and everything is clear',
    body: 'Hover the cards, then open one to see the details. Every behaviour follows a precise financial rule.',
    open: 'See details',
    close: 'Close',
    items: [
      {
        id: 'registre',
        title: 'A single ledger',
        text: 'Income, spending and savings transfers: one timeline, never a diverging copy.',
        points: [
          'Every entry keeps its date, category and payment method.',
          'Filters and sorting apply to the stored history, never to a copy.',
        ],
      },
      {
        id: 'budgets',
        title: 'Flexible budgets',
        text: 'Monthly markers per category that warn without ever blocking a spend.',
        points: [
          'An exceeded budget stays visible, it blocks no entry.',
          'Budgets are optional: none is imposed at the start.',
        ],
      },
      {
        id: 'epargne',
        title: 'Earmarked savings',
        text: 'Every transfer joins a named goal. Reserved savings are never confused with the balance.',
        points: [
          'A withdrawal from savings stays attached to its goal.',
          'The available balance and the savings can never contradict each other.',
        ],
      },
      {
        id: 'assistant',
        title: 'AI assistance for your finances',
        text: 'Ask about spending, budgets or savings goals and get answers from an AI assistant grounded in your own data.',
        points: [
          'Amounts are calculated from your transactions and selected periods.',
          'The assistant can read your data but cannot change transactions or budgets.',
          'Transaction labels and account identifiers are not sent to the AI.',
        ],
      },
    ],
  },
  chart: {
    eyebrow: 'Analytics',
    title: 'Six months,',
    accent: 'drawn in one stroke',
    months: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    legendExpense: 'Actual spending',
    legendIncome: 'Income',
    legendNote: 'Internal transfers excluded',
    stats: [
      { key: 'income', label: 'October income', hint: '+8% over six months', value: 37000 },
      { key: 'expense', label: 'October spending', hint: '−29% over six months', value: 21250 },
      { key: 'savings', label: 'Reserved savings', hint: '3 funded goals', value: 56500 },
    ],
  },
  pillars: {
    eyebrow: 'Principles',
    title: 'Three rules that',
    accent: 'hold it all together',
    body: 'No displayed figure is typed by hand: everything descends from history.',
    items: [
      {
        id: 'solde',
        kind: 'ledger',
        label: 'Rule 01',
        title: 'A balance that never lies',
        text: 'The available balance is not a number stored and then corrected by hand: it is recalculated from the complete history of entries, from the first dinar to the last.',
        note: 'Balance = opening + income − spending − transfers to savings',
      },
      {
        id: 'budgets',
        kind: 'gauge',
        label: 'Rule 02',
        title: 'Warn, never forbid',
        text: 'An exceeded budget becomes a visual signal, not a wall. You know where you stand and you still decide: no legitimate spend should be blocked by an indicative marker.',
        note: 'Only the available balance truly limits a spend',
      },
      {
        id: 'epargne',
        kind: 'rings',
        label: 'Rule 03',
        title: 'Every saved dinar has a name',
        text: "A transfer to savings leaves the available balance and joins a precise goal. A spend funded by savings never touches another goal's money.",
        note: 'Reserved savings = sum of the funded goals',
      },
    ],
  },
  visual: {
    flows: 'Recent flow',
    sixMonths: '6 months',
    recomputedBalance: 'Recalculated balance',
    gaugeNote: 'Indicative marker',
    neverBlocking: 'never blocking',
    savings: 'Reserved savings',
    goalsNamed: '3 named goals',
    target: 'Laptop',
    targetNote: 'Goal funded by transfers',
  },
  sandbox: {
    eyebrow: 'Try it',
    title: 'One single rule',
    accent: 'blocks',
    title2: 'a spend',
    body: 'The available balance. Everything else warns, informs, flags — but never stops you. Try it: record a valid spend, then attempt to exceed the balance.',
    reset: 'Start over',
    available: 'Available balance',
    opsCount: '{n} entries · Oct 23',
    amountLabel: 'Amount (DA)',
    descLabel: 'Description',
    descPlaceholder: 'e.g. Taxi to campus',
    submit: 'Record the spend',
    invalid: 'Enter an amount greater than zero.',
    refused: 'Refused: {amount} exceeds the available balance of {balance}.',
    success: 'Spend recorded: {amount} deducted from the available balance.',
    defaultLabel: 'One-off spend',
    entries: ['Groceries and meals', 'Transport pass', 'Internet and mobile'],
  },
  closing: {
    eyebrow: 'Ready to start',
    title: 'Take back control of',
    accent: 'every dinar',
    body: 'Record your transactions, set your budgets, follow your projects: the balance is recalculated at every move.',
    cta: 'Open the app',
    secondary: 'Review the features',
    ticker: [
      'Unified ledger',
      'Flexible budgets',
      'Earmarked savings',
      'Period reports',
      'Guidance',
      'Recalculated balance',
      'Algerian dinar',
    ],
    footerTagline: 'SmartBudget · 2026',
    footerIntro: 'One ledger for your income, spending, budgets and savings — recalculated at every move.',
    footerLinks: [
      { href: '#fonctionnalites', label: 'Features' },
      { href: '#principe', label: 'Principles' },
      { href: '#essai', label: 'Try it' },
    ],
    footerNote: 'Amounts in Algerian dinars',
  },
};

export const dictionaries = { fr, en };

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => {
    if (typeof window === 'undefined') return 'fr';
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'en' || stored === 'fr' ? stored : 'fr';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang: () => setLang((current) => (current === 'fr' ? 'en' : 'fr')),
      t: dictionaries[lang],
    }),
    [lang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within I18nProvider');
  return context;
}

export const interpolate = (template, vars = {}) =>
  String(template).replace(/\{(\w+)\}/g, (_, key) => (vars[key] === undefined ? '' : vars[key]));