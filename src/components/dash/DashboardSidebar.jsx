import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftRight, BarChart3, LayoutDashboard, Lightbulb, LogOut, MessageCircle, Tag, Target, UserRound, Wallet } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useAppText } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { EASE } from './motion';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/assistant', label: 'Assistant SmartBudget', icon: MessageCircle },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/objectifs', label: 'Épargne & objectifs', icon: Target },
  { to: '/categories', label: 'Catégories', icon: Tag },
  { to: '/rapports', label: 'Rapports & analyses', icon: BarChart3 },
  { to: '/conseils', label: 'Conseils & astuces', icon: Lightbulb },
  { to: '/profile', label: 'Profil et paramètres', icon: UserRound },
];

function NavItem({ item, onNavigate, variant }) {
  const Icon = item.icon;
  return (
    <div>
      <NavLink
        to={item.to}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 font-body text-[13px] font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-brand',
            isActive ? 'text-ondark' : 'text-ondark-muted hover:text-ondark'
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <motion.span
                layoutId={`sb-nav-bg-${variant}`}
                className="absolute inset-0 rounded-xl bg-white/[0.07]"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            {isActive && (
              <motion.span
                layoutId={`sb-nav-bar-${variant}`}
                className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-3">
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5',
                  isActive ? 'text-brand' : 'text-ondark-faint group-hover:text-ondark-muted'
                )}
                aria-hidden="true"
              />
              <span className="transition-transform duration-300 group-hover:translate-x-0.5">{item.label}</span>
            </span>
          </>
        )}
      </NavLink>
    </div>
  );
}

export default function DashboardSidebar({ variant = 'desktop', onNavigate }) {
  const { logout } = useAuth();
  const reduce = useReducedMotion();
  const t = useAppText();

  return (
    <motion.div
      className="flex h-full flex-col bg-graphite px-4 py-6"
      initial={reduce ? false : { x: -24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
      >
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-2 outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand font-heading text-[10px] font-bold text-graphite">
            SB
          </span>
          <span className="font-heading text-sm font-semibold tracking-tight text-ondark">
            Smart<span className="text-brand">Budget</span>
          </span>
        </Link>
      </motion.div>

      <nav
        className="mt-9 flex flex-1 flex-col gap-1"
        aria-label={t('Navigation du tableau de bord')}
      >
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.to} item={{ ...item, label: t(item.label) }} onNavigate={onNavigate} variant={variant} />
        ))}
      </nav>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: reduce ? 0 : 0.7, ease: EASE }}
      >
        <div className="rounded-2xl border border-graphite-line bg-graphite-soft p-4">
          <p className="font-display text-[13px] italic leading-snug text-ondark-muted">
            {t('De petits pas, de grands projets.')}
          </p>
          <div className="mt-3 flex items-center gap-1">
            <span className="h-1 w-6 rounded-full bg-brand" />
            <span className="h-1 w-3 rounded-full bg-brand/40" />
            <span className="h-1 w-1.5 rounded-full bg-brand/20" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => logout()}
          className="mt-4 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-body text-[12px] text-ondark-faint outline-none transition-colors duration-300 hover:bg-white/5 hover:text-ondark focus-visible:ring-2 focus-visible:ring-brand"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t('Déconnexion')}
        </button>
      </motion.div>
    </motion.div>
  );
}
