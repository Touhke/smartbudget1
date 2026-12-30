import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CloudFog, CloudLightning, CloudSun, Sun } from 'lucide-react';
import { fmtDZD, fmtMonthLabel } from '@/lib/finance';
import { ofMonth } from '@/lib/planning';

function forecast({ income, expense }) {
  const net = income - expense;
  if (income === 0 && expense === 0) return { Icon: CloudFog, title: 'Ciel à découvrir', text: 'Aucune opération ce mois-ci. Notez la première pour lever le brouillard.' };
  if (income === 0) return { Icon: CloudFog, title: 'Visibilité réduite', text: `${fmtDZD(expense)} dépensés, mais aucun revenu enregistré ce mois-ci.` };
  if (net < 0) return { Icon: CloudLightning, title: 'Avis d’orage', text: `Vos dépenses dépassent vos revenus de ${fmtDZD(-net)}.` };
  if (net / income >= 0.2) return { Icon: Sun, title: 'Grand soleil', text: `Il vous reste ${fmtDZD(net)} après vos dépenses, avant épargne.` };
  return { Icon: CloudSun, title: 'Belles éclaircies', text: `Vous restez dans le vert de ${fmtDZD(net)}, avec peu de marge.` };
}

/* L'état du mois, résumé comme un bulletin météo. */
export default function MoneyWeather({ month, monthStart }) {
  const reduce = useReducedMotion();
  const { Icon, title, text } = forecast(month);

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
        <p className="font-body text-[13px]">Météo {ofMonth(fmtMonthLabel(monthStart))}</p>
        <h2 className="mt-1 font-heading text-[1.6rem] font-semibold leading-tight tracking-tight sm:text-[2.2rem]">{title}</h2>
        <p className="mt-1.5 font-body text-[13px] leading-relaxed sm:text-[14px]">{text}</p>
      </div>
    </section>
  );
}