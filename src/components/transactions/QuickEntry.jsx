import React, { useMemo, useState } from 'react';
import { CornerDownLeft, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { findDuplicateMovement, fmtDate, fmtDZD, validateMovement } from '@/lib/finance';
import { parseQuickEntry } from '@/lib/quickEntry';
import { useAppText } from '@/lib/i18n';
import PotentialDuplicate from './PotentialDuplicate';

/* Une phrase suffit : montant, date et catégorie sont reconnus pendant la saisie. */
export default function QuickEntry({ movements, categories, today, onSaved }) {
  const { toast } = useToast();
  const t = useAppText();
  const [text, setText] = useState('');
  const [picked, setPicked] = useState(null);
  const [error, setError] = useState('');
  const [duplicate, setDuplicate] = useState(null);
  const [saving, setSaving] = useState(false);

  const entry = useMemo(() => parseQuickEntry(text, { categories, movements, today }), [text, categories, movements, today]);
  const categoryId = picked ?? entry.categoryId;
  const category = categories.find((c) => c.id === categoryId);

  const submit = async (e, allowDuplicate = false) => {
    e?.preventDefault?.();
    if (saving) return;
    const draft = {
      label: entry.label || category?.name,
      amount: entry.amount,
      date: entry.date,
      type: category?.kind === 'income' ? 'income' : 'expense',
      source: 'account',
      categoryId,
    };
    const check = validateMovement(movements, 0, draft);
    if (!check.ok) {
      setError(t(check.reason));
      return;
    }
    const possibleDuplicate = findDuplicateMovement(movements, draft);
    if (possibleDuplicate && !allowDuplicate) {
      setDuplicate(possibleDuplicate);
      return;
    }
    setDuplicate(null);
    setError('');
    setSaving(true);
    try {
      await base44.functions.invoke('createMovement', draft);
      await onSaved();
      toast({ title: t('Opération enregistrée'), description: t('{label}, {amount}, le {date}', { label: draft.label, amount: fmtDZD(draft.amount), date: fmtDate(draft.date) }) });
      setText('');
      setPicked(null);
    } catch {
      setError(t("L'enregistrement a échoué. Réessayez dans un instant."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="sb-hover-card rounded-2xl border border-graphite bg-graphite p-4 sm:p-5">
      <label htmlFor="quick-entry" className="font-heading text-[14px] font-semibold text-ondark">
        {t('Écrivez votre dépense comme vous la diriez')}
      </label>
      <div className="mt-3 flex items-center gap-2 border-b-2 border-graphite-line pb-2 transition-colors focus-within:border-brand">
        <input
          id="quick-entry"
          value={text}
          autoComplete="off"
          onChange={(e) => {
            setText(e.target.value);
            setPicked(null);
            setDuplicate(null);
            setError('');
          }}
          placeholder={t('restaurant 1800 hier')}
          className="min-w-0 flex-1 bg-transparent font-heading text-[1.15rem] text-ondark outline-none placeholder:text-ondark-faint sm:text-[1.4rem]"
        />
        <button
          type="submit"
          disabled={saving || !text.trim()}
          aria-label={t("Enregistrer l'opération")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand text-graphite outline-none transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-ondark disabled:opacity-40"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CornerDownLeft className="h-4 w-4" />}
        </button>
      </div>

      {text.trim() ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-body text-[12px] text-ondark-muted">
          <span className={entry.amount > 0 ? 'text-ondark' : ''}>{entry.amount > 0 ? fmtDZD(entry.amount) : t('Montant ?')}</span>
          <span>{fmtDate(entry.date)}</span>
          <select
            aria-label={t('Catégorie')}
            value={categoryId}
            onChange={(e) => { setPicked(e.target.value); setDuplicate(null); }}
            className="rounded-md border border-graphite-line bg-graphite-soft px-2 py-1 text-ondark outline-none focus:border-brand"
          >
            <option value="">{t('Catégorie ?')}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      ) : (
        <p className="mt-3 font-body text-[12px] text-ondark-muted">{t('Aussi : « essence 3000 le 12 », « salaire 75k ».')}</p>
      )}
      <PotentialDuplicate movement={duplicate} onContinue={() => submit(null, true)} onCancel={() => setDuplicate(null)} />
      {error && <p role="alert" className="mt-2 font-body text-[12px] text-negative-soft">{error}</p>}
    </form>
  );
}
