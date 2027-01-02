import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppText } from '@/lib/i18n';
import { brandButton } from './formStyles';

/* Fenêtre de formulaire partagée. onSubmit et onDelete renvoient un message en cas de refus. */
export default function FormDialog({ title, description, onClose, onSubmit, onDelete, submitLabel = 'Enregistrer', children }) {
  const t = useAppText();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (action) => {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      const refusal = await action();
      if (refusal) setError(refusal);
      else onClose();
    } catch {
      setError("L'enregistrement a échoué. Réessayez dans un instant.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-paper-line bg-paper-soft sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-[17px] tracking-tight text-ink">{t(title)}</DialogTitle>
          <DialogDescription className="font-body text-[12px] text-ink-muted">{t(description)}</DialogDescription>
        </DialogHeader>
        <form
          className="mt-2 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(onSubmit);
          }}
        >
          {children}
          {error && <p role="alert" className="font-body text-[12px] leading-relaxed text-negative">{t(error)}</p>}
          <div className="flex items-center justify-between gap-2 pt-1">
            {onDelete ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(onDelete)}
                className="rounded-lg px-2 py-2 font-body text-[12px] text-negative outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
              >
                {t('Supprimer')}
              </button>
            ) : (
              <span />
            )}
            <button type="submit" disabled={busy} className={brandButton}>
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {t(submitLabel)}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}