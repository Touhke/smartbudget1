import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { History, Plus, ShieldCheck } from 'lucide-react';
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

      {showHistory && <div className="rounded-2xl border border-paper-line bg-paper-soft p-3 xl:hidden">{history}</div>}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_240px]">
        <section
          aria-label={t('Conversation')}
          className="flex flex-col overflow-hidden rounded-2xl border border-paper-line bg-paper-soft"
          style={{ height: Math.max(520, height - (window.innerWidth < 640 ? 150 : 130)) }}
        >
          {loading ? <div className="flex-1 animate-pulse bg-paper-line/30" /> : <ChatThread messages={messages} pending={pending} error={error} onPick={ask} />}
          <ChatComposer onSend={ask} busy={Boolean(pending) || loading} />
        </section>
        <aside className="hidden xl:block">
          <h2 className="mb-2 px-2.5 font-heading text-[14px] font-semibold text-ink">{t('Conversations')}</h2>
          {history}
        </aside>
      </div>

      <p className="flex gap-2 font-body text-[12px] leading-relaxed text-ink-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
        {t('L’IA reçoit votre question, les noms de vos catégories et objectifs, et les totaux utiles. Jusqu’aux 12 derniers messages peuvent servir à comprendre le contexte; chaque message est limité en longueur. Elle ne reçoit ni les libellés de vos opérations, ni vos identifiants. Ne saisissez pas de mot de passe ou de numéro de carte. Elle peut se tromper : les pages liées font foi.')}
      </p>
    </div>
  );
}
