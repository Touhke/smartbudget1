import React from 'react';
import { MessageCircle, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { iconButton } from '@/components/dash/formStyles';
import { useAppText } from '@/lib/i18n';

export default function ChatHistory({ chats, chatId, onOpen, onRemove, onRemoveAll }) {
  const t = useAppText();
  if (chats.length === 0) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-dashed border-paper-line bg-paper/70 p-3">
        <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
        <p className="font-body text-[12px] leading-relaxed text-ink-muted">{t('Vos conversations apparaîtront ici.')}</p>
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-0.5">
        {chats.map((c) => (
          <li key={c.id} className={`flex items-center rounded-xl transition-colors ${c.id === chatId ? 'bg-brand/10' : 'hover:bg-paper'}`}>
            <button
              type="button"
              onClick={() => onOpen(c.id)}
              aria-current={c.id === chatId ? 'true' : undefined}
              className="min-w-0 flex-1 truncate rounded-lg px-2.5 py-2 text-left font-body text-[13px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {c.title}
            </button>
            <button type="button" onClick={() => onRemove(c.id)} className={iconButton} aria-label={t('Supprimer la conversation {title}', { title: c.title })}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <AlertDialog>
        <AlertDialogTrigger className="mt-3 px-2.5 font-body text-[12px] text-negative outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand">
          {t('Supprimer tout l’historique')}
        </AlertDialogTrigger>
        <AlertDialogContent className="border-paper-line bg-paper-soft">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-ink">{t('Supprimer toutes vos conversations ?')}</AlertDialogTitle>
              <AlertDialogDescription>{t('Vos transactions, budgets et objectifs ne changent pas.')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Annuler')}</AlertDialogCancel>
            <AlertDialogAction onClick={onRemoveAll} className="bg-negative text-ondark hover:bg-negative/90">{t('Tout supprimer')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
