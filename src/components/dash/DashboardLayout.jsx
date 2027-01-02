import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftRight, LayoutDashboard, MessageCircle, Wallet, X } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import useFinance from '@/hooks/useFinance';
import DashboardSidebar from './DashboardSidebar';
import DashboardTopbar from './DashboardTopbar';
import DashFooter from './DashFooter';
import { EASE, pageTransition } from './motion';
import { useAppText } from '@/lib/i18n';

const QUICK_NAV = [
  { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/assistant', label: 'Assistant SmartBudget', icon: MessageCircle },
];

export default function DashboardLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuPanelRef = useRef(null);
  const menuTriggerRef = useRef(null);
  const finance = useFinance();
  const t = useAppText();
  const intro = false;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) {
      menuTriggerRef.current?.focus();
      menuTriggerRef.current = null;
      return undefined;
    }

    const panel = menuPanelRef.current;
    const getFocusable = () => Array.from(panel?.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') || []);
    getFocusable()[0]?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Un lien « ?month=AAAA-MM » ouvre la page sur ce mois.
  const { setSelectedMonth } = finance;
  useEffect(() => {
    const month = new URLSearchParams(location.search).get('month');
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(month || '')) setSelectedMonth(month);
  }, [location.search, setSelectedMonth]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a className="sb-skip-link" href="#main-content">{t('Passer au contenu')}</a>
      <h1 className="sr-only">{t('Tableau de bord SmartBudget')}</h1>
      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <div className="sticky top-0 h-screen">
            <DashboardSidebar variant="desktop" />
          </div>
        </div>

        <div className="flex min-h-screen min-w-0 flex-col pb-16 lg:pb-0">
          <DashboardTopbar
            user={user}
            finance={finance}
            onOpenMenu={() => {
              menuTriggerRef.current = document.activeElement;
              setMenuOpen(true);
            }}
          />

          <main id="main-content" tabIndex={-1} className="flex-1 px-3 py-4 pb-24 sm:px-5 sm:py-5 sm:pb-24 lg:px-7 lg:py-6 lg:pb-6">
            <motion.div
              key={location.pathname}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={pageTransition.animate.transition}
            >
              <Outlet context={{ finance, intro }} />
            </motion.div>
          </main>

          <DashFooter />
        </div>
      </div>

      <nav
        aria-label={t('Navigation principale')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-paper-line bg-paper-soft/95 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-22px_rgba(23,23,23,0.28)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1">
          {QUICK_NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              className={({ isActive }) => `flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 font-body text-[10px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand ${isActive ? 'bg-brand/10 text-brand-ink' : 'text-ink-faint hover:bg-paper hover:text-ink'}`}
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4 w-4 ${isActive ? 'text-brand-deep' : ''}`} aria-hidden="true" />
                  <span className="max-w-full truncate">{t(label)}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {menuOpen && (
        <motion.div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setMenuOpen(false)}
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full bg-graphite/50"
          />
          <motion.div
            ref={menuPanelRef}
            className="absolute inset-y-0 left-0 w-[264px]"
            initial={reduce ? false : { x: '-100%' }}
            animate={{ x: 0 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <DashboardSidebar variant="mobile" onNavigate={() => setMenuOpen(false)} />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Fermer"
              className="absolute right-3 top-6 flex h-11 w-11 items-center justify-center rounded-lg text-ondark-muted hover:text-ondark focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
