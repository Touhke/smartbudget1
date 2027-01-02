import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ChatMessage from './ChatMessage';
import ChatStart from './ChatStart';
import { useAppText } from '@/lib/i18n';

function Thinking() {
  const reduce = useReducedMotion();
  const t = useAppText();
  return (
    <div role="status" className="flex w-fit items-center gap-2.5 rounded-2xl rounded-bl-md border border-paper-line bg-paper px-4 py-3">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-brand"
            animate={reduce ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.13 }}
          />
        ))}
      </span>
      <span className="font-body text-[13px] text-ink-muted">{t('Je prépare ma réponse…')}</span>
    </div>
  );
}

export default function ChatThread({ messages, pending, error, onPick }) {
  const box = useRef(null);
  const reduce = useReducedMotion();
  const t = useAppText();

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [messages.length, pending, error, reduce]);

  return (
    <div ref={box} role="log" aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4 sm:p-5">
      {messages.length === 0 && !pending && <ChatStart onPick={onPick} />}
      {messages.map((m, i) => (
        <ChatMessage key={`${m.at}-${m.role}`} message={m} last={i === messages.length - 1 && !pending} onPick={onPick} />
      ))}
      {pending && (
        <>
          <ChatMessage message={{ role: 'user', content: pending }} />
          <Thinking />
        </>
      )}
      {error && <p role="alert" className="rounded-xl border border-negative/20 bg-negative/5 px-3.5 py-2.5 font-body text-[12px] leading-relaxed text-negative">{t(error)}</p>}
    </div>
  );
}
