import { isoLocal, parseISO, toAmount } from './finance';

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Mots courants associés à la clé d'icône des catégories.
const KEYWORDS = {
  logement: ['loyer', 'electricite', 'sonelgaz', 'eau', 'gaz', 'maison'],
  alimentation: ['courses', 'restaurant', 'resto', 'cafe', 'pain', 'marche', 'pizza', 'dejeuner', 'diner', 'superette'],
  transport: ['taxi', 'yassir', 'essence', 'carburant', 'bus', 'metro', 'train', 'parking'],
  shopping: ['vetements', 'chaussures', 'habits', 'cadeau'],
  abonnements: ['netflix', 'spotify', 'internet', 'mobile', 'abonnement', 'telephone', 'flexy'],
  loisirs: ['cinema', 'sport', 'sortie', 'jeu', 'concert', 'livre'],
  sante: ['pharmacie', 'medecin', 'docteur', 'dentiste', 'medicaments'],
  salaire: ['salaire', 'prime', 'paie', 'bourse', 'freelance'],
};

function readDate(text, today) {
  const now = parseISO(today);
  const shift = (n) => isoLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const words = [
    [/\bavant[- ]hier\b/i, 2],
    [/\bhier\b/i, 1],
    [/\baujourd['’]hui\b/i, 0],
  ];
  for (const [re, n] of words) {
    if (re.test(text)) return { date: shift(n), rest: text.replace(re, ' ') };
  }

  const match = text.match(/\ble (\d{1,2})(?:\/(\d{1,2}))?(?![\d\s]*(?:da|k)\b)(?!\d)/i);
  if (match) {
    const day = Number(match[1]);
    const month = match[2] ? Number(match[2]) - 1 : now.getMonth();
    let d = new Date(now.getFullYear(), month, day);
    // Une date à venir désigne la dernière occurrence passée.
    if (isoLocal(d) > today) {
      d = match[2] ? new Date(now.getFullYear() - 1, month, day) : new Date(now.getFullYear(), month - 1, day);
    }
    if (d.getDate() === day) return { date: isoLocal(d), rest: text.replace(match[0], ' ') };
  }
  return { date: today, rest: text };
}

// « restaurant 1800 hier » devient une opération prête à valider.
export function parseQuickEntry(text, { categories, movements, today }) {
  const { date, rest } = readDate(text, today);
  const match = rest.match(/(\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)([.,]\d+)?\s*(k\b)?\s*(da\b|dzd\b|dinars?\b)?/i);
  const amount = match ? toAmount(match[1] + (match[2] || '')) * (match[3] ? 1000 : 1) : 0;
  const label = (match ? rest.replace(match[0], ' ') : rest).replace(/\s+/g, ' ').trim();
  const words = plain(label).split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const normalizedLabel = plain(label);

  const find = (test) => categories.find(test);
  // Priorité aux habitudes, puis au nom de la catégorie, puis aux mots courants.
  const habit = movements.find((m) => m.categoryId && label && plain(m.label) === plain(label));
  const category =
    (habit && find((c) => c.id === habit.categoryId)) ||
    find((c) => normalizedLabel.includes(plain(c.name))) ||
    find((c) => (KEYWORDS[c.icon] || []).some((k) => words.includes(k)));

  return {
    label: label ? label[0].toUpperCase() + label.slice(1) : '',
    amount,
    date,
    categoryId: category?.id || '',
  };
}