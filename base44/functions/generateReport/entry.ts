import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { makeModel, reserveUsage } from '../../shared/ai.ts';
import { dataVersion, daysBetween, isDate, loadLedger, readToday } from '../../shared/ledger.ts';
import { buildFigures, writeNarrative } from '../../shared/report.ts';

const DAILY_REPORTS = 8;

export default async function (req) {
  let language = req.headers.get('x-app-language') === 'en' ? 'en' : 'fr';
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => ([401, 403].includes(e.status) ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Connexion requise.' }, { status: 401 });

    const { start, end, today: localDay, language: requestedLanguage } = await req.json().catch(() => ({}));
    language = requestedLanguage === 'en' ? 'en' : 'fr';
    if (!isDate(start) || !isDate(end) || start > end || daysBetween(start, end) > 370) {
      return Response.json({ error: language === 'en' ? 'Choose a valid period of up to one year.' : 'Choisissez une période valide, d’un an au maximum.' }, { status: 400 });
    }

    const today = readToday(localDay);
    const ledger = await loadLedger(base44, user.id);
    const figures = buildFigures(ledger, { start, end }, today, language);
    if (!figures.count) return Response.json({ empty: true });

    const version = dataVersion(ledger);
    // `language` is nested in narrative for compatibility with deployed schemas
    // that predate the top-level field.
    const { items } = await base44.entities.SmartReport.filter({ created_by_id: user.id, start, end }, { sort: '-generated_at', limit: 1 });
    const existing = items[0];
    // Données inchangées : on rend le bilan enregistré, sans nouvel appel IA.
    if (existing?.ai_used && existing.data_version === version && (existing.as_of === today || existing.as_of > end)) {
      return Response.json({ report: existing, cached: true });
    }

    const slot = await reserveUsage(base44, { userId: user.id, kind: 'report', key: `${start}_${end}`, limit: DAILY_REPORTS, language });
    if (slot.error) return Response.json({ error: slot.error }, { status: slot.status });

    try {
      const { aiUsed, narrative } = await writeNarrative(figures, makeModel(base44), language);
      const data = { start, end, as_of: today, generated_at: new Date().toISOString(), data_version: version, ai_used: aiUsed, figures, narrative: { ...narrative, language } };
      const report = existing ? await base44.entities.SmartReport.update(existing.id, data) : await base44.entities.SmartReport.create(data);
      await (aiUsed ? slot.done() : slot.release());
      return Response.json({ report: { ...report, language } });
    } catch (error) {
      await slot.release();
      throw error;
    }
  } catch (error) {
    console.error('generateReport', error.message);
    return Response.json({ error: language === 'en' ? 'The report could not be generated. Please try again shortly.' : 'Le bilan n’a pas pu être généré. Réessayez dans un instant.' }, { status: 500 });
  }
}
