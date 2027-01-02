import { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { appText } from '@/lib/i18n';

/**
 * @typedef {{ title: string, text: string, target?: string }} SmartReportSuggestion
 * @typedef {{ id?: string, name: string, total: number, previous: number, delta: number, pct: number | null }} SmartReportChange
 * @typedef {{ start: string, end: string, label: string }} SmartReportPeriod
 * @typedef {{ income: number, expense: number, net: number, savings_in: number, savings_out?: number, count?: number, period: SmartReportPeriod, previous?: { label: string } | null, budgets?: Array<Record<string, unknown>>, goals?: Array<Record<string, unknown>>, changes?: SmartReportChange[] }} SmartReportFigures
 * @typedef {{ summary: string, changes?: string, suggestions: SmartReportSuggestion[] }} SmartReportNarrative
 * @typedef {{ id: string, start: string, end: string, language?: string, generated_at: string, data_version?: string, ai_used?: boolean, figures: SmartReportFigures, narrative: SmartReportNarrative }} SmartReport
 * @typedef {{ key: string, report: SmartReport | null }} SmartReportState
 * @param {{ start: string, end: string }} range
 * @param {{ userId: string, today: string, version: string, language?: string }} finance
 * @returns {{ report: SmartReport | null, loading: boolean, stale: boolean, generating: boolean, error: string, empty: boolean, generate: () => Promise<void>, remove: () => Promise<void> }}
 */
/* Lit le bilan enregistré d'une période. L'IA n'est appelée que par generate(). */
export default function useSmartReport({ start, end }, { userId, today, version, language = 'fr' }) {
  const key = `${start}_${end}_${language}`;
  const [state, setState] = useState(/** @type {SmartReportState} */ ({ key: '', report: null }));
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [empty, setEmpty] = useState(false);
  const busy = useRef(false);
  const current = useRef(key);
  current.current = key;

  useEffect(() => {
    if (!userId) return;
    setError('');
    setEmpty(false);
    base44.entities.SmartReport.filter({ created_by_id: userId, start, end }, { sort: '-generated_at', limit: 1 }).then((page) => {
      if (current.current === key) {
        const saved = page.items?.[0] || null;
        const report = saved ? { ...saved, language: saved.language || saved.narrative?.language || 'fr' } : null;
        setState({ key, report });
      }
    }).catch(() => {
      if (current.current === key) {
        setState({ key, report: null });
        setError(appText('Le bilan enregistré n’a pas pu être chargé. Vous pouvez réessayer de le générer.', language));
      }
    });
  }, [userId, start, end, language, key]);

  const generate = async () => {
    if (busy.current) return;
    busy.current = true;
    setGenerating(true);
    setError('');
    setEmpty(false);
    try {
      const { data } = await base44.functions.invoke('generateReport', { start, end, today, language });
      if (current.current !== key) return;
      if (data?.empty) {
        setState({ key, report: null });
        setEmpty(true);
      } else if (data?.report?.figures && data?.report?.narrative) {
        setState({ key, report: data.report });
      } else {
        throw new Error('Le service a renvoyé un bilan incomplet.');
      }
    } catch (e) {
      if (current.current === key) {
        const serverError = e.response?.data?.error;
        setError(serverError ? appText(serverError, language) : appText('Le bilan n’a pas pu être généré. Vérifiez votre connexion et réessayez.', language));
      }
    } finally {
      busy.current = false;
      setGenerating(false);
    }
  };

  const remove = async () => {
    await base44.entities.SmartReport.delete(state.report.id);
    setState({ key, report: null });
  };

  const report = state.key === key ? state.report : null;
  return {
    report,
    loading: state.key !== key,
    stale: Boolean(report) && (report.data_version !== version || report.language !== language),
    generating,
    error,
    empty,
    generate,
    remove,
  };
}
