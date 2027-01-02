import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CloudFog, CloudLightning, CloudSun, Sun } from 'lucide-react';
import { fmtDZD, fmtMonthLabel } from '@/lib/finance';
import { ofMonth } from '@/lib/planning';
import { useAppText, useI18n } from '@/lib/i18n';

function forecast({ income, expense }, t) {
  const net = income - expense;
  if (income === 0 && expense === 0) return { Icon: CloudFog, title: t('Ciel à découvrir'), text: t('Aucune opération ce mois-ci. Notez la première pour lever le brouillard.') };
  if (income === 0) return { Icon: CloudFog, title: t('Visibilité réduite'), text: t('{amount} dépensés, mais aucun revenu enregistré ce mois-ci.', { amount: fmtDZD(expense) }) };
  if (net < 0) return { Icon: CloudLightning, title: t('Avis d’orage'), text: t('Vos dépenses dépassent vos revenus de {amount}.', { amount: fmtDZD(-net) }) };
  if (net / income >= 0.2) return { Icon: Sun, title: t('Grand soleil'), text: t('Il vous reste {amount} après vos dépenses, avant épargne.', { amount: fmtDZD(net) }) };
  return { Icon: CloudSun, title: t('Belles éclaircies'), text: t('Vous restez dans le vert de {amount}, avec peu de marge.', { amount: fmtDZD(net) }) };
}

/* L'état du mois, résumé comme un bulletin météo. */
export default function MoneyWeather({ month, monthStart }) {
  const reduce = useReducedMotion();
  const t = useAppText();
  const { lang } = useI18n();
  const { Icon, title, text } = forecast(month, t);

  return (
    <section className="flex items-center gap-5 rounded-2xl bg-brand p-5 text-graphite sm:gap-8 sm:p-7">
      <motion.div
        aria-hidden="true"
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Icon className="h-16 w-16 sm:h-24 sm:w-24" strokeWidth={1.4} />
      </motion.div>
      <div className="min-w-0">
        <p className="font-body text-[13px]">{t('Météo {month}', { month: lang === 'en' ? fmtMonthLabel(monthStart) : ofMonth(fmtMonthLabel(monthStart)) })}</p>
        <h2 className="mt-1 font-heading text-[1.6rem] font-semibold leading-tight tracking-tight sm:text-[2.2rem]">{title}</h2>
        <p className="mt-1.5 font-body text-[13px] leading-relaxed sm:text-[14px]">{text}</p>
      </div>
    </section>
  );
}