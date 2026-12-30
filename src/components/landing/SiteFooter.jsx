import React from 'react';
import { useI18n } from '@/lib/i18n';
import FooterSignature from './FooterSignature';

/* Pied de page réel de l'application : pleine largeur, en bas de page. */
export default function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="w-full bg-graphite">
      <div className="h-[3px] w-full bg-brand" />

      <div className="mx-auto w-full max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.6fr] md:items-start">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand font-heading text-[12px] font-bold text-graphite">
                SB
              </span>
              <FooterSignature className="text-[clamp(1.8rem,3vw,2.6rem)] text-ondark" />
            </div>
            <p className="mt-5 max-w-sm font-body text-[0.95rem] leading-relaxed text-ondark-muted">
              {t.closing.footerIntro}
            </p>
          </div>

          <nav className="flex flex-col gap-3.5 md:items-end">
            {t.closing.footerLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group inline-flex items-center gap-2.5 font-heading text-[12px] uppercase tracking-[0.16em] text-ondark-faint transition-colors duration-300 hover:text-ondark"
              >
                <span className="h-px w-5 bg-brand transition-all duration-300 group-hover:w-9" />
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-[11px] text-ondark-faint">{t.closing.footerNote}</p>
          <p className="font-heading text-[11px] uppercase tracking-[0.2em] text-ondark-faint">{t.closing.footerTagline}</p>
        </div>
      </div>
    </footer>
  );
}