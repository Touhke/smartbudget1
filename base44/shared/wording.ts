import { isFullMonths, monthsIn } from './ledger.ts';

const FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export const money = (n, lang = 'fr') => {
  const digits = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '\u00a0');
  return `${n < 0 ? '-' : ''}${digits}\u00a0DA`;
};

// « 2250 DA » écrit par le modèle devient « 2 250 DA », sans coupure en fin de ligne.
export const tidyAmounts = (text, lang = 'fr') =>
  text
    .trim()
    .replace(/(?<![\d,.])\d{4,}(?=[ \u00a0\u202f]?DA)/g, (n) => n.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '\u00a0'))
    .replace(/(\d)[ \u202f](?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(/(\d)[ \u202f](?=DA\b|%)/g, '$1\u00a0');

export const monthName = (key, lang = 'fr') => {
  const [y, m] = key.split('-').map(Number);
  return `${(lang === 'en' ? EN : FR)[m - 1]} ${y}`;
};

export const dateName = (iso, lang = 'fr') => {
  const day = Number(iso.slice(8));
  return `${day === 1 && lang === 'fr' ? '1er' : day} ${monthName(iso.slice(0, 7), lang)}`;
};

export function rangeName(range, lang = 'fr') {
  const months = monthsIn(range);
  if (isFullMonths(range) && months.length === 1) return monthName(months[0], lang);
  if (range.start === range.end) return dateName(range.start, lang);
  return lang === 'en'
    ? `${dateName(range.start, lang)} to ${dateName(range.end, lang)}`
    : `du ${dateName(range.start)} au ${dateName(range.end)}`;
}