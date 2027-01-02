import React, { useState } from 'react';
import { ArrowUp, LoaderCircle } from 'lucide-react';
import { useAppText } from '@/lib/i18n';

export default function ChatComposer({ onSend, busy }) {
  const t = useAppText();
  const [text, setText] = useState('');

  const send = async () => {
    const question = text.trim();
    if (!question || busy) return;
    setText('');
    const sent = await onSend(question);
    if (!sent) setText((current) => current || question);
  };

  return (
    <div className="border-t border-paper-line bg-paper-soft p-3 sm:px-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex items-end gap-2"
      >
        <label htmlFor="assistant-question" className="sr-only">
          {t('Votre question')}
        </label>
        <textarea
          id="assistant-question"
          rows={1}
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={t('Posez votre question')}
          className="max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-paper-line bg-paper px-3.5 py-2.5 font-body text-base text-ink outline-none transition-[border-color,box-shadow] duration-150 [field-sizing:content] placeholder:text-ink-faint focus:border-brand/60 focus:ring-2 focus:ring-brand/20 sm:text-[14px]"
        />
        <button
          type="submit"
          disabled={busy || !text.trim()}
          aria-label={t('Envoyer la question')}
          aria-busy={busy}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-graphite outline-none transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowUp className="h-4 w-4" aria-hidden="true" />}
        </button>
      </form>
      <p className="mt-1.5 px-1 font-body text-[10px] text-ink-faint">{t('Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne')}</p>
    </div>
  );
}
