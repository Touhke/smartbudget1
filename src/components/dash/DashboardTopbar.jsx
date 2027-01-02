import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Bell, Menu, Search, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppText } from '@/lib/i18n';
import { fmtDZD, fmtDateShort } from '@/lib/finance';
import { EASE } from './motion';
import MonthSelector from './MonthSelector';

const initials = (name) =>
  (name || 'SB')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export default function DashboardTopbar({ user, finance, onOpenMenu }) {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const t = useAppText();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const submit = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/transactions?q=${encodeURIComponent(query.trim())}` : '/transactions');
  };

  const latest = (finance?.movements ?? []).slice(0, 3);

  return (
    <motion.header
      className="sticky top-0 z-30 border-b border-paper-line bg-paper/95 backdrop-blur"
      initial={reduce ? false : { opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: reduce ? 0 : 0.22, ease: EASE }}
    >
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-paper-line text-ink outline-none transition-colors hover:bg-paper-soft focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
          aria-label={t('Ouvrir le menu')}
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <form onSubmit={submit} className="relative hidden flex-1 sm:block sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Rechercher une transaction')}
            aria-label={t('Rechercher une transaction')}
            className="w-full rounded-lg border border-paper-line bg-paper-soft py-2 pl-9 pr-3 font-body text-[13px] text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-ink-faint focus:border-brand/60 focus:bg-paper-soft focus:ring-2 focus:ring-brand/20"
          />
        </form>

        <div className="ml-auto flex items-center gap-2">
          <MonthSelector
            months={finance?.months ?? []}
            value={finance?.selectedMonth}
            onChange={finance?.setSelectedMonth}
          />

          <div className="relative" ref={panelRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={t('Activité récente')}
              className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-paper-line text-ink-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {latest.length > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand" />}
            </button>

            {open && (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.22, ease: EASE }}
                className="absolute right-0 top-11 z-40 w-72 overflow-hidden rounded-xl border border-paper-line bg-paper-soft p-2 shadow-lg"
              >
                <p className="px-2 py-1.5 font-heading text-[10px] uppercase tracking-[0.22em] text-ink-faint">
                  {t('Activité récente')}
                </p>
                {latest.length === 0 && (
                  <p className="px-2 py-3 font-body text-[12px] text-ink-muted">{t('Aucune opération enregistrée.')}</p>
                )}
                {latest.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-paper">
                    <div className="min-w-0">
                      <p className="truncate font-body text-[12px] text-ink">{m.label}</p>
                      <p className="font-body text-[11px] text-ink-faint">{fmtDateShort(m.date)}</p>
                    </div>
                    <span
                      className={`shrink-0 font-heading text-[11px] ${m.type === 'income' ? 'text-positive' : 'text-ink'}`}
                    >
                      {m.type === 'income' ? '+' : '−'} {fmtDZD(m.amount)}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          <Link to="/profile" aria-label={t('Profil et paramètres')} className="flex items-center gap-2 rounded-lg border border-paper-line bg-paper-soft py-1 pl-1 pr-2 outline-none transition-colors hover:border-brand/40 focus-visible:ring-2 focus-visible:ring-brand sm:pr-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-graphite font-heading text-[10px] font-semibold text-ondark">
              {initials(user?.full_name)}
            </span>
            <span className="hidden font-body text-[12px] text-ink-muted sm:block">
              {user?.preferred_name || user?.full_name?.split(' ')[0] || t('Mon compte')}
            </span>
            <Settings2 className="hidden h-3.5 w-3.5 text-ink-faint sm:block" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.header>
  );
}