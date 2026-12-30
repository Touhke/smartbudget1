import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import useFinance from '@/hooks/useFinance';
import DashboardSidebar from './DashboardSidebar';
import DashboardTopbar from './DashboardTopbar';
import DashFooter from './DashFooter';
import { EASE, pageTransition } from './motion';

const INTRO_KEY = 'sb-dash-intro-shown';

export default function DashboardLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const finance = useFinance();

  // La séquence d'entrée ne joue qu'une fois par session.
  const [intro] = useState(() => {
    try {
      if (sessionStorage.getItem(INTRO_KEY)) return false;
      sessionStorage.setItem(INTRO_KEY, '1');
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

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
      <h1 className="sr-only">Tableau de bord SmartBudget</h1>
      <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <div className="sticky top-0 h-screen">
            <DashboardSidebar variant="desktop" />
          </div>
        </div>

        <div className="flex min-h-screen min-w-0 flex-col">
          <DashboardTopbar user={user} finance={finance} onOpenMenu={() => setMenuOpen(true)} />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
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

      {menuOpen && (
        <motion.div
          className="fixed inset-0 z-50 lg:hidden"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-graphite/50"
          />
          <motion.div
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
              className="absolute right-3 top-6 flex h-8 w-8 items-center justify-center rounded-lg text-ondark-muted hover:text-ondark"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}