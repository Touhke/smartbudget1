import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Info, TriangleAlert } from 'lucide-react';
import { useAppText } from '@/lib/i18n';

const TONES = {
  good: { Icon: Check, className: 'text-positive' },
  info: { Icon: Info, className: 'text-ink-muted' },
  warn: { Icon: TriangleAlert, className: 'text-brand-deep' },
  bad: { Icon: TriangleAlert, className: 'text-negative' },
};

export default function InsightList({ insights }) {
  const t = useAppText();
  return (
    <section className="sb-hover-card rounded-2xl border border-paper-line bg-paper-soft p-5">
      <h2 className="font-heading text-[16px] font-semibold text-ink">{t('Ce que disent vos chiffres')}</h2>
      <ul className="mt-2 divide-y divide-paper-line">
        {insights.map((item) => {
          const { Icon, className } = TONES[item.tone];
          return (
            <li key={item.id} className="flex gap-3 py-3.5">
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${className}`} aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-heading text-[14px] text-ink">{t(item.title)}</p>
                <p className="mt-0.5 font-body text-[13px] leading-relaxed text-ink-muted">{t(item.text)}</p>
                <Link to={item.to} className="group mt-1.5 inline-flex items-center gap-1 font-body text-[12px] text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand">
                  {t(item.action)}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}