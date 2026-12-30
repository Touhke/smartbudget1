import React from 'react';
import { motion } from 'framer-motion';
import { LANGUAGES, useI18n } from '@/lib/i18n';
import { SPRING_QUICK } from './motionPresets';

export default function LanguageSwitch({ className = '' }) {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={`flex items-center gap-0.5 rounded-full border border-paper-line bg-paper-soft/60 p-0.5 ${className}`}
    >
      {LANGUAGES.map((language) => {
        const active = lang === language.code;
        return (
          <button
            key={language.code}
            type="button"
            onClick={() => setLang(language.code)}
            aria-pressed={active}
            title={language.name}
            className="relative rounded-full px-2.5 py-1.5 font-heading text-[10px] uppercase tracking-[0.16em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            {active && (
              <motion.span
                layoutId="sb-lang-pill"
                className="absolute inset-0 rounded-full bg-brand/18 ring-1 ring-inset ring-brand/35"
                transition={SPRING_QUICK}
              />
            )}
            <span className={`relative ${active ? 'text-brand-ink' : 'text-ink-faint hover:text-ink-muted'}`}>
              {language.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}