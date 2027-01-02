// Appel au modèle, contrôle des montants cités et limites d'utilisation.

export const makeModel = (base44) => async (prompt, schema, { timeoutMs = 45000 } = {}) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('AI timeout')), timeoutMs);
  });
  try {
    return await Promise.race([
      base44.asServiceRole.integrations.Core.InvokeLLM({ prompt, response_json_schema: schema }),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
};

const NUMBER = '(\\d{1,3}(?:[ \\u00a0\\u202f,.]\\d{3})+|\\d+)([.,]\\d{1,2})?';
const AFTER = new RegExp(`${NUMBER}[ \\u00a0\\u202f]?(?:DA|DZD|dinars?|%|mois|months?)(?![a-zà-ÿ])`, 'gi');
const BEFORE = new RegExp(`(?:DA|DZD)[ \\u00a0\\u202f]${NUMBER}`, 'g');
const read = (m) => Number(m[1].replace(/\D/g, '') + (m[2] ? m[2].replace(',', '.') : ''));

function collect(value, out) {
  if (typeof value === 'number') out.push(Math.abs(value));
  else if (typeof value === 'string') for (const m of value.matchAll(new RegExp(NUMBER, 'g'))) out.push(read(m));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collect(v, out));
}

// Vrai si chaque montant, pourcentage ou nombre de mois du texte figure dans les données calculées.
export function isGrounded(text, ...sources) {
  const allowed = [];
  sources.forEach((s) => collect(s, allowed));
  const cited = [...text.matchAll(AFTER), ...(/\bDA \d/.test(text) && !/\d DA\b/.test(text) ? text.matchAll(BEFORE) : [])].map(read);
  return cited.every((n) => allowed.some((a) => Math.abs(a - n) <= 0.51));
}

const LOCK_MS = 90000;
const time = (r) => Date.parse(/Z|[+-]\d\d:?\d\d$/.test(r.created_date) ? r.created_date : `${r.created_date}Z`);

// Réserve une utilisation avant l'appel : bloque les doubles clics et les dépassements de quota.
export async function reserveUsage(base44, { userId, kind, key, limit, language = 'fr' }) {
  const usage = base44.asServiceRole.entities.AiUsage;
  const day = new Date().toISOString().slice(0, 10);
  const mine = await usage.create({ user_id: userId, kind, key, day, status: 'pending' });
  const { items } = await usage.filter({ user_id: userId, kind, day }, { sort: 'created_date', limit: 200 });
  const ordered = items.sort((a, b) => time(a) - time(b) || (a.id < b.id ? -1 : 1));
  const rank = ordered.findIndex((r) => r.id === mine.id);
  const release = () => usage.delete(mine.id);

  const busy = ordered.slice(0, Math.max(0, rank)).some((r) => r.status === 'pending' && r.key === key && time(mine) - time(r) < LOCK_MS);
  if (busy) {
    await release();
    return { error: language === 'en' ? 'An identical request is already running.' : 'Une demande identique est déjà en cours.', status: 409 };
  }
  if (rank < 0 || rank >= limit) {
    await release();
    return {
      error: language === 'en' ? `Daily limit reached (${limit} per day). It resets tomorrow.` : `Limite quotidienne atteinte (${limit} par jour). Elle se réinitialise demain.`,
      status: 429,
    };
  }
  return { release, done: () => usage.update(mine.id, { status: 'done' }) };
}
