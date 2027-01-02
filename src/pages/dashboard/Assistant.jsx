import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, ChevronDown, History, LockKeyhole, Plus, ShieldCheck } from 'lucide-react';
import PageHeader from '@/components/dash/PageHeader';
import { lineButton } from '@/components/dash/formStyles';
import ChatThread from '@/components/assistant/ChatThread';
import ChatComposer from '@/components/assistant/ChatComposer';
import ChatHistory from '@/components/assistant/ChatHistory';
import useAssistant from '@/hooks/useAssistant';
import useViewportHeight from '@/hooks/useViewportHeight';
import { useAppText, useI18n } from '@/lib/i18n';

export default function Assistant() {
  const { finance } = useOutletContext();
  const t = useAppText();
  const { lang } = useI18n();
  const { chats, chatId, messages, pending, error, loading, ask, open, remove, removeAll } = useAssistant({
    userId: finance.userId,
    today: finance.today,
    month: finance.selectedMonth,
    language: lang,
  });
  const [showHistory, setShowHistory] = useState(false);
  const height = useViewportHeight();
  const compact = window.innerWidth < 640;
  const chatHeight = Math.max(compact ? 360 : 430, height - (compact ? 345 : 305));

  const history = (
    <ChatHistory
      chats={chats}
      chatId={chatId}
      onOpen={(id) => {
        open(id);
        setShowHistory(false);
      }}
      onRemove={remove}
      onRemoveAll={removeAll}
    />
  );

  return (
    <div className="space-y-4">
      <PageHeader title={t('Assistant SmartBudget')} subtitle={t('Il analyse vos opérations, budgets et objectifs pour la période choisie, sans jamais les modifier.')}>
        <button type="button" onClick={() => setShowHistory((v) => !v)} aria-expanded={showHistory} className={`${lineButton} xl:hidden`}>
          <History className="h-3.5 w-3.5" aria-hidden="true" />
          {t('Historique')}
        </button>
        <button type="button" onClick={() => open('')} disabled={Boolean(pending) || loading} className={lineButton}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {t('Nouvelle discussion')}
        </button>
      </PageHeader>

      <section className="grid gap-2 sm:grid-cols-2" aria-label={t('Capacités de l’assistant')}>
        <div className="flex items-start gap-2.5 rounded-xl border border-positive/15 bg-positive/5 px-3.5 py-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-[11px] font-semibold text-ink">{t('Ce que l’IA peut faire')}</h2>
            <p className="mt-1 font-body text-[11px] leading-relaxed text-ink-muted">{t('Analyser vos dépenses, comparer des périodes et estimer l’avancement de vos objectifs à partir des chiffres de votre compte.')}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5 rounded-xl border border-paper-line bg-paper-soft px-3.5 py-3">
          <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
          <div>
            <h2 className="font-heading text-[11px] font-semibold text-ink">{t('Ce que l’IA ne peut pas faire')}</h2>
            <p className="mt-1 font-body text-[11px] leading-relaxed text-ink-muted">{t('Elle ne crée ni ne modifie d’opérations, ne déplace pas d’argent et ne consulte pas les données d’autres comptes.')}</p>
          </div>
        </div>
      </section>

      {showHistory && <div className="rounded-2xl border border-paper-line bg-paper-soft p-3 shadow-sm xl:hidden">{history}</div>}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_240px]">
        <section
          aria-label={t('Conversation')}
          className="flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-paper-soft shadow-[0_8px_28px_-26px_rgba(23,23,23,0.42)]"
          style={{ height: chatHeight }}
        >
          {loading ? (
            <div role="status" aria-label={t('Chargement des conversations')} className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
              <span className="h-14 w-[72%] animate-pulse rounded-2xl rounded-bl-md bg-paper-line/50" />
              <span className="ml-auto h-11 w-[48%] animate-pulse rounded-2xl rounded-br-md bg-graphite/10" />
              <span className="h-20 w-[82%] animate-pulse rounded-2xl rounded-bl-md bg-paper-line/40" />
            </div>
          ) : <ChatThread messages={messages} pending={pending} error={error} onPick={ask} />}
          <ChatComposer onSend={ask} busy={Boolean(pending) || loading} />
        </section>
        <aside className="hidden xl:block">
          <h2 className="mb-2 px-2.5 font-heading text-[14px] font-semibold text-ink">{t('Conversations')}</h2>
          {history}
        </aside>
      </div>

      <details className="group rounded-xl border border-paper-line bg-paper-soft px-3.5 py-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-heading text-[12px] font-medium text-ink outline-none marker:hidden focus-visible:ring-2 focus-visible:ring-brand">
          <ShieldCheck className="h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
          <span className="flex-1">{t('Confidentialité et limites de l’assistant')}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-ink-faint transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <p className="mt-2 pl-6 font-body text-[12px] leading-relaxed text-ink-muted">
          {t('L’IA reçoit votre question, les noms de vos catégories et objectifs, et les totaux utiles. Jusqu’aux 12 derniers messages peuvent servir à comprendre le contexte; chaque message est limité en longueur. Elle ne reçoit ni les libellés de vos opérations, ni vos identifiants. Ne saisissez pas de mot de passe ou de numéro de carte. Elle peut se tromper : les pages liées font foi.')}
        </p>
      </details>
    </div>
  );
}
