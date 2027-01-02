import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { makeModel, reserveUsage } from '../../shared/ai.ts';
import { isSocialMessage, runAssistant } from '../../shared/assistant.ts';
import { loadLedger, readToday } from '../../shared/ledger.ts';

const DAILY_QUESTIONS = 20;
const MAX_MESSAGES = 60;

export default async function (req) {
  let language = req.headers.get('x-app-language') === 'en' ? 'en' : 'fr';
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => ([401, 403].includes(e.status) ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Connexion requise.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    language = body.language === 'en' ? 'en' : 'fr';
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!question || question.length > 500) return Response.json({ error: language === 'en' ? 'Your question must contain between 1 and 500 characters.' : 'La question doit contenir entre 1 et 500 caractères.' }, { status: 400 });

    let chat = null;
    if (body.chat_id) {
      if (typeof body.chat_id !== 'string') return Response.json({ error: language === 'en' ? 'Invalid conversation.' : 'Conversation invalide.' }, { status: 400 });
      chat = await base44.entities.AssistantChat.get(body.chat_id).catch((e) => ([400, 403, 404, 422].includes(e.status) ? null : Promise.reject(e)));
      if (!chat || chat.created_by_id !== user.id) return Response.json({ error: language === 'en' ? 'Conversation not found.' : 'Conversation introuvable.' }, { status: 404 });
      if ((chat.messages || []).length >= MAX_MESSAGES) return Response.json({ error: language === 'en' ? 'This conversation is full. Start a new one.' : 'Cette conversation est longue. Commencez-en une nouvelle.' }, { status: 409 });
    }

    const slot = await reserveUsage(base44, { userId: user.id, kind: 'question', key: chat?.id || 'new', limit: DAILY_QUESTIONS, language });
    if (slot.error) return Response.json({ error: slot.error }, { status: slot.status });

    try {
      const today = readToday(body.today);
      const messages = chat?.messages || [];
      const social = isSocialMessage(question);
      const result = await runAssistant({
        question,
        today,
        selectedMonth: /^\d{4}-(0[1-9]|1[0-2])$/.test(body.month || '') ? body.month : today.slice(0, 7),
        language,
        history: messages.slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, 400), intent: m.meta?.intent })),
        ledger: social ? { movements: [], categories: [], goals: [], budgets: [] } : await loadLedger(base44, user.id),
        model: makeModel(base44),
      });

      const at = new Date().toISOString();
      const next = [...messages, { role: 'user', content: question, at }, { role: 'assistant', content: result.content, at, meta: result.meta }];
      const saved = chat
        ? await base44.entities.AssistantChat.update(chat.id, { messages: next })
        : await base44.entities.AssistantChat.create({ title: question.slice(0, 80), messages: next });

      await (result.aiFailed ? slot.release() : slot.done());
      return Response.json({ chat: { id: saved.id, title: saved.title, messages: next } });
    } catch (error) {
      await slot.release();
      throw error;
    }
  } catch (error) {
    console.error('askAssistant', error.message);
    return Response.json({ error: language === 'en' ? 'The assistant could not reply. Please try again shortly.' : "L'assistant n'a pas pu répondre. Réessayez dans un instant." }, { status: 500 });
  }
}
