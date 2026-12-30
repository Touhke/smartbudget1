import { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';

/* Lit le bilan enregistré d'une période. L'IA n'est appelée que par generate(). */
export default function useSmartReport({ start, end }, { userId, today, version }) {
  const key = `${start}_${end}`;
  const [state, setState] = useState({ key: '', report: null });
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
      if (current.current === key) setState({ key, report: page.items?.[0] || null });
    }).catch(() => {
      if (current.current === key) {
        setState({ key, report: null });
        setError('Le bilan enregistré n’a pas pu être chargé. Vous pouvez réessayer de le générer.');
      }
    });
  }, [userId, start, end, key]);

  const generate = async () => {
    if (busy.current) return;
    busy.current = true;
    setGenerating(true);
    setError('');
    setEmpty(false);
    try {
      const { data } = await base44.functions.invoke('generateReport', { start, end, today });
      if (current.current !== key) return;
      if (data.empty) setEmpty(true);
      else setState({ key, report: data.report });
    } catch (e) {
      if (current.current === key) setError(e.response?.data?.error || 'Le bilan n’a pas pu être généré. Vérifiez votre connexion et réessayez.');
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
    stale: Boolean(report) && report.data_version !== version,
    generating,
    error,
    empty,
    generate,
    remove,
  };
}