import { useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { appText } from '@/lib/i18n';

/* Conversations enregistrées et envoi des questions. Une seule demande à la fois. */
export default function useAssistant({ userId, today, month, language = 'fr' }) {
  const [chats, setChats] = useState([]);
  const [chatId, setChatId] = useState('');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const busy = useRef(false);
  const languageRef = useRef(language);
  languageRef.current = language;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setLoading(true);
    base44.entities.AssistantChat.filter({ created_by_id: userId }, { sort: '-updated_date', limit: 30 }).then((page) => {
      if (!active) return;
      const items = page.items || [];
      setChats(items);
      setChatId(items[0]?.id || '');
    }).catch(() => {
      if (active) setError(appText("L'historique de l'assistant n'a pas pu être chargé.", languageRef.current));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  // Renvoie false si la question n'est pas partie, pour la remettre dans le champ.
  const ask = async (question) => {
    if (busy.current) return false;
    busy.current = true;
    setError('');
    setPending(question);
    try {
      const { data } = await base44.functions.invoke('askAssistant', { question, chat_id: chatId || undefined, month, today, language });
      setChats((list) => [data.chat, ...list.filter((c) => c.id !== data.chat.id)]);
      setChatId(data.chat.id);
      return true;
    } catch (e) {
      const serverError = e.response?.data?.error;
      setError(serverError ? appText(serverError, language) : appText("L'assistant ne répond pas. Vérifiez votre connexion et réessayez.", language));
      return false;
    } finally {
      busy.current = false;
      setPending('');
    }
  };

  const open = (id) => {
    if (busy.current) return;
    setError('');
    setChatId(id);
  };

  const remove = async (id) => {
    await base44.entities.AssistantChat.delete(id);
    setChats((list) => list.filter((c) => c.id !== id));
    if (id === chatId) setChatId('');
  };

  const removeAll = async () => {
    await base44.entities.AssistantChat.deleteMany({ created_by_id: userId });
    setChats([]);
    setChatId('');
  };

  const messages = chats.find((c) => c.id === chatId)?.messages || [];
  return { chats, chatId, messages, pending, error, loading, ask, open, remove, removeAll };
}
